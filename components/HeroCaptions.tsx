export function FrontendCaption() {
  return (
    <div className="hero-caption frontend-caption" data-caption="frontend">
      <span className="caption-side">01 / Frontend</span>
      <p className="caption-title">The visible side.</p>
      <p className="caption-copy">Where ideas become experiences.</p>
    </div>
  );
}

export function BackendCaption() {
  return (
    <div className="hero-caption backend-caption" data-caption="backend">
      <span className="caption-side">02 / Backend</span>
      <p className="caption-title">The invisible side.</p>
      <p className="caption-copy">Where logic becomes reality.</p>
    </div>
  );
}
