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
        const canvas = element.querySelector<HTMLCanvasElement>("[data-ink-canvas]") as
          | (HTMLCanvasElement & { paintInk?: (progress: number) => void })
          | null;
        canvas?.paintInk?.(1);
        return;
      }

      delete element.dataset.reduced;

      const context = gsap.context(() => {
        const state = { ink: 0 };
        const canvas = element.querySelector<HTMLCanvasElement>("[data-ink-canvas]") as
          | (HTMLCanvasElement & { paintInk?: (progress: number) => void })
          | null;

        gsap.set(element.querySelectorAll("[data-caption]"), {
          opacity: 0,
          y: 18,
        });
        gsap.set(element.querySelector("[data-end-copy]"), {
          opacity: 0,
          y: 18,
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
          onUpdate: () => canvas?.paintInk?.(state.ink),
        });

        timeline
          .to(state, { ink: 1, duration: 1 }, 0)
          .to("[data-hero-copy]", { opacity: 0, y: -20, duration: 0.1 }, 0.08)
          .to("[data-caption='frontend']", { opacity: 1, y: 0, duration: 0.08 }, 0.25)
          .to("[data-caption='frontend']", { opacity: 0, y: -10, duration: 0.07 }, 0.43)
          .to(
            "[data-stage]",
            { backgroundColor: "#080808", color: "#F0EEE8", duration: 0.14 },
            0.44,
          )
          .to("[data-texture]", { opacity: 0.2, duration: 0.12 }, 0.45)
          .to("[data-caption='backend']", { opacity: 1, y: 0, duration: 0.08 }, 0.59)
          .to("[data-caption='backend']", { opacity: 0, y: -10, duration: 0.07 }, 0.79)
          .to("[data-artwork]", { scale: 0.88, xPercent: -4, y: -42, duration: 0.13 }, 0.84)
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
