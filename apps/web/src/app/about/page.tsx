export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-ink-900">About Sufyan Store</h1>
      <p className="mt-4 leading-relaxed text-slate-600">
        Sufyan Store is a modern online supermarket built to make everyday shopping effortless.
        From fresh groceries and dairy to household essentials and personal care, we deliver quality
        products to your doorstep — fast, reliable, and at fair prices.
      </p>
      <p className="mt-4 leading-relaxed text-slate-600">
        This platform is an original, portfolio-grade engineering project by
        <span className="font-semibold"> sufyanwithcode</span>, showcasing a full-stack, containerized,
        Kubernetes-ready, observable e-commerce ecosystem.
      </p>
    </div>
  );
}
