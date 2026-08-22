/**
 * Sufyan Store - database seed
 * Creates roles-of-users, categories, brands, products, variants, inventory,
 * a coupon and sample reviews. Idempotent via upserts.
 *
 * Run: npm run prisma:seed  (or: docker compose exec api npm run prisma:seed)
 */
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ROUNDS = Number(process.env.BCRYPT_ROUNDS || 10);

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  console.log("Seeding Sufyan Store...");

  // ---- Users ----
  const adminPass = await bcrypt.hash("Admin@12345", ROUNDS);
  const custPass = await bcrypt.hash("Customer@12345", ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: "admin@sufyanstore.example" },
    update: {},
    create: {
      email: "admin@sufyanstore.example",
      name: "Store Admin",
      phone: "03178939754",
      passwordHash: adminPass,
      role: Role.ADMIN,
      isVerified: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@sufyanstore.example" },
    update: {},
    create: {
      email: "customer@sufyanstore.example",
      name: "Demo Customer",
      phone: "03001234567",
      passwordHash: custPass,
      role: Role.CUSTOMER,
      isVerified: true,
      cart: { create: {} },
      wishlist: { create: {} },
    },
  });

  console.log(`  users: admin=${admin.email}, customer=${customer.email}`);

  // ---- Brand ----
  const brand = await prisma.brand.upsert({
    where: { slug: "sufyan-fresh" },
    update: {},
    create: { name: "Sufyan Fresh", slug: "sufyan-fresh" },
  });

  // ---- Categories ----
  const categoryNames = [
    "Grocery",
    "Dairy",
    "Bakery",
    "Beverages",
    "Snacks",
    "Personal Care",
    "Cleaning",
    "Frozen Food",
  ];
  const categories: Record<string, string> = {};
  for (const name of categoryNames) {
    const c = await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
    categories[name] = c.id;
  }
  console.log(`  categories: ${categoryNames.length}`);

  // ---- Products ----
  const products: Array<{
    name: string;
    category: string;
    price: number;
    discount?: number;
    unit: string;
    featured?: boolean;
    tags?: string[];
    variants?: Array<{ name: string; sku: string; stock: number; priceOverride?: number }>;
  }> = [
    { name: "Basmati Rice", category: "Grocery", price: 2400, discount: 2150, unit: "bag", featured: true, tags: ["rice", "staple"], variants: [{ name: "1kg", sku: "RICE-1KG", stock: 120 }, { name: "5kg", sku: "RICE-5KG", stock: 60, priceOverride: 2150 }] },
    { name: "Whole Wheat Flour", category: "Grocery", price: 1600, unit: "bag", tags: ["atta", "staple"], variants: [{ name: "5kg", sku: "FLOUR-5KG", stock: 80 }, { name: "10kg", sku: "FLOUR-10KG", stock: 40 }] },
    { name: "Cooking Oil", category: "Grocery", price: 650, discount: 599, unit: "bottle", featured: true, tags: ["oil"], variants: [{ name: "1L", sku: "OIL-1L", stock: 90 }, { name: "5L", sku: "OIL-5L", stock: 35 }] },
    { name: "Fresh Milk", category: "Dairy", price: 220, unit: "litre", featured: true, tags: ["milk", "fresh"], variants: [{ name: "1L", sku: "MILK-1L", stock: 200 }] },
    { name: "Yogurt", category: "Dairy", price: 180, unit: "tub", tags: ["dahi"], variants: [{ name: "500g", sku: "YOG-500", stock: 150 }, { name: "1kg", sku: "YOG-1KG", stock: 70 }] },
    { name: "White Bread", category: "Bakery", price: 150, unit: "loaf", tags: ["bread"], variants: [{ name: "Large", sku: "BREAD-L", stock: 100 }] },
    { name: "Chocolate Cookies", category: "Snacks", price: 250, discount: 220, unit: "pack", featured: true, tags: ["biscuit", "sweet"], variants: [{ name: "Pack of 6", sku: "COOK-6", stock: 110 }, { name: "Pack of 12", sku: "COOK-12", stock: 55 }] },
    { name: "Potato Chips", category: "Snacks", price: 120, unit: "pack", tags: ["chips"], variants: [{ name: "Medium", sku: "CHIP-M", stock: 130 }] },
    { name: "Green Tea", category: "Beverages", price: 480, unit: "box", tags: ["tea"], variants: [{ name: "Pack of 25", sku: "TEA-25", stock: 90 }] },
    { name: "Mineral Water", category: "Beverages", price: 90, unit: "bottle", tags: ["water"], variants: [{ name: "1.5L", sku: "WATER-1.5", stock: 300 }, { name: "Pack of 6", sku: "WATER-6", stock: 60 }] },
    { name: "Hand Wash", category: "Personal Care", price: 320, unit: "bottle", tags: ["hygiene"], variants: [{ name: "500ml", sku: "WASH-500", stock: 75 }] },
    { name: "Dish Soap", category: "Cleaning", price: 280, discount: 255, unit: "bottle", tags: ["cleaning"], variants: [{ name: "750ml", sku: "DISH-750", stock: 85 }] },
  ];

  let count = 0;
  for (const p of products) {
    const slug = slugify(p.name);
    const sku = "P-" + slug.toUpperCase().replace(/-/g, "").slice(0, 10);
    const created = await prisma.product.upsert({
      where: { slug },
      update: {
        price: p.price,
        discountPrice: p.discount ?? null,
        isFeatured: p.featured ?? false,
      },
      create: {
        name: p.name,
        slug,
        sku,
        description: `${p.name} - fresh quality from Sufyan Store. Everyday low prices with fast delivery.`,
        shortDescription: `${p.name} available now`,
        categoryId: categories[p.category],
        brandId: brand.id,
        price: p.price,
        discountPrice: p.discount ?? null,
        taxPercent: 0,
        unit: p.unit,
        isFeatured: p.featured ?? false,
        tags: p.tags ?? [],
        images: {
          create: [
            { url: `https://placehold.co/600x600?text=${encodeURIComponent(p.name)}`, alt: p.name, position: 0 },
          ],
        },
        variants: {
          create: (p.variants ?? []).map((v) => ({
            name: v.name,
            sku: v.sku,
            stock: v.stock,
            priceOverride: v.priceOverride ?? null,
          })),
        },
        inventory: {
          create: {
            quantity: (p.variants ?? []).reduce((a, v) => a + v.stock, 0) || 50,
            lowStockAt: 10,
          },
        },
      },
    });
    count++;
    void created;
  }
  console.log(`  products: ${count}`);

  // ---- Coupon ----
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      description: "10% off your first order",
      discountType: "PERCENT",
      amount: 10,
      minSpend: 500,
      maxUses: 1000,
      isActive: true,
    },
  });
  console.log("  coupon: WELCOME10");

  // ---- Reviews ----
  const anyProduct = await prisma.product.findFirst({ where: { slug: "fresh-milk" } });
  if (anyProduct) {
    await prisma.review.upsert({
      where: { productId_userId: { productId: anyProduct.id, userId: customer.id } },
      update: {},
      create: {
        productId: anyProduct.id,
        userId: customer.id,
        rating: 5,
        title: "Very fresh",
        comment: "Delivered quickly and good quality.",
      },
    });
    await prisma.product.update({
      where: { id: anyProduct.id },
      data: { ratingAvg: 5, ratingCount: 1 },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
