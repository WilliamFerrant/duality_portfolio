"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useScrollTimeline(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = root.current;
    if (!element) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const setup = () => {
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === element) trigger.kill();
      });

      if (reducedMotion.matches) {
        element.dataset.reduced = "true";
        return;
      }

      delete element.dataset.reduced;

      const context = gsap.context(() => {
        const path = (name: string) => element.querySelector(`[data-stroke="${name}"]`);

        gsap.set(element.querySelectorAll("[data-dot]"), {
          opacity: 0,
          scale: 0.88,
          transformOrigin: "center",
        });
        gsap.set(element.querySelector("[data-completion]"), { opacity: 0 });
        gsap.set(element.querySelectorAll("[data-caption]"), {
          opacity: 0,
          y: 18,
        });
        gsap.set(element.querySelector("[data-end-copy]"), {
          opacity: 0,
          y: 18,
        });
        gsap.set(element.querySelectorAll("[data-stroke]"), {
          strokeDasharray: "1",
          strokeDashoffset: 1,
        });

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: element,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            pin: element.querySelector("[data-stage]"),
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to("[data-hero-copy]", { opacity: 0, y: -16, duration: 0.08 }, 0.07)
          .to(path("black-ghost"), { strokeDashoffset: 0, duration: 0.34 }, 0.1)
          .to(path("black"), { strokeDashoffset: 0, duration: 0.38 }, 0.13)
          .to(path("black-dry"), { strokeDashoffset: 0, duration: 0.27 }, 0.19)
          .to("[data-caption='frontend']", { opacity: 1, y: 0, duration: 0.08 }, 0.24)
          .to(path("black-inner"), { strokeDashoffset: 0, duration: 0.34 }, 0.31)
          .to("[data-caption='frontend']", { opacity: 0, y: -10, duration: 0.07 }, 0.43)
          .to(
            "[data-stage]",
            { backgroundColor: "#080808", color: "#F0EEE8", duration: 0.16 },
            0.43,
          )
          .to("[data-texture]", { opacity: 0.16, duration: 0.14 }, 0.45)
          .to(path("white-ghost"), { strokeDashoffset: 0, duration: 0.3 }, 0.5)
          .to(path("white"), { strokeDashoffset: 0, duration: 0.32 }, 0.52)
          .to(path("white-dry"), { strokeDashoffset: 0, duration: 0.26 }, 0.57)
          .to("[data-caption='backend']", { opacity: 1, y: 0, duration: 0.08 }, 0.59)
          .to(path("white-inner"), { strokeDashoffset: 0, duration: 0.3 }, 0.66)
          .to("[data-caption='backend']", { opacity: 0, y: -10, duration: 0.07 }, 0.79)
          .to("[data-completion]", { opacity: 0.94, duration: 0.12 }, 0.79)
          .to("[data-dot='ink']", { opacity: 1, scale: 1, duration: 0.07 }, 0.82)
          .to("[data-dot='paper']", { opacity: 1, scale: 1, duration: 0.07 }, 0.84)
          .to("[data-artwork]", { scale: 0.8, y: -58, duration: 0.13 }, 0.84)
          .to("[data-splashes]", { opacity: 0.86, duration: 0.08 }, 0.78)
          .to("[data-end-copy]", { opacity: 1, y: 0, duration: 0.08 }, 0.91)
          .to("[data-progress]", { scaleX: 1, duration: 1 }, 0);
      }, element);

      return context;
    };

    let context = setup();
    const refresh = () => {
      context?.revert();
      context = setup();
    };
    reducedMotion.addEventListener("change", refresh);
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });

    return () => {
      reducedMotion.removeEventListener("change", refresh);
      context?.revert();
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === element) trigger.kill();
      });
    };
  }, [root]);
}
