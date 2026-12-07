import { capabilities, projects } from "./data";

function InkTransition({ light = false }: { light?: boolean }) {
  return (
    <div className={`ink-transition ${light ? "ink-transition-light" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 1600 120" preserveAspectRatio="none">
        <path d="M0 71 C185 17 327 104 504 51 C707 -9 844 91 1047 46 C1249 0 1401 76 1600 25 L1600 120 L0 120 Z" />
        <path className="dry-edge" d="M0 80 C213 31 345 112 511 62 C716 2 861 101 1061 57 C1268 10 1412 86 1600 37" />
      </svg>
    </div>
  );
}

export function PhilosophySection() {
  return (
    <section className="philosophy section-shell" id="philosophy">
      <InkTransition light />
      <div className="philosophy-index" aria-hidden="true">間</div>
      <div className="philosophy-statement">
        <p className="section-label">The space between</p>
        <h2>
          Interfaces are not a
          <br />
          <em>surface treatment.</em>
        </h2>
        <p className="philosophy-body">
          The experience begins in architecture and ends in the smallest interaction.
          I work across that distance, where a clear system becomes something people
          can understand and trust.
        </p>
      </div>
      <div className="philosophy-note">
        <span>Independent fullstack practice</span>
        <p>Product thinking, interface craft, application logic, and infrastructure.</p>
      </div>
    </section>
  );
}

export function ExpertiseSection() {
  return (
    <section className="expertise" aria-labelledby="expertise-title">
      <div className="expertise-title-row section-shell">
        <p>見 / 見えない</p>
        <h2 id="expertise-title">
          The work is visible.
          <br />
          <em>The reasoning is not.</em>
        </h2>
      </div>
      <div className="expertise-worlds">
        <article className="expertise-world light-world section-shell">
          <div className="world-heading">
            <span>Frontend / The light</span>
            <span aria-hidden="true">Visible</span>
          </div>
          <p>Clarity in the things people touch.</p>
          <ul>
            {capabilities.frontend.map((item, index) => (
              <li key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ul>
        </article>
        <article className="expertise-world shadow-world section-shell">
          <div className="world-heading">
            <span>Backend / The shadow</span>
            <span aria-hidden="true">Invisible</span>
          </div>
          <p>Structure in the systems people depend on.</p>
          <ul>
            {capabilities.backend.map((item, index) => (
              <li key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

function WorkspaceStudy() {
  return (
    <div className="workspace-study" aria-label="Illustrative workspace interface concept">
      <div className="workspace-window">
        <div className="workspace-sidebar">
          <strong>MMS</strong>
          <span>Today</span>
          <span>Projects</span>
          <span>Archive</span>
        </div>
        <div className="workspace-main">
          <div className="workspace-top">
            <div>
              <small>Wednesday</small>
              <h4>Today&apos;s focus</h4>
            </div>
            <span>+ Add task</span>
          </div>
          <div className="task-board">
            <div className="task-column">
              <small>In progress / 03</small>
              <div className="task-slip active"><i />Shape project workspace</div>
              <div className="task-slip"><i />Refine keyboard flow</div>
              <div className="task-slip"><i />Connect data layer</div>
            </div>
            <div className="task-column">
              <small>Up next / 02</small>
              <div className="task-slip warm"><i />Review empty states</div>
              <div className="task-slip"><i />Document release</div>
            </div>
          </div>
        </div>
      </div>
      <span className="visual-caption">Interface concept, not a product screenshot</span>
    </div>
  );
}

function MobileStudy() {
  return (
    <div className="mobile-study" aria-label="Illustrative mobile tracking interface concepts">
      <div className="phone phone-back">
        <div className="phone-bar">ZenTracker</div>
        <p>Week in motion</p>
        <div className="week-dots">
          <i /><i /><i /><i /><i /><i /><i />
        </div>
        <div className="focus-orbit"><span>Focus</span></div>
      </div>
      <div className="phone phone-front">
        <div className="phone-bar"><span>Today</span><b>ZT</b></div>
        <small>Daily rhythm</small>
        <p>Make one thing clear.</p>
        <div className="entry-lines">
          <span><i />Deep work</span>
          <span><i />Read</span>
          <span><i />Walk</span>
        </div>
      </div>
      <span className="visual-caption">Mobile interface concept</span>
    </div>
  );
}

function OperationsStudy() {
  return (
    <div className="operations-study" aria-label="Illustrative operational workflow interface concept">
      <div className="operations-header">
        <span>ForgeTracker</span>
        <small>Run overview</small>
      </div>
      <div className="operations-grid">
        <div className="run-list">
          <small>Active stream</small>
          <span className="run active"><i />Ingest / source-a</span>
          <span className="run"><i />Transform / queue</span>
          <span className="run"><i />Inspect / output</span>
          <span className="run muted"><i />Archive / complete</span>
        </div>
        <div className="run-detail">
          <small>Selected operation</small>
          <h4>Transform queue</h4>
          <p>Validation, normalization, and delivery remain visible as one connected flow.</p>
          <div className="signal-graph" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
          </div>
        </div>
      </div>
      <span className="visual-caption">Editorial interface concept</span>
    </div>
  );
}

function InfrastructureStudy() {
  return (
    <div className="infrastructure-study" aria-label="Conceptual homelab infrastructure diagram">
      <div className="network-edge">
        <span className="node node-gateway">Gateway</span>
        <span className="network-line line-one" />
        <span className="network-line line-two" />
        <span className="network-line line-three" />
        <span className="node node-proxy">Proxy</span>
        <span className="node node-services">Services</span>
        <span className="node node-storage">Storage</span>
        <span className="node node-monitor">Observability</span>
      </div>
      <p className="architecture-note">
        Isolated services.
        <br />
        Explicit paths.
        <br />
        Recoverable state.
      </p>
      <span className="visual-caption">Conceptual architecture, not a live system view</span>
    </div>
  );
}

function ProjectVisual({ visual }: { visual: (typeof projects)[number]["visual"] }) {
  if (visual === "workspace") return <WorkspaceStudy />;
  if (visual === "mobile") return <MobileStudy />;
  if (visual === "operations") return <OperationsStudy />;
  return <InfrastructureStudy />;
}

export function WorkSection() {
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <InkTransition />
      <div className="work-heading section-shell">
        <p className="section-label">Selected work</p>
        <h2 id="work-title">
          Four systems.
          <br />
          <em>Four different problems.</em>
        </h2>
      </div>
      <div className="project-list">
        {projects.map((project) => (
          <article className={`project project-${project.visual}`} key={project.name}>
            <div className="project-visual">
              <ProjectVisual visual={project.visual} />
            </div>
            <div className="project-content">
              <span className="project-index">{project.number} / Selected work</span>
              <h3>{project.name}</h3>
              <p className="project-summary">{project.summary}</p>
              <div className="project-story">
                <div>
                  <span>Problem</span>
                  <p>{project.problem}</p>
                </div>
                <div>
                  <span>Contribution</span>
                  <p>{project.contribution}</p>
                </div>
                <div>
                  <span>Challenge</span>
                  <p>{project.challenge}</p>
                </div>
              </div>
              <p className="project-tech">{project.technologies.join(" / ")}</p>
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
      <div className="about-type" aria-hidden="true">
        <span>Full</span>
        <span>stack</span>
        <i />
        <small>William Ferrant</small>
      </div>
      <div className="about-copy">
        <p className="section-label">About the practice</p>
        <h2 id="about-title">
          I build the whole
          <br />
          <em>conversation.</em>
        </h2>
        <p>
          I am William Ferrant, a freelance fullstack developer working between
          interface and infrastructure. My work starts with the person using the
          product and stays attentive all the way through the systems that support it.
        </p>
        <p>
          I care about restrained interfaces, dependable architecture, and code that
          leaves room for the product to grow.
        </p>
        <a href="#contact" className="text-link">Start a conversation <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}

export function ContactSection() {
  return (
    <footer className="contact" id="contact">
      <InkTransition light />
      <div className="contact-statement section-shell">
        <p className="section-label">The next stroke starts here</p>
        <h2>
          Let&apos;s make the
          <br />
          <em>whole thing work.</em>
        </h2>
        <a href="https://github.com/WilliamFerrant" target="_blank" rel="noreferrer" className="contact-cta">
          GitHub <span aria-hidden="true">↗</span>
        </a>
      </div>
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
