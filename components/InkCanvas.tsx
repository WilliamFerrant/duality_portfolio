"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number };
type Curve = [Point, Point, Point, Point];
type BrushPoint = Point & { angle: number; pressure: number; index: number };
type InkCanvasElement = HTMLCanvasElement & { paintInk?: (progress: number) => void };

const PI2 = Math.PI * 2;
const SIZE = 800;

function noise(seed: number) {
  const value = Math.sin(seed * 91.733 + 17.17) * 43758.5453;
  return value - Math.floor(value);
}

function cubic(curves: Curve[], samples = 180): BrushPoint[] {
  const points: BrushPoint[] = [];
  curves.forEach(([start, controlA, controlB, end], curveIndex) => {
    const count = samples / curves.length;
    for (let step = curveIndex === 0 ? 0 : 1; step < count; step += 1) {
      const t = step / (count - 1);
      const inverse = 1 - t;
      const x =
        inverse ** 3 * start.x +
        3 * inverse ** 2 * t * controlA.x +
        3 * inverse * t ** 2 * controlB.x +
        t ** 3 * end.x;
      const y =
        inverse ** 3 * start.y +
        3 * inverse ** 2 * t * controlA.y +
        3 * inverse * t ** 2 * controlB.y +
        t ** 3 * end.y;
      const dx =
        3 * inverse ** 2 * (controlA.x - start.x) +
        6 * inverse * t * (controlB.x - controlA.x) +
        3 * t ** 2 * (end.x - controlB.x);
      const dy =
        3 * inverse ** 2 * (controlA.y - start.y) +
        6 * inverse * t * (controlB.y - controlA.y) +
        3 * t ** 2 * (end.y - controlB.y);
      points.push({
        x,
        y,
        angle: Math.atan2(dy, dx),
        pressure:
          0.72 +
          Math.sin(t * Math.PI) * 0.28 +
          Math.sin(t * 8.2 + curveIndex) * 0.11,
        index: points.length,
      });
    }
  });
  return points;
}

const blackOuter = cubic([
  [
    { x: 410, y: 82 },
    { x: 584, y: 78 },
    { x: 720, y: 224 },
    { x: 698, y: 407 },
  ],
  [
    { x: 698, y: 407 },
    { x: 681, y: 581 },
    { x: 552, y: 704 },
    { x: 405, y: 712 },
  ],
  [
    { x: 405, y: 712 },
    { x: 266, y: 716 },
    { x: 126, y: 604 },
    { x: 106, y: 444 },
  ],
]);

const blackSpine = cubic([
  [
    { x: 410, y: 84 },
    { x: 310, y: 144 },
    { x: 278, y: 244 },
    { x: 323, y: 318 },
  ],
  [
    { x: 323, y: 318 },
    { x: 365, y: 401 },
    { x: 461, y: 420 },
    { x: 491, y: 504 },
  ],
  [
    { x: 491, y: 504 },
    { x: 523, y: 584 },
    { x: 488, y: 662 },
    { x: 405, y: 712 },
  ],
]);

const whiteOuter = cubic([
  [
    { x: 404, y: 714 },
    { x: 243, y: 710 },
    { x: 110, y: 592 },
    { x: 99, y: 421 },
  ],
  [
    { x: 99, y: 421 },
    { x: 90, y: 266 },
    { x: 194, y: 130 },
    { x: 332, y: 101 },
  ],
]);

const whiteSpine = cubic([
  [
    { x: 405, y: 712 },
    { x: 489, y: 660 },
    { x: 524, y: 584 },
    { x: 492, y: 504 },
  ],
  [
    { x: 492, y: 504 },
    { x: 460, y: 420 },
    { x: 364, y: 401 },
    { x: 323, y: 318 },
  ],
  [
    { x: 323, y: 318 },
    { x: 280, y: 244 },
    { x: 310, y: 144 },
    { x: 410, y: 84 },
  ],
]);

function range(progress: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

function organicPolygon(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  seed: number,
) {
  const points = 18;
  context.beginPath();
  for (let index = 0; index < points; index += 1) {
    const angle = (index / points) * PI2;
    const edge = 0.78 + noise(seed + index) * 0.24;
    const px = x + Math.cos(angle) * width * edge;
    const py = y + Math.sin(angle) * height * edge;
    if (index === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
}

function stamp(
  context: CanvasRenderingContext2D,
  point: BrushPoint,
  color: string,
  width: number,
  seed: number,
  pale = false,
) {
  context.save();
  context.translate(point.x, point.y);
  context.rotate(point.angle);

  const fiberOffset = (noise(seed + 3) - 0.5) * width * 0.45;
  context.globalAlpha = pale ? 0.035 : 0.075;
  context.fillStyle = color;
  organicPolygon(context, 0, fiberOffset, width * 1.15, width * 0.52, seed);
  context.fill();

  const layers = pale ? 7 : 12;
  for (let fiber = 0; fiber < layers; fiber += 1) {
    const offset = (fiber / (layers - 1) - 0.5) * width * 0.9;
    const split = noise(seed * 11 + fiber);
    const length = width * (0.32 + noise(seed * 7 + fiber) * 0.56);
    context.beginPath();
    context.moveTo(-length, offset + (noise(seed + fiber) - 0.5) * 7);
    context.quadraticCurveTo(
      0,
      offset + (noise(seed * 4 + fiber) - 0.5) * 8,
      length * (0.8 + split * 0.35),
      offset,
    );
    context.lineWidth = 1.2 + noise(seed * 3 + fiber) * (pale ? 3 : 5.2);
    context.strokeStyle = color;
    context.globalAlpha =
      (pale ? 0.1 : 0.17) * (0.42 + split * 0.72) * (noise(seed + fiber * 4) > 0.18 ? 1 : 0.3);
    context.stroke();
  }

  context.restore();
}

function drawStroke(
  context: CanvasRenderingContext2D,
  points: BrushPoint[],
  progress: number,
  color: string,
  width: number,
  seed: number,
  pale = false,
) {
  const amount = Math.floor(points.length * progress);
  for (let index = 0; index < amount; index += 1) {
    const point = points[index];
    if (index % (pale ? 2 : 1) !== 0) continue;
    const pressure = point.pressure * (0.84 + Math.sin(index * 0.073 + seed) * 0.13);
    stamp(context, point, color, width * pressure, seed + index * 1.71, pale);
  }

  if (amount > 1) {
    const end = points[Math.min(amount - 1, points.length - 1)];
    context.save();
    context.globalCompositeOperation = pale ? "screen" : "source-over";
    stamp(context, end, color, width * 0.68, seed + amount * 2.2, pale);
    context.restore();
  }
}

function drawWash(
  context: CanvasRenderingContext2D,
  completion: number,
  paper: boolean,
  seed: number,
) {
  if (completion <= 0) return;
  const outline = new Path2D();
  if (paper) {
    outline.moveTo(405, 80);
    outline.bezierCurveTo(588, 82, 716, 222, 708, 403);
    outline.bezierCurveTo(700, 579, 566, 714, 401, 714);
    outline.bezierCurveTo(490, 649, 530, 567, 490, 489);
    outline.bezierCurveTo(451, 414, 360, 391, 321, 315);
    outline.bezierCurveTo(285, 239, 320, 145, 405, 80);
  } else {
    outline.moveTo(401, 714);
    outline.bezierCurveTo(222, 714, 89, 575, 91, 399);
    outline.bezierCurveTo(95, 222, 228, 88, 405, 80);
    outline.bezierCurveTo(320, 145, 285, 239, 321, 315);
    outline.bezierCurveTo(360, 391, 451, 414, 490, 489);
    outline.bezierCurveTo(530, 567, 490, 649, 401, 714);
  }

  context.save();
  context.clip(outline);
  const settle = range(completion, 0.62, 1);
  if (settle > 0) {
    context.globalAlpha = settle;
    context.fillStyle = paper ? "#f0eee8" : "#080808";
    context.fill(outline);
  }
  const reveal = 760 - completion * 720;
  const color = paper ? "#f4f1ea" : "#080808";
  for (let band = 0; band < 88; band += 1) {
    const y = 50 + band * 8.5;
    if (y < reveal) continue;
    const jagged = noise(seed + band * 1.4);
    context.beginPath();
    context.moveTo(45 + jagged * 22, y);
    context.bezierCurveTo(
      225,
      y + (noise(seed * 2 + band) - 0.5) * 10,
      555,
      y + (noise(seed * 5 + band) - 0.5) * 12,
      755 - jagged * 18,
      y + (noise(seed + band) - 0.5) * 5,
    );
    context.strokeStyle = color;
    context.lineWidth = 14 + noise(seed + band * 2.3) * 32;
    context.globalAlpha = paper
      ? 0.04 + noise(seed + band) * 0.1
      : 0.05 + noise(seed + band) * 0.12;
    context.stroke();
  }
  context.restore();
}

function drawSumiDot(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  completion: number,
  seed: number,
) {
  if (completion <= 0) return;
  context.save();
  context.translate(x, y);
  context.scale(completion, completion);
  context.fillStyle = color;
  context.globalAlpha = 0.08;
  organicPolygon(context, 0, 0, 59, 58, seed);
  context.fill();
  context.globalAlpha = 0.94;
  organicPolygon(context, 0, 0, 47, 48, seed + 4);
  context.fill();
  for (let fiber = 0; fiber < 12; fiber += 1) {
    context.beginPath();
    const x1 = (noise(seed + fiber) - 0.5) * 42;
    context.moveTo(x1, -39);
    context.quadraticCurveTo(
      x1 + (noise(seed * 3 + fiber) - 0.5) * 12,
      0,
      x1,
      39,
    );
    context.strokeStyle = color;
    context.lineWidth = 1 + noise(seed + fiber * 2) * 3;
    context.globalAlpha = 0.12 + noise(seed + fiber * 4) * 0.3;
    context.stroke();
  }
  context.restore();
}

function drawSplashes(
  context: CanvasRenderingContext2D,
  color: string,
  completion: number,
) {
  if (completion <= 0) return;
  const marks = [
    [152, 172, 11, 20],
    [178, 146, 4.5, 9],
    [685, 246, 7, 15],
    [719, 287, 3.5, 4],
    [646, 681, 10, 14],
    [613, 714, 4, 11],
    [196, 686, 6, 9],
    [125, 625, 3, 5],
  ];
  marks.forEach(([x, y, width, height], index) => {
    const local = range(completion, index * 0.055, 0.36 + index * 0.06);
    if (!local) return;
    context.save();
    context.translate(x, y);
    context.rotate((noise(index + 8) - 0.5) * 1.8);
    context.scale(local, local);
    context.globalAlpha = 0.25 + noise(index * 9) * 0.62;
    context.fillStyle = color;
    organicPolygon(context, 0, 0, width, height, index + 41);
    context.fill();
    context.restore();
  });
}

export function InkCanvas() {
  const ref = useRef<InkCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    let frame = 0;
    let progress = 0;

    const paint = (requestedProgress: number) => {
      progress = Math.max(0, Math.min(1, requestedProgress));
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      if (
        canvas.width !== Math.round(rect.width * ratio) ||
        canvas.height !== Math.round(rect.height * ratio)
      ) {
        canvas.width = Math.round(rect.width * ratio);
        canvas.height = Math.round(rect.height * ratio);
      }

      context.setTransform(
        (rect.width / SIZE) * ratio,
        0,
        0,
        (rect.height / SIZE) * ratio,
        0,
        0,
      );
      context.clearRect(0, 0, SIZE, SIZE);

      drawStroke(context, blackOuter, range(progress, 0.08, 0.42), "#080808", 56, 21);
      drawStroke(context, blackOuter, range(progress, 0.15, 0.45), "#25231f", 13, 37, true);
      drawStroke(context, blackSpine, range(progress, 0.3, 0.68), "#080808", 50, 58);
      drawStroke(context, blackSpine, range(progress, 0.34, 0.71), "#39352e", 10, 71, true);

      const darkWorld = range(progress, 0.45, 0.57);
      drawStroke(
        context,
        whiteOuter,
        range(progress, 0.5, 0.78) * darkWorld,
        "#f5f2eb",
        54,
        92,
      );
      drawStroke(
        context,
        whiteOuter,
        range(progress, 0.54, 0.8) * darkWorld,
        "#ffffff",
        12,
        104,
        true,
      );
      drawStroke(
        context,
        whiteSpine,
        range(progress, 0.58, 0.84) * darkWorld,
        "#e9e6df",
        50,
        116,
      );
      drawStroke(
        context,
        whiteSpine,
        range(progress, 0.64, 0.86) * darkWorld,
        "#ffffff",
        10,
        132,
        true,
      );

      const wash = range(progress, 0.76, 0.92);
      drawWash(context, wash, false, 181);
      drawWash(context, wash, true, 233);
      drawSumiDot(context, 402, 246, "#080808", range(progress, 0.88, 0.95), 271);
      drawSumiDot(context, 401, 552, "#f0eee8", range(progress, 0.9, 0.97), 301);

      drawSplashes(context, progress > 0.5 ? "#f0eee8" : "#080808", range(progress, 0.75, 0.98));
    };

    canvas.paintInk = (nextProgress) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => paint(nextProgress));
    };

    const resize = () => canvas.paintInk?.(progress);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    paint(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.paintInk = undefined;
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="ink-canvas"
      data-ink-canvas
      aria-hidden="true"
    />
  );
}
