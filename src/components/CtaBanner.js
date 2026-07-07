export default function CtaBanner() {
  const handleSpinNow = () => {
    const target = document.querySelector('.wheel-section');
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section className="cta-banner">
      <div className="cta-banner__content">
        <h2>Let&apos;s give the wheel a Spin!</h2>
        <p>Happy Spinning!</p>
      </div>
      <button type="button" className="btn btn--accent btn--lg" id="scrollToSpin" onClick={handleSpinNow}>Spin Now</button>
    </section>
  );
}
