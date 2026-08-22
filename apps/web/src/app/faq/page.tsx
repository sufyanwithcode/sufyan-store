const PHONE = process.env.NEXT_PUBLIC_STORE_SUPPORT_PHONE || "03178939754";

export const metadata = { title: "Delivery & FAQ" };

const FAQS = [
  { q: "What are the delivery charges?", a: "Delivery is free on orders over PKR 3,000. Below that, a flat fee of PKR 149 applies." },
  { q: "Which payment methods do you accept?", a: "Cash on Delivery is available now. Card and online payment are supported in the platform architecture." },
  { q: "How do I track my order?", a: "Every order has a visual status timeline: Pending → Confirmed → Packed → Out for Delivery → Delivered." },
  { q: "How can I contact support?", a: `Call or WhatsApp us at ${PHONE}, Mon–Sun 9am–9pm.` },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-ink-900">Delivery &amp; FAQ</h1>
      <div className="mt-8 space-y-4">
        {FAQS.map((f) => (
          <div key={f.q} className="rounded-2xl border border-slate-200 p-6">
            <h3 className="font-semibold text-ink-900">{f.q}</h3>
            <p className="mt-2 text-slate-600">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
