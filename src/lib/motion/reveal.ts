import { gsap, SplitText, ease, duration, prefersReducedMotion } from './core';

/**
 * Declarative scroll reveals. Add to any element:
 *   data-reveal="lines"  masked line-by-line rise
 *   data-reveal="chars"  masked character rise
 *   data-reveal="fade"   soft fade and lift
 * Content is fully visible without JS or with reduced motion.
 */
export function initReveals(root: ParentNode = document) {
  if (prefersReducedMotion()) return;

  root.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 110,
          duration: duration.slow,
          ease: ease.reveal,
          stagger: 0.08,
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        }),
    });
  });

  root.querySelectorAll<HTMLElement>('[data-reveal="chars"]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines,chars',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.chars, {
          yPercent: 120,
          rotate: 6,
          duration: duration.slow,
          ease: ease.reveal,
          stagger: 0.02,
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        }),
    });
  });

  root.querySelectorAll<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 32,
      duration: duration.base,
      ease: ease.reveal,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}
