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
const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function createInkTextures(): TextureSet {
  const size = 1400;
  const center = size / 2;
  const radius = 545;
  const makeCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    return canvas;
  };
  const blackCanvas = makeCanvas();
  const whiteCanvas = makeCanvas();

  const blackContext = blackCanvas.getContext("2d", { alpha: true });
  const whiteContext = whiteCanvas.getContext("2d", { alpha: true });
  if (!blackContext || !whiteContext) throw new Error("Unable to create ink textures");

  // A deliberately uneven S-curve, painted into a raster texture instead of a vector logo.
  const blackShape = new Path2D();
  blackShape.moveTo(center + 4, center - radius);
  blackShape.bezierCurveTo(
    center + radius * 0.58, center - radius * 1.035,
    center + radius * 1.035, center - radius * 0.57,
    center + radius * 0.99, center + radius * 0.015,
  );
  blackShape.bezierCurveTo(
    center + radius * 0.96, center + radius * 0.57,
    center + radius * 0.57, center + radius * 0.95,
    center + radius * 0.015, center + radius,
  );
  blackShape.bezierCurveTo(
    center - radius * 0.39, center + radius * 0.965,
    center - radius * 0.46, center + radius * 0.55,
    center - radius * 0.19, center + radius * 0.315,
  );
  blackShape.bezierCurveTo(
    center + radius * 0.105, center + radius * 0.055,
    center + radius * 0.49, center + radius * 0.105,
    center + radius * 0.425, center - radius * 0.235,
  );
  blackShape.bezierCurveTo(
    center + radius * 0.36, center - radius * 0.56,
    center + radius * 0.12, center - radius * 0.82,
    center + 4, center - radius,
  );
  blackShape.closePath();

  const whiteShape = new Path2D();
  whiteShape.arc(center, center, radius, 0, Math.PI * 2);
  // Even-odd fill leaves the black lobe as a transparent negative space.
  whiteShape.addPath(blackShape);

  function pigment(
    context: CanvasRenderingContext2D,
    color: string,
    seed: number,
    whiteLobe: boolean,
  ) {
    context.save();
    context.fillStyle = color;
    context.globalAlpha = 0.985;
    if (whiteLobe) {
      context.fill(whiteShape, "evenodd");
    } else {
      context.fill(blackShape);
    }

    context.save();
    context.clip(whiteLobe ? whiteShape : blackShape, "evenodd");

    // Broad broken washes follow curved paths rather than creating parallel scan lines.
    for (let index = 0; index < 94; index++) {
      const angle = random(seed + index * 2.7) * Math.PI * 2;
      const orbit = radius * (0.25 + random(seed + index * 4.1) * 0.62);
      const x = center + Math.cos(angle) * orbit;
      const y = center + Math.sin(angle) * orbit;
      const sweep = (random(seed + index * 6.3) - 0.5) * 1.1;
      const length = 70 + random(seed + index * 8.2) * 360;
      context.beginPath();
      context.moveTo(x - Math.cos(angle + sweep) * length * 0.5, y - Math.sin(angle + sweep) * length * 0.5);
      context.quadraticCurveTo(
        x + Math.cos(angle + Math.PI / 2) * (random(index + seed) - 0.5) * 42,
        y + Math.sin(angle + Math.PI / 2) * (random(index + seed * 2) - 0.5) * 42,
        x + Math.cos(angle + sweep) * length * 0.5,
        y + Math.sin(angle + sweep) * length * 0.5,
      );
      context.strokeStyle = color;
      context.lineCap = "round";
      context.lineWidth = 2 + random(seed + index * 3.3) * (index % 8 === 0 ? 34 : 13);
      context.globalAlpha = 0.035 + random(seed + index * 11) * 0.095;
      context.stroke();
    }

    // Bristle fibres: varied lengths, pressure and direction, baked once into the texture.
    for (let index = 0; index < 3100; index++) {
      const angle = random(seed * 2 + index * 1.7) * Math.PI * 2;
      const r = radius * Math.sqrt(random(seed * 3 + index * 2.1));
      const x = center + Math.cos(angle) * r;
      const y = center + Math.sin(angle) * r;
      const length = 5 + random(seed + index * 5.3) * (index % 17 === 0 ? 74 : 29);
      const tangent = angle + Math.PI / 2 + (random(index + seed) - 0.5) * 0.55;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(
        x + Math.cos(tangent) * length * 0.46,
        y + Math.sin(tangent) * length * 0.46,
        x + Math.cos(tangent) * length,
        y + Math.sin(tangent) * length,
      );
      context.strokeStyle = color;
      context.lineWidth = 0.5 + random(seed + index * 9.2) * (index % 13 === 0 ? 5 : 2);
      context.globalAlpha = 0.025 + random(seed * 4 + index * 3.1) * 0.13;
      context.stroke();
    }

    // Pigment pools and paper breaks soften the silhouette.
    for (let index = 0; index < 1800; index++) {
      const angle = random(seed * 5 + index) * Math.PI * 2;
      const distance = radius * (0.84 + random(seed + index * 2) * 0.18);
      const x = center + Math.cos(angle) * distance;
      const y = center + Math.sin(angle) * distance;
      const size = 0.5 + random(seed + index * 4) * (index % 25 === 0 ? 8 : 2.3);
      context.beginPath();
      context.ellipse(x, y, size * 1.7, size, angle, 0, Math.PI * 2);
      context.fillStyle = color;
      context.globalAlpha = 0.08 + random(seed + index * 7) * 0.28;
      context.fill();
    }

    context.restore();

    // A soft loaded edge with broken, dry-brush fragments.
    context.save();
    context.strokeStyle = color;
    context.lineCap = "round";
    context.globalAlpha = 0.20;
    context.lineWidth = 13;
    if (whiteLobe) context.stroke(whiteShape);
    else context.stroke(blackShape);
    context.globalAlpha = 0.38;
    context.lineWidth = 2.2;
    if (whiteLobe) context.stroke(whiteShape);
    else context.stroke(blackShape);
    context.restore();
    context.restore();
  }

  pigment(blackContext, "#080808", 17, false);
  pigment(whiteContext, "#f2efe8", 83, true);

  const drawDot = (
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    seed: number,
  ) => {
    context.save();
    context.fillStyle = color;
    context.globalAlpha = 0.98;
    context.beginPath();
    for (let index = 0; index <= 100; index++) {
      const angle = (index / 100) * Math.PI * 2;
      const r = 65 + Math.sin(angle * 7 + seed) * 2 + (random(index + seed) - 0.5) * 3;
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (index === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fill();
    context.restore();
  };

  drawDot(blackContext, center, center + radius * 0.5, "#f2efe8", 3);
  drawDot(whiteContext, center, center - radius * 0.5, "#080808", 9);

  // Loose ink drops extend the mark beyond its circular footprint.
  const addSplashes = (context: CanvasRenderingContext2D, color: string, seed: number) => {
    context.save();
    context.fillStyle = color;
    for (let index = 0; index < 155; index++) {
      const angle = random(seed + index * 2) * Math.PI * 2;
      const distance = radius * (1.01 + random(seed + index * 5) * 0.22);
      const x = center + Math.cos(angle) * distance;
      const y = center + Math.sin(angle) * distance;
      const size = 0.7 + random(seed + index * 7) * (index % 12 === 0 ? 7 : 2.2);
      context.globalAlpha = 0.1 + random(seed + index * 3) * 0.48;
      context.beginPath();
      context.ellipse(x, y, size * 1.4, size, angle, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  };
  addSplashes(blackContext, "#080808", 221);
  addSplashes(whiteContext, "#f2efe8", 322);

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
  "uniform vec2 uResolution;",
  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "float noise(vec2 p){",
  "  vec2 i = floor(p); vec2 f = fract(p);",
  "  f = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y);",
  "}",
  "float revealMask(float progress, float order, float roughness){",
  "  float edge = 0.006 + roughness * 0.009;",
  "  return 1.0 - smoothstep(progress - edge, progress + edge, order);",
  "}",
  "void main(){",
  "  vec2 p = (vUv - 0.5) * 2.0;",
  "  float field = noise(vUv * vec2(8.0, 5.0)) - 0.5;",
  "  float grain = texture2D(uGrain, vUv * 5.0).r - 0.5;",
  "  float angle = atan(p.y, p.x);",
  "  float order = fract((1.5707963 - angle) / 6.2831853 + field * 0.075 + grain * 0.014);",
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
      uResolution: { value: new THREE.Vector2(stage.clientWidth, stage.clientHeight) },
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
      uniforms.uResolution.value.set(width, height);
      const diameter = Math.min(height * 0.78, width * (width < 700 ? 0.88 : 0.56));
      const textureScale = 1400 / (545 * 2);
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
          duration: 1.12,
          smoothWheel: true,
          wheelMultiplier: 0.9,
          touchMultiplier: 1.2,
          lerp: 0.085,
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
          scrub: 1.15,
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
