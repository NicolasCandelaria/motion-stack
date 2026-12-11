import * as THREE from 'three';
import { gsap } from '../motion/core';

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** Element whose size the canvas should match. Defaults to the canvas parent. */
  container?: HTMLElement;
  /** Highest pixel ratio. Below 1 renders under native resolution and upscales. */
  maxDpr?: number;
  /** Floor for adaptive quality. */
  minDpr?: number;
  /** Frame rate cap. Slow-moving scenes look identical at 30. */
  fps?: number;
  alpha?: boolean;
  antialias?: boolean;
}

export interface Stage {
  renderer: THREE.WebGLRenderer;
  size: { width: number; height: number };
  onResize: (fn: (w: number, h: number) => void) => void;
  onFrame: (fn: (time: number, delta: number) => void) => void;
  renderOnce: () => void;
  dispose: () => void;
}

/**
 * Shared WebGL boilerplate:
 * - pixel ratio clamped, then adapted to the device: drops when frames run
 *   slow, climbs back when there is headroom
 * - optional fps cap
 * - renders on the GSAP ticker (one RAF for the whole site)
 * - pauses when the canvas is offscreen or the tab is hidden
 * - ResizeObserver instead of window resize
 */
export function createStage(opts: StageOptions): Stage {
  const { canvas, maxDpr = 1.5, minDpr = 1, fps = 60, alpha = true, antialias = true } = opts;
  const container = opts.container ?? canvas.parentElement!;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha,
    antialias,
    powerPreference: 'high-performance',
  });

  const ceiling = Math.min(window.devicePixelRatio, maxDpr);
  const floor = Math.min(minDpr, ceiling);
  let dpr = ceiling;
  renderer.setPixelRatio(dpr);

  const size = { width: 1, height: 1 };
  const resizeFns: ((w: number, h: number) => void)[] = [];
  const frameFns: ((t: number, d: number) => void)[] = [];

  const resize = () => {
    size.width = Math.max(1, container.clientWidth);
    size.height = Math.max(1, container.clientHeight);
    renderer.setSize(size.width, size.height, false);
    resizeFns.forEach((fn) => fn(size.width, size.height));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let visible = true;
  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
    rootMargin: '10%',
  });
  io.observe(canvas);

  // Adaptive quality: watch the real frame interval while this stage is live.
  const budget = 1000 / Math.min(fps, 60);
  let avg = budget;
  let slowFor = 0;
  let fastFor = 0;
  const adapt = (deltaMs: number) => {
    avg += (deltaMs - avg) * 0.1;
    if (avg > budget * 1.35) {
      slowFor += deltaMs;
      fastFor = 0;
    } else if (avg < budget * 1.1) {
      fastFor += deltaMs;
      slowFor = 0;
    }
    if (slowFor > 800 && dpr > floor) {
      dpr = Math.max(floor, +(dpr - 0.25).toFixed(2));
      renderer.setPixelRatio(dpr);
      resize();
      slowFor = 0;
    } else if (fastFor > 4000 && dpr < ceiling) {
      dpr = Math.min(ceiling, +(dpr + 0.25).toFixed(2));
      renderer.setPixelRatio(dpr);
      resize();
      fastFor = 0;
    }
  };

  const minInterval = 1000 / fps - 2; // small slack so 60Hz screens hit 30 cleanly
  let last = 0;
  const tick = (time: number, deltaMs: number) => {
    if (!visible || document.hidden) return;
    const now = time * 1000;
    if (now - last < minInterval) return;
    const interval = last ? now - last : deltaMs;
    last = now;
    adapt(interval);
    frameFns.forEach((fn) => fn(time, interval / 1000));
  };
  gsap.ticker.add(tick);

  resize();

  return {
    renderer,
    size,
    onResize: (fn) => {
      resizeFns.push(fn);
      fn(size.width, size.height);
    },
    onFrame: (fn) => frameFns.push(fn),
    renderOnce: () => frameFns.forEach((fn) => fn(0, 0)),
    dispose: () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
    },
  };
}
