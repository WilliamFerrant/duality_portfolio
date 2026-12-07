"use client";

import { useRef } from "react";
import { BackendCaption, FrontendCaption } from "./HeroCaptions";
import { InkCanvas } from "./InkCanvas";
import { Navigation } from "./Navigation";
import { PaperTexture } from "./PaperTexture";
import { useScrollTimeline } from "./ScrollTimeline";
import { YinYangArtwork } from "./YinYangArtwork";

export function HeroSection() {
  const root = useRef<HTMLElement>(null);
  useScrollTimeline(root);

  return (
    <section className="hero-scroll" id="top" ref={root} aria-label="DUALITY introduction">
      <div className="hero-stage" data-stage>
        <div className="hero-textures" data-texture>
          <PaperTexture />
        </div>
        <Navigation />

        <div className="hero-intro" data-hero-copy>
          <p className="hero-kicker">Portfolio / Fullstack Developer</p>
          <h1>
            Between design
            <br />
            <em>&amp; engineering.</em>
          </h1>
          <p className="hero-support">A balance of two worlds.</p>
        </div>

        <div className="hero-splashes" data-splashes>
          <InkCanvas />
        </div>
        <YinYangArtwork />
        <FrontendCaption />
        <BackendCaption />

        <div className="hero-end" data-end-copy>
          <p>Two sides. One vision.</p>
          <span>William Ferrant / Fullstack Developer</span>
        </div>

        <div className="hero-progress" aria-hidden="true">
          <span data-progress />
        </div>
        <div className="hero-foot">
          <span>Design × Engineering</span>
          <a href="#work">Skip introduction <span aria-hidden="true">↓</span></a>
          <span>2026</span>
        </div>
      </div>
    </section>
  );
}
