import HeroSection from "@/components/HeroSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import Link from "next/link";

const CATEGORIES = [
  { name: "Grocery", slug: "grocery", emoji: "🛒" },
  { name: "Dairy", slug: "dairy", emoji: "🥛" },
  { name: "Bakery", slug: "bakery", emoji: "🍞" },
  { name: "Beverages", slug: "beverages", emoji: "🧃" },
  { name: "Snacks", slug: "snacks", emoji: "🍪" },
  { name: "Personal Care", slug: "personal-care", emoji: "🧴" },
  { name: "Cleaning", slug: "cleaning", emoji: "🧽" },
  { name: "Frozen Food", slug: "frozen-food", emoji: "🧊" },
];

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-8 text-2xl font-bold text-ink-900 md:text-3xl">Shop by category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
            >
              <span className="text-3xl">{c.emoji}</span>
              <span className="font-semibold text-ink-900">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <FeaturedProducts title="Featured deals" query="?featured=true&limit=8" />

      <section className="bg-slate-50">
        <FeaturedProducts title="New arrivals" query="?sort=newest&limit=8" />
      </section>
    </>
  );
}
