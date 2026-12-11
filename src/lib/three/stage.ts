import * as THREE from 'three';
import { gsap } from '../motion/core';

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** Element whose size the canvas should match. Defaults to the canvas parent. */
  container?: HTMLElement;
  maxDpr?: number;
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
 * - DPR clamped (default 1.75) so 4K laptops do not melt
 * - renders on the GSAP ticker (one RAF for the whole site)
 * - pauses when the canvas is offscreen or the tab is hidden
 * - ResizeObserver instead of window resize
 */
export function createStage(opts: StageOptions): Stage {
  const { canvas, maxDpr = 1.75, alpha = true, antialias = true } = opts;
  const container = opts.container ?? canvas.parentElement!;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha,
    antialias,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));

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

  const tick = (time: number, deltaMs: number) => {
    if (!visible || document.hidden) return;
    frameFns.forEach((fn) => fn(time, deltaMs / 1000));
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
