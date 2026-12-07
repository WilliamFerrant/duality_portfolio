"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

type SandTextures = {
  blackMask: THREE.CanvasTexture;
  whiteMask: THREE.CanvasTexture;
  dots: THREE.CanvasTexture;
  grain: THREE.CanvasTexture;
};

const TEXTURE_SIZE = 1200;
const SYMBOL_RADIUS = 530;
const TAU = Math.PI * 2;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function yinYangPath(cx: number, cy: number, radius: number, black: boolean) {
  const path = new Path2D();
  const innerRadius = radius / 2;

  path.moveTo(cx, cy - radius);
  path.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2, black);
  path.arc(cx, cy + innerRadius, innerRadius, Math.PI / 2, -Math.PI / 2, true);
  path.arc(cx, cy - innerRadius, innerRadius, Math.PI / 2, -Math.PI / 2, false);
  path.closePath();

  return path;
}

function makeCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return canvas;
}

function makeTexture(canvas: HTMLCanvasElement, isMask = false) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = isMask ? THREE.NoColorSpace : THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  return texture;
}

function createSandTextures(): SandTextures {
  const center = TEXTURE_SIZE / 2;
  const radius = SYMBOL_RADIUS;

  const blackCanvas = makeCanvas(TEXTURE_SIZE);
  const whiteCanvas = makeCanvas(TEXTURE_SIZE);
  const dotsCanvas = makeCanvas(TEXTURE_SIZE);
  const blackContext = blackCanvas.getContext("2d");
  const whiteContext = whiteCanvas.getContext("2d");
  const dotsContext = dotsCanvas.getContext("2d");

  if (!blackContext || !whiteContext || !dotsContext) {
    throw new Error("Unable to create zen garden masks");
  }

  // The exact classic S-curve silhouette is retained. The sand material is
  // generated separately in the fragment shader, not painted into these masks.
  blackContext.fillStyle = "#fff";
  blackContext.fill(yinYangPath(center, center, radius, true));

  whiteContext.fillStyle = "#fff";
  whiteContext.fill(yinYangPath(center, center, radius, false));

  // Yin-Yang dots are separate masks so each gets the correct sand material.
  dotsContext.fillStyle = "#ff0000";
  dotsContext.beginPath();
  dotsContext.arc(center, center - radius / 2, radius / 8, 0, TAU);
  dotsContext.fill();

  dotsContext.fillStyle = "#00ff00";
  dotsContext.beginPath();
  dotsContext.arc(center, center + radius / 2, radius / 8, 0, TAU);
  dotsContext.fill();

  // Grayscale grain is sampled as a procedural sand seed, not as a visible overlay.
  const grainCanvas = makeCanvas(512);
  const grainContext = grainCanvas.getContext("2d");
  if (!grainContext) throw new Error("Unable to create sand grain texture");

  const pixels = grainContext.createImageData(512, 512);
  for (let index = 0; index < pixels.data.length; index += 4) {
    const value = Math.floor(random(index * 0.013 + 19) * 255);
    pixels.data[index] = value;
    pixels.data[index + 1] = value;
    pixels.data[index + 2] = value;
    pixels.data[index + 3] = 255;
  }
  grainContext.putImageData(pixels, 0, 0);

  return {
    blackMask: makeTexture(blackCanvas, true),
    whiteMask: makeTexture(whiteCanvas, true),
    dots: makeTexture(dotsCanvas, true),
    grain: makeTexture(grainCanvas),
  };
}

const vertexShader = [
  "varying vec2 vUv;",
  "void main(){",
  "  vUv = uv;",
  "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
  "}",
].join("\n");

const backdropFragmentShader = [
  "precision highp float;",
  "varying vec2 vUv;",
  "uniform sampler2D uGrain;",
  "uniform float uDark;",
  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "float noise(vec2 p){",
  "  vec2 i = floor(p); vec2 f = fract(p);",
  "  f = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y);",
  "}",
  "float fbm(vec2 p){",
  "  float v = 0.0; float a = 0.5;",
  "  for(int i=0;i<4;i++){ v += noise(p) * a; p *= 2.03; a *= 0.5; }",
  "  return v;",
  "}",
  "void main(){",
  "  vec2 uv = vUv;",
  "  float broad = fbm(uv * vec2(3.2, 5.5));",
  "  float fine = noise(uv * vec2(17.0, 23.0));",
  "  float edgeField = uv.x + (broad - 0.5) * 0.42 + (fine - 0.5) * 0.08 + sin(uv.y * 8.0) * 0.018;",
  "  float boundary = 1.34 - uDark * 1.76;",
  "  float darken = smoothstep(boundary - 0.035, boundary + 0.035, edgeField);",
  "  float rakeWarp = fbm(uv * vec2(4.0, 8.0)) * 0.025;",
  "  float rakeField = uv.y * 0.88 + uv.x * 0.12 + sin(uv.x * 4.2) * 0.018 + rakeWarp;",
  "  float rake = sin(rakeField * 188.0);",
  "  float grain = texture2D(uGrain, uv * 4.0).r - 0.5;",
  "  vec3 daySand = vec3(0.56, 0.54, 0.50);",
  "  vec3 nightSand = vec3(0.073, 0.079, 0.072);",
  "  vec3 base = mix(daySand, nightSand, darken);",
  "  float rakeStrength = mix(0.018, 0.008, darken);",
  "  base += rake * rakeStrength;",
  "  base += grain * mix(0.012, 0.006, darken);",
  "  float vignette = smoothstep(1.0, 0.18, length((uv - 0.5) * vec2(1.1, 1.0)));",
  "  base *= 0.92 + vignette * 0.08;",
  "  gl_FragColor = vec4(base, 1.0);",
  "}",
].join("\n");

const symbolFragmentShader = [
  "precision highp float;",
  "varying vec2 vUv;",
  "uniform sampler2D uBlackMask;",
  "uniform sampler2D uWhiteMask;",
  "uniform sampler2D uDots;",
  "uniform sampler2D uGrain;",
  "uniform float uRevealBlack;",
  "uniform float uRevealWhite;",
  "uniform float uRevealDots;",
  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "float noise(vec2 p){",
  "  vec2 i = floor(p); vec2 f = fract(p);",
  "  f = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y);",
  "}",
  "float fbm(vec2 p){",
  "  float v = 0.0; float a = 0.5;",
  "  for(int i=0;i<4;i++){ v += noise(p) * a; p *= 2.01; a *= 0.5; }",
  "  return v;",
  "}",
  "float reveal(float progress, float order, float edge){",
  "  return 1.0 - smoothstep(progress - edge, progress + edge, order);",
  "}",
  "void main(){",
  "  vec2 uv = vUv;",
  "  float lowNoise = fbm(uv * vec2(7.0, 9.0));",
  "  vec2 drift = vec2(noise(uv * 13.0), noise(uv * 13.0 + 17.0)) - 0.5;",
  "  vec2 maskUv = uv + drift * 0.0024 + vec2(lowNoise - 0.5) * 0.0012;",
  "  float blackRaw = texture2D(uBlackMask, maskUv).a;",
  "  float whiteRaw = texture2D(uWhiteMask, maskUv).a;",
  "  float edgeNoise = noise(uv * vec2(180.0, 160.0));",
  "  float blackMask = smoothstep(0.28, 0.72, blackRaw + (edgeNoise - 0.5) * 0.07);",
  "  float whiteMask = smoothstep(0.28, 0.72, whiteRaw + (edgeNoise - 0.5) * 0.07);",
  "  vec2 centered = (uv - 0.5) * 2.0;",
  "  float angle = atan(centered.y, centered.x);",
  "  float order = fract((1.5707963 - angle) / 6.2831853 + (lowNoise - 0.5) * 0.045);",
  "  float blackReveal = reveal(uRevealBlack, order, 0.014 + edgeNoise * 0.012);",
  "  float whiteReveal = reveal(uRevealWhite, order, 0.014 + edgeNoise * 0.012);",
  "  blackMask *= blackReveal;",
  "  whiteMask *= whiteReveal;",
  "  float region = max(blackMask, whiteMask);",
  "  vec2 blackFocus = uv - vec2(0.5, 0.75);",
  "  vec2 whiteFocus = uv - vec2(0.5, 0.25);",
  "  float blackAngle = atan(blackFocus.y, blackFocus.x);",
  "  float whiteAngle = atan(whiteFocus.y, whiteFocus.x);",
  "  float blackDistance = length(blackFocus);",
  "  float whiteDistance = length(whiteFocus);",
  "  float flowWarp = (fbm(uv * 8.0) - 0.5) * 1.8 + (noise(uv * 23.0) - 0.5) * 0.24;",
  "  float blackFlow = blackDistance * 25.0 + sin(blackAngle * 2.0) * 0.52 + flowWarp;",
  "  float whiteFlow = whiteDistance * 25.0 - sin(whiteAngle * 2.0) * 0.52 + flowWarp;",
  "  float blackRake = sin(blackFlow * 6.2831853 * 1.22);",
  "  float whiteRake = sin(whiteFlow * 6.2831853 * 1.22);",
  "  float microNoise = texture2D(uGrain, uv * vec2(3.3, 3.3)).r - 0.5;",
  "  float fineNoise = noise(uv * vec2(330.0, 290.0)) - 0.5;",
  "  float darkRelief = 0.925 + blackRake * 0.047 + sin(blackFlow * 6.2831853 * 2.1 + 1.2) * 0.012;",
  "  float lightRelief = 0.925 + whiteRake * 0.043 + sin(whiteFlow * 6.2831853 * 2.05 + 1.5) * 0.011;",
  "  vec3 darkSand = vec3(0.135, 0.145, 0.130) * darkRelief;",
  "  vec3 lightSand = vec3(0.665, 0.645, 0.600) * lightRelief;",
  "  darkSand += vec3(microNoise * 0.015 + fineNoise * 0.012);",
  "  lightSand += vec3(microNoise * 0.022 + fineNoise * 0.018);",
  "  darkSand += vec3(0.012, 0.011, 0.008) * (lowNoise - 0.5);",
  "  lightSand += vec3(0.018, 0.016, 0.012) * (lowNoise - 0.5);",
  "  float combined = max(blackMask, whiteMask);",
  "  vec3 color = (darkSand * blackMask + lightSand * whiteMask) / max(blackMask + whiteMask, 0.0001);",
  "  vec4 dots = texture2D(uDots, uv);",
  "  float blackDot = dots.r * uRevealDots;",
  "  float whiteDot = dots.g * uRevealDots;",
  "  color = mix(color, darkSand, blackDot);",
  "  color = mix(color, lightSand, whiteDot);",
  "  float alpha = max(combined, max(blackDot, whiteDot));",
  "  gl_FragColor = vec4(color, alpha);",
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
    let textures: SandTextures;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        premultipliedAlpha: false,
      });
      textures = createSandTextures();
    } catch (error) {
      console.error("DUALITY WebGL initialization failed", error);
      stage.classList.add("webgl-fallback");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const aspect = Math.max(1, stage.clientWidth / Math.max(1, stage.clientHeight));
    const camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10);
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
    const backdrop = new THREE.Mesh(backdropGeometry, backdropMaterial);
    backdrop.scale.x = aspect;
    backdrop.position.z = -0.1;
    scene.add(backdrop);

    const symbolGeometry = new THREE.PlaneGeometry(1, 1);
    const symbolUniforms = {
      uBlackMask: { value: textures.blackMask },
      uWhiteMask: { value: textures.whiteMask },
      uDots: { value: textures.dots },
      uGrain: { value: textures.grain },
      uRevealBlack: { value: 0 },
      uRevealWhite: { value: 0 },
      uRevealDots: { value: 0 },
    };
    const symbolMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: symbolFragmentShader,
      uniforms: symbolUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const symbol = new THREE.Mesh(symbolGeometry, symbolMaterial);
    symbol.position.z = 0.1;
    scene.add(symbol);

    const resize = () => {
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      const viewportAspect = width / height;

      camera.left = -viewportAspect;
      camera.right = viewportAspect;
      camera.top = 1;
      camera.bottom = -1;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height, false);
      backdrop.scale.set(viewportAspect, 1, 1);

      const circleDiameter = Math.min(
        height * 0.76,
        width * (width < 700 ? 0.86 : 0.55),
      );
      const texturePadding = TEXTURE_SIZE / (SYMBOL_RADIUS * 2);
      const worldSize = (circleDiameter / height) * 2 * texturePadding;
      symbol.scale.set(worldSize, worldSize, 1);
      renderer.render(scene, camera);
    };

    const render = () => renderer.render(scene, camera);
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();

    const lenis = reducedMotion
      ? undefined
      : new Lenis({
          smoothWheel: true,
          wheelMultiplier: 0.9,
          touchMultiplier: 1.2,
          lerp: 0.1,
          anchors: true,
        });

    const onLenisScroll = () => {
      ScrollTrigger.update();
      render();
    };
    lenis?.on("scroll", onLenisScroll);

    const tick = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      if (reducedMotion) {
        symbolUniforms.uRevealBlack.value = 1;
        symbolUniforms.uRevealWhite.value = 1;
        symbolUniforms.uRevealDots.value = 1;
        backdropUniforms.uDark.value = 1;
        stage.style.color = "#c9c3b7";
        gsap.set([introRef.current, frontendRef.current, backendRef.current, scrollRef.current], {
          autoAlpha: 0,
        });
        gsap.set(endingRef.current, { autoAlpha: 1, y: 0 });
        render();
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
        .to(symbolUniforms.uRevealBlack, { value: 1, duration: 0.45 }, 0.03)
        .to(scrollRef.current, { autoAlpha: 0, duration: 0.06 }, 0.06)
        .to(introRef.current, { autoAlpha: 0, y: -18, duration: 0.08 }, 0.37)
        .to(frontendRef.current, { autoAlpha: 1, y: 0, duration: 0.07 }, 0.28)
        .to(frontendRef.current, { autoAlpha: 0, y: -14, duration: 0.06 }, 0.43)
        .to(stage, { color: "#c9c3b7", duration: 0.22 }, 0.44)
        .to(backdropUniforms.uDark, { value: 1, duration: 0.31 }, 0.44)
        .to(symbolUniforms.uRevealWhite, { value: 1, duration: 0.48 }, 0.48)
        .to(backendRef.current, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.67)
        .to(backendRef.current, { autoAlpha: 0, y: -14, duration: 0.06 }, 0.83)
        .to(symbolUniforms.uRevealDots, { value: 1, duration: 0.08 }, 0.84)
        .to(endingRef.current, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.89)
        .to(progressRef.current, { scaleX: 1, duration: 1 }, 0);
    }, root);

    render();
    const refresh = () => {
      ScrollTrigger.refresh();
      render();
    };
    window.addEventListener("load", refresh, { once: true });

    return () => {
      observer.disconnect();
      context.revert();
      window.removeEventListener("load", refresh);
      lenis?.off("scroll", onLenisScroll);
      lenis?.destroy();
      gsap.ticker.remove(tick);
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === root) trigger.kill();
      });
      textures.blackMask.dispose();
      textures.whiteMask.dispose();
      textures.dots.dispose();
      textures.grain.dispose();
      symbolMaterial.dispose();
      symbolGeometry.dispose();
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
          <a className="wordmark" href="#top" aria-label="DUALITY home">
            DUALITY<span>®</span>
          </a>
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
        <div className="hero-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </div>
    </section>
  );
}
