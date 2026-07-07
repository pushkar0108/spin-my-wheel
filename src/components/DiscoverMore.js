const tags = [
  "Casual Games",
  "Programming",
  "Educational Resources",
  "Visual Art & Design",
  "Merit Prizes & Contests",
  "Social Sciences",
];

export default function DiscoverMore() {
  return (
    <section className="discover" aria-labelledby="discoverTitle">
      <h2 id="discoverTitle" className="section-title">Discover more</h2>
      <div className="discover-tags">
        {tags.map((tag) => (
          <a key={tag} href="#" className="discover-tag">{tag}</a>
        ))}
      </div>
    </section>
  );
}
