export function PortfolioModal({ open, landmark, templates, unlocked, selectedTemplate, onClose }) {
  if (!open || !landmark) return null;

  const cards = templates.filter((template) => template.category === landmark.category);
  const isLighthouse = landmark.id === 'lighthouse';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <button className="modal-close" onClick={onClose} aria-label="Close overlay">
          Close
        </button>

        <h2>{landmark.label}</h2>
        <p className="modal-subtitle">{landmark.category}</p>

        {isLighthouse ? (
          <>
            {unlocked ? (
              <div className="lighthouse-section">
                <p>
                  I&apos;m Dhruv Sehgal, a creative technologist designing atmospheric digital experiences,
                  conversion-focused templates, and meaningful product narratives.
                </p>
                <div className="skills">
                  <span>Interaction Design</span>
                  <span>Web Engineering</span>
                  <span>Brand Storytelling</span>
                  <span>Rapid Prototyping</span>
                </div>
                <blockquote>
                  “Dhruv turns functional websites into immersive worlds clients genuinely remember.”
                </blockquote>

                <form className="contact-form" onSubmit={(event) => event.preventDefault()}>
                  <label>
                    Name
                    <input type="text" required />
                  </label>
                  <label>
                    Email
                    <input type="email" required />
                  </label>
                  <label>
                    Business Type
                    <input type="text" placeholder="Agency, Startup, Restaurant..." />
                  </label>
                  <label>
                    Selected Template
                    <input type="text" defaultValue={selectedTemplate?.name || landmark.label} readOnly />
                  </label>
                  <label>
                    Budget Range
                    <select defaultValue="">
                      <option value="" disabled>
                        Choose
                      </option>
                      <option>$3k - $8k</option>
                      <option>$8k - $15k</option>
                      <option>$15k+</option>
                    </select>
                  </label>
                  <label>
                    Message
                    <textarea rows="4" placeholder="Tell me what you want to build." />
                  </label>

                  <button className="cta-button" type="submit">
                    Start Our Journey
                  </button>
                </form>
              </div>
            ) : (
              <p className="locked-note">Explore at least three landmarks to unlock the Lighthouse portal.</p>
            )}
          </>
        ) : (
          <div className="cards-grid">
            {cards.map((template) => (
              <article key={template.id} className="template-card">
                <img src={template.thumbnail} alt={template.name} loading="lazy" />
                <div>
                  <h3>{template.name}</h3>
                  <p>{template.description}</p>
                  <p className="stack">{template.techStack.join(' · ')}</p>
                </div>
                <div className="card-actions">
                  <a href={template.previewLink} target="_blank" rel="noreferrer">
                    View Live Demo
                  </a>
                  <button type="button">Request This Template</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
