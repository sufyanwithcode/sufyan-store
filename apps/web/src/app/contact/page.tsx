const PHONE = process.env.NEXT_PUBLIC_STORE_SUPPORT_PHONE || "03178939754";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-ink-900">Contact us</h1>
      <p className="mt-3 text-slate-600">We're here to help with orders, delivery and anything else.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-6">
          <h3 className="font-semibold text-ink-900">Call / WhatsApp</h3>
          <a href={`tel:${PHONE}`} className="mt-2 block text-lg font-bold text-brand-700">{PHONE}</a>
          <p className="mt-1 text-sm text-slate-500">Mon–Sun, 9am–9pm</p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-6">
          <h3 className="font-semibold text-ink-900">Email</h3>
          <a href="mailto:support@sufyanstore.example" className="mt-2 block text-brand-700">support@sufyanstore.example</a>
        </div>
      </div>
    </div>
  );
}
