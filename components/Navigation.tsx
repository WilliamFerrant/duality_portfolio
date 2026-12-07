export function Navigation() {
  return (
    <header className="site-nav" aria-label="Primary navigation">
      <a className="wordmark" href="#top" aria-label="Duality, back to top">
        DUALITY<sup>®</sup>
      </a>
      <span className="nav-owner">William Ferrant</span>
      <nav>
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a className="contact-link" href="#contact">
          Contact <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>
  );
}
