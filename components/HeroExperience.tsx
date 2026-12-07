"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

type TextureSet = {
  black: THREE.CanvasTexture;
  white: THREE.CanvasTexture;
  grain: THREE.CanvasTexture;
};

type Uniform<T> = { value: T };

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smoothstep = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const INK_TEXTURE_SIZE = 1400;
const INK_RADIUS = 545;

const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function yinYangPath(cx: number, cy: number, radius: number, black: boolean) {
  const path = new Path2D();
  const innerRadius = radius / 2;

  // Same balanced S-curve geometry as the reference: one outer circle,
  // then the two opposing half-circles that form the flowing divide.
  path.moveTo(cx, cy - radius);
  path.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2, black);
  path.arc(cx, cy + innerRadius, innerRadius, Math.PI / 2, -Math.PI / 2, true);
  path.arc(cx, cy - innerRadius, innerRadius, Math.PI / 2, -Math.PI / 2, false);
  path.closePath();
  return path;
}

function createInkTextures(): TextureSet {
  const size = 1400;
  const center = size / 2;
  const radius = 485;

  const makeCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    return canvas;
  };

  const makeDots = (ctx: CanvasRenderingContext2D, color: string, x: number, y: number, seed: number) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    for (let index = 0; index <= 100; index++) {
      const angle = (index / 100) * Math.PI * 2;
      const r = radius / 8 * (1 + Math.sin(angle * 7 + seed) * 0.025 + (random(seed + index) - 0.5) * 0.035);
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const paintLobe = (
    output: HTMLCanvasElement,
    path: Path2D,
    color: string,
    seed: number,
    dot: { x: number; y: number } | null,
  ) => {
    const paintCanvas = makeCanvas();
    const ctx = paintCanvas.getContext("2d", { alpha: true });
    const outputContext = output.getContext("2d", { alpha: true });
    if (!ctx || !outputContext) throw new Error("Unable to create brush texture");

    const isBlack = color === "#080808";
    const lowPigment = isBlack ? "rgba(8,8,8,0.22)" : "rgba(252,251,248,0.22)";
    const midPigment = isBlack ? "rgba(8,8,8,0.48)" : "rgba(252,251,248,0.48)";

    // Diffuse wet pigment outside the edge. The main body below remains textured,
    // so the blur reads as ink bleed rather than a gaussian blur filter on a logo.
    ctx.save();
    ctx.filter = "blur(15px)";
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = color;
    ctx.fill(path);
    ctx.restore();

    ctx.save();
    ctx.clip(path);

    // Uneven loaded wash. Slightly stronger in the middle, lighter at the brush edge.
    const wash = ctx.createRadialGradient(
      center - radius * 0.13,
      center - radius * 0.17,
      radius * 0.08,
      center + radius * 0.05,
      center,
      radius * 1.12,
    );
    wash.addColorStop(0, midPigment);
    wash.addColorStop(0.58, lowPigment);
    wash.addColorStop(1, isBlack ? "rgba(8,8,8,0.13)" : "rgba(252,251,248,0.13)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, size, size);

    // Broad, overlapping brush passes. Their paths drift independently instead
    // of tracing the same circular rings.
    for (let pass = 0; pass < 84; pass++) {
      const itemSeed = seed + pass * 13.73;
      const angle = random(itemSeed) * Math.PI * 2;
      const distance = radius * Math.sqrt(random(itemSeed + 1));
      const x = center + Math.cos(angle) * distance;
      const y = center + Math.sin(angle) * distance;
      const tangent = angle + Math.PI / 2 + (random(itemSeed + 2) - 0.5) * 1.35;
      const length = radius * (0.12 + random(itemSeed + 3) * 0.54);
      const bend = (random(itemSeed + 4) - 0.5) * radius * 0.18;

      ctx.beginPath();
      ctx.moveTo(
        x - Math.cos(tangent) * length * 0.5,
        y - Math.sin(tangent) * length * 0.5,
      );
      ctx.bezierCurveTo(
        x - Math.cos(tangent) * length * 0.18 + Math.cos(tangent + 1.1) * bend,
        y - Math.sin(tangent) * length * 0.18 + Math.sin(tangent + 1.1) * bend,
        x + Math.cos(tangent) * length * 0.22 - Math.cos(tangent - 0.8) * bend,
        y + Math.sin(tangent) * length * 0.22 - Math.sin(tangent - 0.8) * bend,
        x + Math.cos(tangent) * length * 0.5,
        y + Math.sin(tangent) * length * 0.5,
      );
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = radius * (0.018 + random(itemSeed + 5) * 0.11);
      ctx.globalAlpha = 0.025 + random(itemSeed + 6) * 0.095;
      ctx.stroke();
    }

    // Dry-brush fibres follow a loose local flow, with varied lengths and pressure.
    for (let fibre = 0; fibre < 2450; fibre++) {
      const itemSeed = seed * 3 + fibre * 2.71;
      const angle = random(itemSeed) * Math.PI * 2;
      const distance = radius * Math.sqrt(random(itemSeed + 1));
      const x = center + Math.cos(angle) * distance;
      const y = center + Math.sin(angle) * distance;
      const direction = angle + Math.PI / 2 + (random(itemSeed + 2) - 0.5) * 1.8;
      const length = 5 + random(itemSeed + 3) * (fibre % 17 === 0 ? 105 : 48);
      const width = 0.45 + random(itemSeed + 4) * (fibre % 19 === 0 ? 4.6 : 1.9);
      const curve = (random(itemSeed + 5) - 0.5) * 11;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + Math.cos(direction) * length * 0.5 + curve,
        y + Math.sin(direction) * length * 0.5 - curve,
        x + Math.cos(direction) * length,
        y + Math.sin(direction) * length,
      );
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.035 + random(itemSeed + 6) * 0.19;
      ctx.stroke();
    }

    // Pigment pools: irregular spots, not a regular halftone or a circular outline.
    for (let spot = 0; spot < 1450; spot++) {
      const itemSeed = seed * 5 + spot * 4.17;
      const angle = random(itemSeed) * Math.PI * 2;
      const distance = radius * Math.sqrt(random(itemSeed + 1));
      const x = center + Math.cos(angle) * distance;
      const y = center + Math.sin(angle) * distance;
      const r = 0.35 + random(itemSeed + 2) * (spot % 31 === 0 ? 5.2 : 1.8);
      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        r * (1.1 + random(itemSeed + 3) * 1.8),
        r * (0.55 + random(itemSeed + 4) * 0.8),
        random(itemSeed + 5) * Math.PI,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.035 + random(itemSeed + 6) * 0.2;
      ctx.fill();
    }

    // Broken paper gaps make the paint feel dry and uneven.
    ctx.globalCompositeOperation = "destination-out";
    for (let gap = 0; gap < 470; gap++) {
      const itemSeed = seed * 7 + gap * 5.13;
      const angle = random(itemSeed) * Math.PI * 2;
      const distance = radius * Math.sqrt(random(itemSeed + 1));
      const x = center + Math.cos(angle) * distance;
      const y = center + Math.sin(angle) * distance;
      const direction = angle + Math.PI / 2 + (random(itemSeed + 2) - 0.5) * 1.6;
      const length = 5 + random(itemSeed + 3) * 36;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(direction) * length, y + Math.sin(direction) * length);
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 0.5 + random(itemSeed + 4) * 2.3;
      ctx.globalAlpha = 0.09 + random(itemSeed + 5) * 0.26;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";

    if (dot) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.94;
      ctx.beginPath();
      for (let point = 0; point <= 90; point++) {
        const a = (point / 90) * Math.PI * 2;
        const r = radius / 8 * (1 + Math.sin(a * 7 + seed) * 0.022 + (random(seed + point) - 0.5) * 0.035);
        const x = dot.x + Math.cos(a) * r;
        const y = dot.y + Math.sin(a) * r;
        if (point === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Two low-opacity feather passes break the cut-out edge without softening
    // the whole mark into an out-of-focus disc.
    outputContext.save();
    outputContext.globalAlpha = 0.82;
    outputContext.filter = "blur(1.25px)";
    outputContext.drawImage(paintCanvas, 0, 0);
    outputContext.globalAlpha = 0.16;
    outputContext.filter = "blur(5px)";
    outputContext.drawImage(paintCanvas, 0, 0);
    outputContext.restore();

    // A small number of stray droplets escape the edge like real brush flicks.
    outputContext.save();
    outputContext.fillStyle = color;
    for (let drop = 0; drop < 58; drop++) {
      const itemSeed = seed * 11 + drop * 3.9;
      const angle = random(itemSeed) * Math.PI * 2;
      const distance = radius * (1.015 + random(itemSeed + 1) * 0.12);
      const x = center + Math.cos(angle) * distance;
      const y = center + Math.sin(angle) * distance;
      const r = 0.6 + random(itemSeed + 2) * (drop % 9 === 0 ? 4.4 : 1.8);
      outputContext.globalAlpha = 0.08 + random(itemSeed + 3) * 0.34;
      outputContext.beginPath();
      outputContext.ellipse(x, y, r * 1.5, r, angle, 0, Math.PI * 2);
      outputContext.fill();
    }
    outputContext.restore();
  };

  const blackCanvas = makeCanvas();
  const whiteCanvas = makeCanvas();
  const blackPath = yinYangPath(center, center, radius, true);
  const whitePath = yinYangPath(center, center, radius, false);

  // The opposing dots belong to their respective ink fields.
  paintLobe(
    blackCanvas,
    blackPath,
    "#080808",
    17,
    { x: center, y: center - radius / 2 },
  );
  paintLobe(
    whiteCanvas,
    whitePath,
    "#fcfbf8",
    83,
    { x: center, y: center + radius / 2 },
  );

  const grainCanvas = document.createElement("canvas");
  grainCanvas.width = grainCanvas.height = 512;
  const grainContext = grainCanvas.getContext("2d");
  if (!grainContext) throw new Error("Unable to create grain texture");

  const pixels = grainContext.createImageData(512, 512);
  for (let index = 0; index < pixels.data.length; index += 4) {
    const value = Math.floor(random(index * 0.017) * 255);
    pixels.data[index] = value;
    pixels.data[index + 1] = value;
    pixels.data[index + 2] = value;
    pixels.data[index + 3] = 255;
  }
  grainContext.putImageData(pixels, 0, 0);

  const toTexture = (canvas: HTMLCanvasElement) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    return texture;
  };

  return {
    black: toTexture(blackCanvas),
    white: toTexture(whiteCanvas),
    grain: toTexture(grainCanvas),
  };
}

const vertexShader = [
  "varying vec2 vUv;",
  "void main(){",
  "  vUv = uv;",
  "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
  "}",
].join("\n");

const fragmentShader = [
  "precision highp float;",
  "varying vec2 vUv;",
  "uniform sampler2D uBlack;",
  "uniform sampler2D uWhite;",
  "uniform sampler2D uGrain;",
  "uniform float uRevealBlack;",
  "uniform float uRevealWhite;",
  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "float noise(vec2 p){",
  "  vec2 i = floor(p); vec2 f = fract(p);",
  "  f = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y);",
  "}",
  "float revealMask(float progress, float order, float roughness){",
  "  float edge = 0.012 + roughness * 0.022;",
  "  return 1.0 - smoothstep(progress - edge, progress + edge, order);",
  "}",
  "void main(){",
  "  vec2 p = (vUv - 0.5) * 2.0;",
  "  float field = noise(vUv * vec2(8.0, 5.0)) - 0.5;",
  "  float grain = texture2D(uGrain, vUv * 5.0).r - 0.5;",
  "  float angle = atan(p.y, p.x);",
  "  float order = fract((1.5707963 - angle) / 6.2831853 + field * 0.115 + grain * 0.026);",
  "  float roughness = noise(vUv * vec2(31.0, 19.0));",
  "  vec4 blackInk = texture2D(uBlack, vUv);",
  "  vec4 whiteInk = texture2D(uWhite, vUv);",
  "  float blackAlpha = blackInk.a * revealMask(uRevealBlack, order, roughness);",
  "  float whiteAlpha = whiteInk.a * revealMask(uRevealWhite, order, roughness);",
  "  float alpha = blackAlpha + whiteAlpha * (1.0 - blackAlpha);",
  "  vec3 color = (blackInk.rgb * blackAlpha + whiteInk.rgb * whiteAlpha * (1.0 - blackAlpha)) / max(alpha, 0.0001);",
  "  color += (grain * 0.035);",
  "  gl_FragColor = vec4(color, alpha);",
  "}",
].join("\n");


const backdropFragmentShader = [
  "precision highp float;",
  "varying vec2 vUv;",
  "uniform sampler2D uGrain;",
  "uniform float uDark;",
  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "float noise(vec2 p){",
  "  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y);",
  "}",
  "void main(){",
  "  vec2 uv = vUv;",
  "  float broadWash = (noise(uv * vec2(4.0, 7.0)) - 0.5) * 0.42;",
  "  float fineWash = (noise(uv * vec2(21.0, 29.0)) - 0.5) * 0.11;",
  "  float edgeField = uv.x + broadWash + fineWash + sin(uv.y * 9.0) * 0.022;",
  "  float boundary = 1.38 - uDark * 1.72;",
  "  float inkSpread = smoothstep(boundary - 0.025, boundary + 0.025, edgeField);",
  "  float grain = texture2D(uGrain, uv * 7.0).r - 0.5;",
  "  vec3 paper = vec3(0.941, 0.933, 0.910);",
  "  vec3 ink = vec3(0.025, 0.025, 0.024);",
  "  vec3 color = mix(paper, ink, inkSpread);",
  "  color += grain * (0.024 - inkSpread * 0.012);",
  "  gl_FragColor = vec4(color, 1.0);",
  "}",
].join("\n");

export function HeroExperience() {
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const frontendRef = useRef<HTMLDivElement | null>(null);
  const backendRef = useRef<HTMLDivElement | null>(null);
  const endingRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !stage || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    let textures: TextureSet;
    let geometry: THREE.PlaneGeometry;
    let material: THREE.ShaderMaterial;
    let mesh: THREE.Mesh;
    let resizeObserver: ResizeObserver | undefined;
    let lenis: Lenis | undefined;
    let disposed = false;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        premultipliedAlpha: false,
      });
    } catch (error) {
      console.error("DUALITY could not initialize WebGL", error);
      stage.classList.add("webgl-fallback");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    try {
      textures = createInkTextures();
    } catch (error) {
      renderer.dispose();
      console.error("DUALITY could not create the ink artwork", error);
      stage.classList.add("webgl-fallback");
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 2;

    const backdropGeometry = new THREE.PlaneGeometry(2, 2);
    const backdropUniforms = {
      uGrain: { value: textures.grain },
      uDark: { value: 0 },
    };
    const backdropMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: backdropFragmentShader,
      uniforms: backdropUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const backdropMesh = new THREE.Mesh(backdropGeometry, backdropMaterial);
    backdropMesh.position.z = -0.1;
    scene.add(backdropMesh);

    geometry = new THREE.PlaneGeometry(1, 1);

    const uniforms = {
      uBlack: { value: textures.black },
      uWhite: { value: textures.white },
      uGrain: { value: textures.grain },
      uRevealBlack: { value: 0 },
      uRevealWhite: { value: 0 },
    };

    material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const resize = () => {
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      const aspect = width / height;
      camera.left = -aspect;
      camera.right = aspect;
      camera.top = 1;
      camera.bottom = -1;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      backdropMesh.scale.set(aspect, 1, 1);
      const diameter = Math.min(height * 0.78, width * (width < 700 ? 0.88 : 0.56));
      const textureScale = INK_TEXTURE_SIZE / (INK_RADIUS * 2);
      const worldDiameter = (diameter / height) * 2 * textureScale;
      mesh.scale.set(worldDiameter, worldDiameter, 1);
      renderer.render(scene, camera);
    };

    const render = () => {
      if (!disposed) renderer.render(scene, camera);
    };

    resize();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    const lenisInstance = reducedMotion
      ? undefined
      : new Lenis({
          smoothWheel: true,
          wheelMultiplier: 0.9,
          touchMultiplier: 1.2,
          lerp: 0.1,
          anchors: true,
        });
    lenis = lenisInstance;

    const onLenisScroll = () => { ScrollTrigger.update(); render(); };
    lenis?.on("scroll", onLenisScroll);

    const tick = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      if (reducedMotion) {
        uniforms.uRevealBlack.value = 1;
        uniforms.uRevealWhite.value = 1;
        backdropUniforms.uDark.value = 1;
        stage.style.color = "#f0eee8";
        gsap.set([introRef.current, frontendRef.current, backendRef.current, scrollRef.current], { autoAlpha: 0 });
        gsap.set(endingRef.current, { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.set([frontendRef.current, backendRef.current, endingRef.current], {
        autoAlpha: 0,
        y: 20,
      });
      gsap.set(progressRef.current, { scaleX: 0 });
      gsap.set(scrollRef.current, { autoAlpha: 1 });

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
        onUpdate: render,
      });

      timeline
        .to(uniforms.uRevealBlack, { value: 1, duration: 0.46 }, 0.03)
        .to(scrollRef.current, { autoAlpha: 0, duration: 0.06 }, 0.06)
        .to(introRef.current, { autoAlpha: 0, y: -18, duration: 0.08 }, 0.38)
        .to(frontendRef.current, { autoAlpha: 1, y: 0, duration: 0.07 }, 0.28)
        .to(frontendRef.current, { autoAlpha: 0, y: -14, duration: 0.06 }, 0.43)
        .to(stage, { color: "#f0eee8", duration: 0.22 }, 0.44)
        .to(backdropUniforms.uDark, { value: 1, duration: 0.31 }, 0.44)
        .to(uniforms.uRevealWhite, { value: 1, duration: 0.48 }, 0.48)
        .to(backendRef.current, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.67)
        .to(backendRef.current, { autoAlpha: 0, y: -14, duration: 0.06 }, 0.83)
        .to(endingRef.current, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.89)
        .to(progressRef.current, { scaleX: 1, duration: 1 }, 0);
    }, root);
    render();

    const refresh = () => { ScrollTrigger.refresh(); render(); };
    window.addEventListener("load", refresh, { once: true });
    const onVisibilityChange = () => {
      if (!document.hidden) render();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      context.revert();
      window.removeEventListener("load", refresh);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      lenis?.off("scroll", onLenisScroll);
      lenis?.destroy();
      gsap.ticker.remove(tick);
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === root) trigger.kill();
      });
      textures.black.dispose();
      textures.white.dispose();
      textures.grain.dispose();
      material.dispose();
      geometry.dispose();
      backdropMaterial.dispose();
      backdropGeometry.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section className="hero-scroll" id="top" ref={rootRef} aria-label="DUALITY introduction">
      <div className="hero-stage" ref={stageRef}>
        <canvas ref={canvasRef} className="hero-webgl" aria-hidden="true" />
        <header className="site-nav">
          <a className="wordmark" href="#top" aria-label="DUALITY home">DUALITY<span>®</span></a>
          <span className="nav-owner">William Ferrant / Independent developer</span>
          <nav aria-label="Main navigation">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#contact">Contact ↗</a>
          </nav>
        </header>

        <div className="hero-intro" ref={introRef}>
          <p>INDEPENDENT FULLSTACK DEVELOPER</p>
          <h1>Design &amp;<br /><em>engineering</em></h1>
          <span>Two sides. One vision.</span>
        </div>

        <div className="hero-caption caption-light" ref={frontendRef}>
          <span>01 / FRONTEND</span>
          <strong>The visible side.</strong>
          <p>Where ideas become experiences.</p>
        </div>

        <div className="hero-caption caption-dark" ref={backendRef}>
          <span>02 / BACKEND</span>
          <strong>The invisible side.</strong>
          <p>Where logic becomes reality.</p>
        </div>

        <div className="hero-ending" ref={endingRef}>
          <p>DUALITY</p>
          <span>Two sides. One vision. — William Ferrant</span>
        </div>

        <div className="scroll-indicator" ref={scrollRef} aria-hidden="true">
          <span>SCROLL TO EXPLORE</span>
          <i />
        </div>
        <div className="hero-progress" aria-hidden="true"><span ref={progressRef} /></div>
      </div>
    </section>
  );
}
