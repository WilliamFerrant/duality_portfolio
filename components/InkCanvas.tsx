"use client";

import { useEffect, useRef } from "react";

type Fleck = {
  x: number;
  y: number;
  radius: number;
  stretch: number;
  angle: number;
  alpha: number;
};

const flecks: Fleck[] = [
  { x: 0.13, y: 0.22, radius: 7, stretch: 1.8, angle: 0.8, alpha: 0.7 },
  { x: 0.16, y: 0.19, radius: 3, stretch: 1.1, angle: 0.3, alpha: 0.85 },
  { x: 0.82, y: 0.28, radius: 6, stretch: 2.4, angle: -0.6, alpha: 0.62 },
  { x: 0.86, y: 0.31, radius: 2.4, stretch: 1, angle: 0.4, alpha: 0.8 },
  { x: 0.78, y: 0.8, radius: 8, stretch: 1.5, angle: 1.2, alpha: 0.55 },
  { x: 0.74, y: 0.84, radius: 3, stretch: 1.6, angle: 0.2, alpha: 0.7 },
  { x: 0.2, y: 0.76, radius: 5, stretch: 2.1, angle: -0.9, alpha: 0.58 },
  { x: 0.09, y: 0.61, radius: 2.3, stretch: 1.3, angle: 0.4, alpha: 0.78 },
  { x: 0.9, y: 0.66, radius: 2.8, stretch: 1.2, angle: 0.9, alpha: 0.7 },
  { x: 0.3, y: 0.12, radius: 2, stretch: 1.8, angle: -0.4, alpha: 0.65 },
];

export function InkCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      const context = canvas.getContext("2d");
      if (!context) return;

      context.scale(ratio, ratio);
      context.clearRect(0, 0, rect.width, rect.height);

      flecks.forEach((fleck, index) => {
        context.save();
        context.translate(fleck.x * rect.width, fleck.y * rect.height);
        context.rotate(fleck.angle);
        context.scale(fleck.stretch, 1);
        context.fillStyle = `rgba(8, 8, 8, ${fleck.alpha})`;
        context.beginPath();
        const points = 9 + (index % 4);
        for (let point = 0; point < points; point += 1) {
          const angle = (point / points) * Math.PI * 2;
          const irregularity = 0.72 + ((point * 17 + index * 13) % 11) / 26;
          const radius = fleck.radius * irregularity;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          if (point === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.closePath();
        context.fill();
        context.restore();
      });
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas className="ink-canvas" ref={ref} aria-hidden="true" />;
}
