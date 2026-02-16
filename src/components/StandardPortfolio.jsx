export function StandardPortfolio({ templates, onBack }) {
  return (
    <section className="standard-view">
      <div className="standard-top">
        <h2>Portfolio Directory</h2>
        <button onClick={onBack}>Return to World</button>
      </div>

      <div className="standard-grid">
        {templates.map((template) => (
          <article key={template.id} className="standard-card">
            <img src={template.thumbnail} alt={template.name} loading="lazy" />
            <h3>{template.name}</h3>
            <p>{template.description}</p>
            <p className="stack">{template.category}</p>
            <a href={template.previewLink} target="_blank" rel="noreferrer">
              View Live Demo
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
