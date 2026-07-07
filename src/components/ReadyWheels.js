import Link from 'next/link';

const wheels = [
  { label: "Truth & Dare wheel", href: "/truth-wheel", dotColor: "#ec4899" },
  { label: "Lucky 7 wheel", href: "/lucky-7-wheel", dotColor: "#eab308" },
  { label: "Random Decision wheel", href: "/random-decision-wheel", dotColor: "#3b82f6" },
];

export default function ReadyWheels() {
  return (
    <section className="ready-wheels" aria-labelledby="readyWheelsTitle">
      <h2 id="readyWheelsTitle" className="section-title">Ready-made wheels</h2>
      <div className="ready-wheels-grid">
        {wheels.map((wheel) => (
          <Link key={wheel.href} href={wheel.href} className="ready-wheel-card">
            <span className="ready-wheel-card__dot" style={{ '--dot-color': wheel.dotColor }}></span>
            <span className="ready-wheel-card__label">{wheel.label}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          </Link>
        ))}
      </div>
    </section>
  );
}
