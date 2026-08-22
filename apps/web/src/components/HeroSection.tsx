"use client";
import dynamic from "next/dynamic";
import Link from "next/link";

// Load the WebGL hero only on the client (no SSR) and code-split it.
const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false });

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-500">
      {/* 3D layer (falls back to the gradient above if WebGL is unavailable) */}
      <div className="absolute inset-0 opacity-90">
        <Hero3D />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-24 md:py-32">
        <div className="max-w-xl">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            Fresh · Fast · Reliable
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight text-white md:text-6xl">
            Your supermarket, <span className="text-emerald-100">online.</span>
          </h1>
          <p className="mt-4 text-lg text-emerald-50/90">
            Groceries, dairy, bakery, household &amp; more — delivered to your door from Sufyan Store.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 shadow-lg transition hover:bg-emerald-50"
            >
              Start shopping
            </Link>
            <Link
              href="/shop?featured=true"
              className="rounded-xl border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              View deals
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
