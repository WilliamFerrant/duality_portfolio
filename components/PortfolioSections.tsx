import { capabilities, projects } from "./data";

export function PhilosophySection() {
  return (
    <section className="philosophy section-shell" id="philosophy">
      <div className="section-mark" aria-hidden="true">二</div>
      <div className="philosophy-statement">
        <p className="section-label">The philosophy</p>
        <h2>
          Beautiful interfaces need
          <br />
          <em>strong foundations.</em>
        </h2>
        <p className="philosophy-body">
          I work where the visible and invisible meet. Interface, interaction, systems,
          and infrastructure belong to one considered whole.
        </p>
      </div>
      <div className="philosophy-note">
        <span>Observation</span>
        <p>
          A refined experience is not a layer placed on top of engineering. It is the
          result of both disciplines thinking together.
        </p>
      </div>
    </section>
  );
}

export function ExpertiseSection() {
  return (
    <section className="expertise section-shell" aria-labelledby="expertise-title">
      <h2 id="expertise-title">One practice. Two sides.</h2>
      <div className="expertise-worlds">
        <article className="expertise-world light-world">
          <div className="world-heading">
            <span>Frontend / The light</span>
            <span className="world-symbol" aria-hidden="true">◐</span>
          </div>
          <p>Clarity in the things people touch.</p>
          <ul>
            {capabilities.frontend.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="expertise-world shadow-world">
          <div className="world-heading">
            <span>Backend / The shadow</span>
            <span className="world-symbol" aria-hidden="true">◑</span>
          </div>
          <p>Structure in the systems people depend on.</p>
          <ul>
            {capabilities.backend.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

function ProjectVisual({ project }: { project: (typeof projects)[number] }) {
  return (
    <div className={`project-visual ${project.tone}`} aria-label={`${project.name} visual placeholder`}>
      <span className="project-number">{project.number}</span>
      <div className="project-monogram" aria-hidden="true">
        {project.name
          .split(" ")
          .map((word) => word[0])
          .slice(0, 2)
          .join("")}
      </div>
      <span className="placeholder-label">Project image</span>
    </div>
  );
}

export function WorkSection() {
  return (
    <section className="work section-shell" id="work" aria-labelledby="work-title">
      <div className="work-heading">
        <p className="section-label">Selected work</p>
        <h2 id="work-title">Systems with a point of view.</h2>
      </div>
      <div className="project-list">
        {projects.map((project) => (
          <article className="project" key={project.name}>
            <ProjectVisual project={project} />
            <div className="project-content">
              <h3>{project.name}</h3>
              <p>{project.summary}</p>
              <dl>
                <div>
                  <dt>Role</dt>
                  <dd>{project.role}</dd>
                </div>
                <div>
                  <dt>Built with</dt>
                  <dd>{project.technologies.join(", ")}</dd>
                </div>
              </dl>
              <details>
                <summary>Case study notes <span aria-hidden="true">+</span></summary>
                <p>{project.detail}</p>
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section className="about section-shell" id="about" aria-labelledby="about-title">
      <div className="about-portrait" aria-label="Portrait placeholder for William Ferrant">
        <span>WF</span>
        <p>Portrait / coming soon</p>
      </div>
      <div className="about-copy">
        <p className="section-label">About</p>
        <h2 id="about-title">
          William Ferrant,
          <br />
          <em>fullstack by nature.</em>
        </h2>
        <p>
          I build digital products from the interface down to the infrastructure.
          My approach joins design sensitivity with practical engineering, keeping the
          final experience coherent at every layer.
        </p>
        <p>
          I work independently across frontend systems, backend architecture, and the
          infrastructure that connects them.
        </p>
        <a href="#contact" className="text-link">Start a conversation <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}

export function ContactSection() {
  return (
    <footer className="contact" id="contact">
      <div className="contact-enso" aria-hidden="true">
        <span />
      </div>
      <p className="section-label">Have a project in mind?</p>
      <h2>
        Let&apos;s find the
        <br />
        <em>balance.</em>
      </h2>
      <a href="https://github.com/WilliamFerrant" target="_blank" rel="noreferrer" className="contact-cta">
        Find me on GitHub <span aria-hidden="true">↗</span>
      </a>
      <div className="contact-foot">
        <a className="wordmark" href="#top">
          DUALITY<sup>®</sup>
        </a>
        <p>William Ferrant / Fullstack Developer</p>
        <p>© 2026</p>
      </div>
    </footer>
  );
}
