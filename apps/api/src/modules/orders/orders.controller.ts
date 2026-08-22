import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { ok, created, ApiError } from "../../lib/http";
import type { PaymentMethod } from "@prisma/client";

function genOrderNumber(): string {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SS-${stamp}-${rand}`;
}

function unitPriceOf(product: { price: any; discountPrice: any }, variant?: { priceOverride: any } | null): number {
  if (variant?.priceOverride != null) return Number(variant.priceOverride);
  if (product.discountPrice != null) return Number(product.discountPrice);
  return Number(product.price);
}

/** POST /orders/checkout - turn the user's cart into an order. */
export async function checkout(req: Request, res: Response) {
  const userId = req.user!.sub;
  const { addressId, deliverySlot, paymentMethod = "COD", couponCode } = req.body as {
    addressId?: string;
    deliverySlot?: string;
    paymentMethod?: PaymentMethod;
    couponCode?: string;
  };

  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw ApiError.badRequest("Cart is empty");

  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: { product: true, variant: true },
  });
  if (items.length === 0) throw ApiError.badRequest("Cart is empty", { code: "EMPTY_CART" });

  let subtotal = 0;
  const orderItemsData = items.map((it) => {
    const unitPrice = unitPriceOf(it.product, it.variant);
    const lineTotal = unitPrice * it.quantity;
    subtotal += lineTotal;
    return {
      productId: it.productId,
      variantId: it.variantId,
      productName: it.product.name,
      unitPrice,
      quantity: it.quantity,
      lineTotal,
    };
  });

  // Coupon
  let discount = 0;
  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    if (coupon && coupon.isActive && subtotal >= Number(coupon.minSpend)) {
      discount =
        coupon.discountType === "PERCENT"
          ? (subtotal * Number(coupon.amount)) / 100
          : Number(coupon.amount);
      discount = Math.min(discount, subtotal);
    }
  }

  const deliveryFee = subtotal >= 3000 ? 0 : 149;
  const tax = 0;
  const total = subtotal - discount + deliveryFee + tax;

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        orderNumber: genOrderNumber(),
        userId,
        addressId: addressId || null,
        status: "PENDING",
        subtotal,
        discount,
        tax,
        deliveryFee,
        total,
        couponCode: discount > 0 ? couponCode : null,
        deliverySlot: deliverySlot || null,
        paymentMethod,
        items: { create: orderItemsData },
        payment: {
          create: {
            method: paymentMethod,
            status: paymentMethod === "COD" ? "PENDING" : "PENDING",
            amount: total,
          },
        },
        tracking: { create: { status: "PENDING", note: "Order placed" } },
      },
      include: { items: true, payment: true },
    });

    if (couponCode && discount > 0) {
      await tx.coupon.update({ where: { code: couponCode }, data: { usedCount: { increment: 1 } } });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    await tx.notification.create({
      data: {
        userId,
        type: "ORDER",
        title: "Order placed",
        body: `Your order ${createdOrder.orderNumber} has been placed successfully.`,
      },
    });

    return createdOrder;
  });

  return created(res, order);
}

export async function listMine(req: Request, res: Response) {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.sub },
    orderBy: { createdAt: "desc" },
    include: { items: true, payment: true },
  });
  return ok(res, orders);
}

export async function getOne(req: Request, res: Response) {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: { items: true, payment: true, tracking: { orderBy: { createdAt: "asc" } }, address: true },
  });
  if (!order) throw ApiError.notFound("Order not found", "ORDER_NOT_FOUND");

  // Customers can only view their own orders; staff can view any.
  const staffRoles = ["ADMIN", "STORE_MANAGER", "SUPPORT_AGENT", "DELIVERY_AGENT"];
  if (order.userId !== req.user!.sub && !staffRoles.includes(req.user!.role)) {
    throw ApiError.forbidden();
  }
  return ok(res, order);
}

/** Admin: list all orders. */
export async function listAll(_req: Request, res: Response) {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, email: true } }, payment: true },
  });
  return ok(res, orders);
}

/** Admin/staff: update status + append tracking. */
export async function updateStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status, note } = req.body as { status: any; note?: string };
  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({ where: { id }, data: { status } });
    await tx.orderTracking.create({ data: { orderId: id, status, note: note || null } });
    await tx.notification.create({
      data: {
        userId: updated.userId,
        type: "ORDER",
        title: "Order update",
        body: `Order ${updated.orderNumber} is now ${status}.`,
      },
    });
    return updated;
  });
  return ok(res, order);
}
