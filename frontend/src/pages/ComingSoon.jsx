export default function ComingSoon({ title, text }) {
  return (
    <section className="rounded-3xl border border-base-300 bg-card p-8">
      <h1 className="text-3xl font-semibold text-primary">{title}</h1>
      <p className="mt-3 text-muted">{text}</p>
      <p className="mt-6 font-medium text-secondary">This page isn't built yet.</p>
    </section>
  );
}
