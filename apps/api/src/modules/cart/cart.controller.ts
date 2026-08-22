import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { ok, ApiError } from "../../lib/http";

async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) cart = await prisma.cart.create({ data: { userId } });
  return cart;
}

function priceOf(product: { price: any; discountPrice: any }, variant?: { priceOverride: any } | null): number {
  if (variant?.priceOverride != null) return Number(variant.priceOverride);
  if (product.discountPrice != null) return Number(product.discountPrice);
  return Number(product.price);
}

export async function getCart(req: Request, res: Response) {
  const cart = await getOrCreateCart(req.user!.sub);
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: {
      product: { include: { images: { take: 1, orderBy: { position: "asc" } } } },
      variant: true,
    },
  });

  const lines = items.map((it) => {
    const unitPrice = priceOf(it.product, it.variant);
    return {
      id: it.id,
      productId: it.productId,
      variantId: it.variantId,
      name: it.product.name,
      slug: it.product.slug,
      image: it.product.images[0]?.url ?? null,
      variantName: it.variant?.name ?? null,
      unitPrice,
      quantity: it.quantity,
      lineTotal: unitPrice * it.quantity,
    };
  });

  const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
  return ok(res, { cartId: cart.id, items: lines, subtotal, itemCount: lines.length });
}

export async function addItem(req: Request, res: Response) {
  const { productId, variantId, quantity = 1 } = req.body as {
    productId: string;
    variantId?: string;
    quantity?: number;
  };

  const product = await prisma.product.findFirst({ where: { id: productId, deletedAt: null } });
  if (!product) throw ApiError.notFound("Product not found", "PRODUCT_NOT_FOUND");

  const cart = await getOrCreateCart(req.user!.sub);

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_variantId: {
        cartId: cart.id,
        productId,
        variantId: variantId ?? null,
      },
    },
  });

  const item = existing
    ? await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      })
    : await prisma.cartItem.create({
        data: { cartId: cart.id, productId, variantId: variantId ?? null, quantity },
      });

  return ok(res, item);
}

export async function updateItem(req: Request, res: Response) {
  const { id } = req.params;
  const { quantity } = req.body as { quantity: number };
  const cart = await getOrCreateCart(req.user!.sub);

  const item = await prisma.cartItem.findFirst({ where: { id, cartId: cart.id } });
  if (!item) throw ApiError.notFound("Cart item not found", "CART_ITEM_NOT_FOUND");

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id } });
    return ok(res, { message: "Item removed" });
  }
  const updated = await prisma.cartItem.update({ where: { id }, data: { quantity } });
  return ok(res, updated);
}

export async function removeItem(req: Request, res: Response) {
  const { id } = req.params;
  const cart = await getOrCreateCart(req.user!.sub);
  const item = await prisma.cartItem.findFirst({ where: { id, cartId: cart.id } });
  if (!item) throw ApiError.notFound("Cart item not found", "CART_ITEM_NOT_FOUND");
  await prisma.cartItem.delete({ where: { id } });
  return ok(res, { message: "Item removed" });
}

export async function clearCart(req: Request, res: Response) {
  const cart = await getOrCreateCart(req.user!.sub);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return ok(res, { message: "Cart cleared" });
}
