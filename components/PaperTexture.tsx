export function PaperTexture() {
  return (
    <>
      <div className="paper-texture" aria-hidden="true" />
      <svg className="paper-fibers" aria-hidden="true">
        <filter id="paper-fibers-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            seed="7"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper-fibers-noise)" />
      </svg>
    </>
  );
}
