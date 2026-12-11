import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Motion vocabulary. Use these instead of inventing new eases per component.
export const ease = {
  reveal: 'expo.out', // things entering the screen
  move: 'power2.inOut', // things travelling across the screen
  snap: 'power4.out', // UI feedback (hover, press)
  spring: 'elastic.out(1, 0.4)', // releasing something magnetic
} as const;

export const duration = {
  fast: 0.35,
  base: 0.8,
  slow: 1.2,
} as const;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isTouch = () => window.matchMedia('(hover: none)').matches;

let lenis: Lenis | null = null;

/**
 * Smooth scroll driven by the GSAP ticker so Lenis, ScrollTrigger and every
 * WebGL render share one requestAnimationFrame loop.
 */
export function initSmoothScroll(): Lenis | null {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

export { gsap, ScrollTrigger, SplitText };
