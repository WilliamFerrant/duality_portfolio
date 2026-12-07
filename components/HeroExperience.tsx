"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

type InkMaps = { black: THREE.CanvasTexture; white: THREE.CanvasTexture; grain: THREE.CanvasTexture };
type PaintUniforms = { uBlack: { value: THREE.Texture }; uWhite: { value: THREE.Texture }; uGrain: { value: THREE.Texture }; uRevealBlack: { value: number }; uRevealWhite: { value: number }; uDark: { value: number }; uTime: { value: number }; uResolution: { value: THREE.Vector2 } };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const seeded = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function makeInkMaps(): InkMaps {
  const size = 1024;
  const makeCanvas = () => { const c = document.createElement("canvas"); c.width = c.height = size; return c; };
  const blackCanvas = makeCanvas();
  const whiteCanvas = makeCanvas();
  const black = blackCanvas.getContext("2d")!;
  const white = whiteCanvas.getContext("2d")!;
  const center = size / 2;
  const outer = 405;

  // Two hand-shaped lobes, deliberately asymmetric; the silhouette is painted, not vector-rendered.
  const blackShape = new Path2D();
  blackShape.moveTo(center + 3, center - outer);
  blackShape.bezierCurveTo(center + outer * .91, center - outer * .99, center + outer * 1.04, center - outer * .12, center + outer * .92, center + outer * .43);
  blackShape.bezierCurveTo(center + outer * .78, center + outer * 1.02, center + outer * .18, center + outer * 1.04, center - outer * .04, center + outer * .99);
  blackShape.bezierCurveTo(center + outer * .27, center + outer * .75, center + outer * .31, center + outer * .43, center + outer * .03, center + outer * .25);
  blackShape.bezierCurveTo(center - outer * .26, center + outer * .06, center - outer * .79, center + outer * .10, center - outer * .86, center - outer * .34);
  blackShape.bezierCurveTo(center - outer * .96, center - outer * .82, center - outer * .48, center - outer * 1.03, center + 3, center - outer);
  blackShape.closePath();

  const whiteShape = new Path2D();
  whiteShape.moveTo(center + 3, center - outer);
  whiteShape.bezierCurveTo(center - outer * .91, center - outer * .99, center - outer * 1.04, center - outer * .12, center - outer * .92, center + outer * .43);
  whiteShape.bezierCurveTo(center - outer * .78, center + outer * 1.02, center - outer * .18, center + outer * 1.04, center + outer * .04, center + outer * .99);
  whiteShape.bezierCurveTo(center - outer * .27, center + outer * .75, center - outer * .31, center + outer * .43, center - outer * .03, center + outer * .25);
  whiteShape.bezierCurveTo(center + outer * .26, center + outer * .06, center + outer * .79, center + outer * .10, center + outer * .86, center - outer * .34);
  whiteShape.bezierCurveTo(center + outer * .96, center - outer * .82, center + outer * .48, center - outer * 1.03, center + 3, center - outer);
  whiteShape.closePath();

  const paintLobe = (ctx: CanvasRenderingContext2D, shape: Path2D, color: string, seed: number) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 7;
    ctx.fill(shape);
    ctx.shadowBlur = 0;
    ctx.clip(shape);
    // Pigment wash, broad brush sweeps and bristle striations baked once into the texture.
    for (let i = 0; i < 170; i++) {
      const y = 110 + i * 5.2;
      const offset = (seeded(seed + i) - .5) * 80;
      ctx.beginPath();
      ctx.moveTo(40, y + offset * .1);
      ctx.bezierCurveTo(270, y - offset, 720, y + offset * .4, 990, y + offset * .2);
      ctx.strokeStyle = i % 5 === 0 ? color : (color === "#080808" ? "rgba(8,8,8,.55)" : "rgba(245,242,235,.65)");
      ctx.lineWidth = 2 + seeded(seed * 3 + i) * (i % 7 === 0 ? 28 : 10);
      ctx.globalAlpha = .07 + seeded(seed + i * 9) * .17;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    for (let i = 0; i < 1250; i++) {
      const x = seeded(seed * 11 + i) * size;
      const y = seeded(seed * 19 + i) * size;
      const radius = .3 + seeded(seed + i * 7) * (i % 19 === 0 ? 4.5 : 1.3);
      ctx.globalAlpha = .035 + seeded(seed * 2 + i) * .2;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * (1.5 + seeded(i) * 1.2), radius, seeded(i + seed), 0, Math.PI * 2);
      ctx.fill();
    }
    // A rough outside edge, with dry bristle marks dragged out from the contour.
    ctx.globalAlpha = .45;
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.stroke(shape);
    ctx.restore();
  };
  paintLobe(black, blackShape, "#080808", 17);
  paintLobe(white, whiteShape, "#f2efe7", 83);

  const makeDot = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, seed: number) => {
    ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = .95;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = i / 80 * Math.PI * 2;
      const r = 51 + Math.sin(a * 7 + seed) * 1.4 + (seeded(i + seed) - .5) * 2.7;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  makeDot(black, center, center - outer * .5, "#f2efe7", 3);
  makeDot(white, center, center + outer * .5, "#080808", 9);

  const grainCanvas = makeCanvas();
  const g = grainCanvas.getContext("2d")!;
  const pixels = g.createImageData(size, size);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const n = Math.floor(seeded(i * .013) * 255);
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = n;
    pixels.data[i + 3] = 255;
  }
  g.putImageData(pixels, 0, 0);

  const texture = (canvas: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; return t; };
  return { black: texture(blackCanvas), white: texture(whiteCanvas), grain: texture(grainCanvas) };
}

const vertexShader = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const fragmentShader = `precision highp float; varying vec2 vUv; uniform sampler2D uBlack; uniform sampler2D uWhite; uniform sampler2D uGrain; uniform float uRevealBlack; uniform float uRevealWhite; uniform float uDark; uniform float uTime; uniform vec2 uResolution;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){ vec2 uv=vUv; vec2 p=uv-.5; float aspect=uResolution.x/uResolution.y; p.x*=aspect; vec2 sampleUv=vec2(p.x/aspect+.5,p.y+.5); vec4 b=texture2D(uBlack,sampleUv); vec4 w=texture2D(uWhite,sampleUv); float n=texture2D(uGrain, sampleUv*vec2(1.7,1.0)).r; float angle=atan(p.y,p.x); float sweep=fract((angle+3.14159265)/6.2831853); float radial=length(p); float distortion=(n-.5)*.11 + sin(angle*19.0+radial*37.0)*.009; float order=fract(sweep+distortion); float rb=1.0-smoothstep(uRevealBlack-.012,uRevealBlack+.012,order); float rw=1.0-smoothstep(uRevealWhite-.012,uRevealWhite+.012,fract(order+.49)); float ba=b.a*rb; float wa=w.a*rw; vec3 color=mix(vec3(.94,.92,.87),vec3(.025,.025,.023),uDark); vec3 ink=vec3(.018,.018,.017); vec3 chalk=vec3(.95,.93,.88); color=mix(color,ink,ba); color=mix(color,chalk,wa); float edge= max(ba,wa); float grain=(n-.5)*.055; color+=grain; float vignette=smoothstep(.78,.15,length(p)); color=mix(color,vec3(.02), (1.0-vignette)*.12); gl_FragColor=vec4(color, max(edge, .0)); }`;

export function HeroExperience() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const frontend = useRef<HTMLDivElement>(null);
  const backend = useRef<HTMLDivElement>(null);
  const finalCopy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rootEl = root.current, stageEl = stage.current, canvasEl = canvas.current;
    if (!rootEl || !stageEl || !canvasEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    let material: THREE.ShaderMaterial;
    let geometry: THREE.PlaneGeometry;
    let raf = 0;
    let disposed = false;
    let maps: InkMaps;
    let scene: THREE.Scene;
    let camera: THREE.OrthographicCamera;
    let mesh: THREE.Mesh;

    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch (error) {
      console.error("DUALITY WebGL initialization failed", error);
      stageEl.classList.add("webgl-fallback");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    maps = makeInkMaps();
    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 2;
    geometry = new THREE.PlaneGeometry(1, 1);
    const uniforms: PaintUniforms = {
      uBlack: { value: maps.black }, uWhite: { value: maps.white }, uGrain: { value: maps.grain },
      uRevealBlack: { value: 0 }, uRevealWhite: { value: 0 }, uDark: { value: 0 }, uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(stageEl.clientWidth, stageEl.clientHeight) },
    };
    material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false });
    mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(1, 1, 1);
    scene.add(mesh);

    const resize = () => {
      const width = stageEl.clientWidth, height = stageEl.clientHeight;
      renderer.setSize(width, height, false);
      uniforms.uResolution.value.set(width, height);
      const side = Math.min(width, height) * (width < 700 ? .91 : .88);
      mesh.scale.set(side / height, side / height, 1);
    };
    resize();
    const render = (time = 0) => { if (disposed) return; uniforms.uTime.value = time * .001; renderer.render(scene, camera); raf = requestAnimationFrame(render); };
    raf = requestAnimationFrame(render);
    const observer = new ResizeObserver(resize); observer.observe(stageEl);

    const lenis = reduced ? null : new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.25, lerp: 0.085 });
    const lenisTick = (time: number) => lenis?.raf(time * 1000);
    if (lenis) gsap.ticker.add(lenisTick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      gsap.set([frontend.current, backend.current, finalCopy.current], { autoAlpha: 0, y: 22 });
      gsap.set(title.current, { autoAlpha: 1, y: 0 });
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: rootEl, start: "top top", end: "bottom bottom", scrub: 1.1, pin: stageEl, anticipatePin: 1, invalidateOnRefresh: true },
      });
      timeline
        .to(uniforms.uRevealBlack, { value: .51, duration: .48 }, 0.02)
        .to(frontend.current, { autoAlpha: 1, y: 0, duration: .07 }, .25)
        .to(frontend.current, { autoAlpha: 0, y: -16, duration: .06 }, .43)
        .to(stageEl, { backgroundColor: "#080808", color: "#f0eee8", duration: .25 }, .43)
        .to(uniforms.uDark, { value: 1, duration: .3 }, .43)
        .to(uniforms.uRevealWhite, { value: .51, duration: .47 }, .44)
        .to(backend.current, { autoAlpha: 1, y: 0, duration: .08 }, .64)
        .to(backend.current, { autoAlpha: 0, y: -16, duration: .06 }, .81)
        .to(title.current, { autoAlpha: 0, y: -24, duration: .07 }, .83)
        .to(finalCopy.current, { autoAlpha: 1, y: 0, duration: .12 }, .88);
    }, rootEl);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh, { once: true });
    const visibility = () => { if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(render); };
    document.addEventListener("visibilitychange", visibility);

    return () => {
      disposed = true; cancelAnimationFrame(raf); observer.disconnect(); context.revert();
      if (lenis) { gsap.ticker.remove(lenisTick); lenis.destroy(); }
      document.removeEventListener("visibilitychange", visibility);
      maps.black.dispose(); maps.white.dispose(); maps.grain.dispose(); material.dispose(); geometry.dispose(); renderer.dispose();
    };
  }, []);

  return (
    <section className="hero-scroll" id="top" ref={root} aria-label="DUALITY introduction">
      <div className="hero-stage" ref={stage}>
        <canvas ref={canvas} className="hero-webgl" aria-hidden="true" />
        <header className="site-nav"><a className="wordmark" href="#top">DUALITY<span>®</span></a><span className="nav-owner">William Ferrant / Independent developer</span><nav><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact ↗</a></nav></header>
        <div className="hero-title" ref={title}><p className="eyebrow">INDEPENDENT FULLSTACK DEVELOPER</p><h1>DUALITY</h1><p className="tagline">Two sides. One vision.</p></div>
        <div className="hero-caption caption-light" ref={frontend}><span>01 / FRONTEND</span><strong>The visible side.</strong><p>Where ideas become experiences.</p></div>
        <div className="hero-caption caption-dark" ref={backend}><span>02 / BACKEND</span><strong>The invisible side.</strong><p>Where logic becomes reality.</p></div>
        <div className="hero-final" ref={finalCopy}><p>Two sides.<br/><em>One vision.</em></p><span>William Ferrant / Fullstack Developer</span></div>
        <div className="scroll-indicator"><span>SCROLL TO EXPLORE</span><i /></div>
        <div className="hero-progress"><span /></div>
      </div>
    </section>
  );
}
