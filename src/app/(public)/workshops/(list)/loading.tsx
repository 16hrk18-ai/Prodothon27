export default function Loading() {
  return (
    <section className="section-tight" aria-busy="true">
      <div className="wrap grid gap-6">
        <span className="sr-only" role="status">Loading…</span>
        <div className="skeleton" style={{ height: 20, width: 160 }} />
        <div className="skeleton" style={{ height: 96, width: "70%" }} />
        <div className="skeleton" style={{ height: 20, width: "50%" }} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-6">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 280 }} />)}
        </div>
      </div>
    </section>
  );
}
