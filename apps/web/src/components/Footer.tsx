import Link from "next/link";

const SUPPORT_PHONE = process.env.NEXT_PUBLIC_STORE_SUPPORT_PHONE || "03178939754";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 font-bold text-white">S</span>
            <span className="font-bold text-ink-900">Sufyan Store</span>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Your neighbourhood supermarket, online. Fresh groceries delivered fast.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link href="/shop" className="hover:text-brand-700">All products</Link></li>
            <li><Link href="/shop?featured=true" className="hover:text-brand-700">Deals</Link></li>
            <li><Link href="/shop?sort=newest" className="hover:text-brand-700">New arrivals</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900">Company</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link href="/about" className="hover:text-brand-700">About</Link></li>
            <li><Link href="/contact" className="hover:text-brand-700">Contact</Link></li>
            <li><Link href="/faq" className="hover:text-brand-700">Delivery & FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900">Support</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li>
              Call us:{" "}
              <a href={`tel:${SUPPORT_PHONE}`} className="font-semibold text-brand-700">
                {SUPPORT_PHONE}
              </a>
            </li>
            <li>Mon–Sun, 9am–9pm</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Sufyan Store · Built by sufyanwithcode
      </div>
    </footer>
  );
}
