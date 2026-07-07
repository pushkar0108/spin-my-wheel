const items = [
    {
        title: "Random prize draw",
        subTitle: "Pick a random winner out of a list of potential winners. Ideal for random Twitter prize draws, or other prize games.",
        imageSrc: "/images/gift.jpeg",
    },
    {
        title: "Help fix arguments",
        subTitle: "If you can't agree on something, use the wheel to make a final, random, decision.",
        imageSrc: "/images/1.jpeg",
    },
    {
        title: "At work",
        subTitle: "At standup meetings, use the wheel to draw a random person who should speak first.",
        imageSrc: "/images/office.jpeg",
    },
    {
        title: "In the classroom",
        subTitle: "Gamify education by picking a student randomly who should answer the next question.",
        imageSrc: "/images/school.jpeg",
    },
    {
        title: "At a sleepover",
        subTitle: "Make a wheel for the classic party game Truth or Dare. The wheel decides if the next player should say a truth, or do a dare.",
        imageSrc: "/images/sleep.jpeg",
    },
    {
        title: "Help make a decision",
        subTitle: "Create a Yes or No wheel that will help you make decisions faster.",
        imageSrc: "/images/yes2.jpeg",
    },
]

export default function WhatToUse({ }) {
    return (
        <section className="use-cases" aria-labelledby="useCasesTitle">
            <div className="use-cases__header">
                <h2 id="useCasesTitle" className="section-title">What can I use the wheel for?</h2>
                <p className="section-desc">A few ideas on how you can use a random spinner wheel at work, at home, or in the classroom.</p>
            </div>
            <div className="use-cases-grid">
                {
                    items.map((item) => {
                        return (
                            <article key={item.title} className="use-case-card">
                                <img className="use-case-card__img" src={item.imageSrc} alt={item.title} />
                                <h3>{item.title}</h3>
                                <p>{item.subTitle}</p>
                            </article>
                        )
                    })
                }
            </div>
        </section>
    )
}
