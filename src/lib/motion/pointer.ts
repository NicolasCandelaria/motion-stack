import { gsap, ease, isTouch, prefersReducedMotion } from './core';

/** Custom cursor that grows over anything with [data-cursor]. */
export function initCursor() {
  if (isTouch() || prefersReducedMotion()) return;
  const dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  document.documentElement.classList.add('has-cursor');

  gsap.set(dot, { xPercent: -50, yPercent: -50 });
  const x = gsap.quickTo(dot, 'x', { duration: 0.45, ease: 'power3' });
  const y = gsap.quickTo(dot, 'y', { duration: 0.45, ease: 'power3' });

  window.addEventListener('pointermove', (e) => {
    x(e.clientX);
    y(e.clientY);
  });

  document.addEventListener('pointerover', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
    dot.dataset.state = target?.dataset.cursor ?? '';
  });
}

/** Elements with [data-magnetic] lean toward the pointer and spring back. */
export function initMagnetic(root: ParentNode = document) {
  if (isTouch() || prefersReducedMotion()) return;
  root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.35;
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: ease.snap });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: ease.snap });

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * strength);
      y((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: ease.spring });
    });
  });
}

/** Shared normalised pointer (-1..1), smoothed. Read it from WebGL scenes. */
export const pointer = { x: 0, y: 0 };
let pointerBound = false;
export function trackPointer() {
  if (pointerBound) return pointer;
  pointerBound = true;
  const px = gsap.quickTo(pointer, 'x', { duration: 1.2, ease: 'power3' });
  const py = gsap.quickTo(pointer, 'y', { duration: 1.2, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    px((e.clientX / window.innerWidth) * 2 - 1);
    py(-((e.clientY / window.innerHeight) * 2 - 1));
  });
  return pointer;
}
