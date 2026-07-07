const steps = [
    {
        num: 1,
        title: "Add slices",
        subTitle: "You have the flexibility to add up to 30 slices to the wheel. You can either manually input your entries in the adjacent box or import a list all at once.",
    },
    {
        num: 2,
        title: "Customize",
        subTitle: "Customize the wheel to your preferences. You can configure themes, sounds, speed, and duration—all adjustable through the settings menu!",
    },
    {
        num: 3,
        title: "Spin",
        subTitle: "Click the Spin button to set the wheel in motion. It will come to a stop on one random slice selected by our algorithm.",
    },
];

export default function HowToUse({ }) {
    return (
        <>
            <section className="intro">
                <h1>Spin the wheel to make random choices</h1>
                <p>Build your own wheel to make random decisions, hand out prizes, gamify education, or more…</p>
            </section>

            <section className="steps" aria-labelledby="stepsTitle">
                <h2 id="stepsTitle" className="section-title">How it works</h2>
                <div className="steps-grid">
                    {steps.map((step) => (
                        <article key={step.num} className="step-card">
                            <span className="step-card__num">{step.num}</span>
                            <h3>{step.title}</h3>
                            <p>{step.subTitle}</p>
                        </article>
                    ))}
                </div>
            </section>
        </>
    )
}
