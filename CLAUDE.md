# CLAUDE.md

Rules for any AI session working in this repo. Read this before writing code.

## What this is

A motion-first site: Astro (static) + GSAP + Three.js + Lenis. The point of the
stack is craft. If a change makes the site look like a generic template, it is
the wrong change.

## Hard rules

- **No Tailwind, no shadcn, no component kits.** Styles are scoped `<style>`
  blocks in each `.astro` file plus tokens in `src/styles/tokens.css`.
- **No React** unless a feature truly needs client state. Astro components and
  plain TypeScript modules first.
- **One animation loop.** Everything renders on `gsap.ticker`. Never call
  `requestAnimationFrame` directly. Lenis is already wired to it in
  `src/lib/motion/core.ts`.
- **Import GSAP from `src/lib/motion/core.ts`**, never from `gsap` directly, so
  plugins are registered once.
- **Every WebGL scene uses `createStage()`** from `src/lib/three/stage.ts`. It
  clamps DPR, pauses offscreen and handles resize. Do not hand-roll a renderer.
- **Reduced motion is required.** Every animation must check
  `prefersReducedMotion()` or live inside a `gsap.matchMedia()` block. Content
  must be readable with JS off.
- **Never tween the same property from two places.** Use nested Three.js groups
  (see `rig` vs `product` in `product-scene.ts`) or wrapper elements.

## Motion vocabulary

Use the presets in `core.ts`. Do not invent new eases per component.

| Purpose                     | Ease                  | Duration |
| --------------------------- | --------------------- | -------- |
| Things entering             | `ease.reveal` (expo.out) | 0.8 to 1.4s |
| Things travelling           | `ease.move` (power2.inOut) | scrubbed |
| Hover / press feedback      | `ease.snap` (power4.out) | 0.35s |
| Releasing something magnetic | `ease.spring`        | 1s |

- Stagger characters at 0.02 to 0.03s, lines at 0.08s.
- Scroll-linked motion uses `scrub: 1` (a little lag feels physical) unless it
  must track exactly.
- One idea per scroll beat. If two things move, one leads and one follows.

## Declarative helpers

- `data-reveal="lines" | "chars" | "fade"` on any element for scroll reveals.
- `data-magnetic="0.4"` for magnetic hover (value is strength).
- `data-cursor="grow" | "view"` changes the custom cursor.

## Adding a WebGL scene

1. Create `src/lib/three/<name>-scene.ts`, start with `createStage()`.
2. Shaders go in `src/shaders/*.glsl|vert|frag`, imported with `?raw`.
   Prepend `noise.glsl` when you need simplex noise or fbm.
3. For `ShaderMaterial` colours use `hexToRgb()` from `src/lib/tokens.ts` (raw
   sRGB, no colour management). For built-in materials use `THREE.Color`.
4. Return the objects that scroll will drive. Keep choreography in the
   `.astro` component, not inside the scene file.

## Performance budget

- Fullscreen shaders: render under native resolution (maxDpr 0.75, minDpr
  0.4), no MSAA, `fps: 30`. Soft, slow fields look identical and cost a
  fraction.
- Keep fbm at 3 octaves and 5 or fewer fbm calls per pixel in fullscreen
  shaders.
- Object scenes: maxDpr 1.5, and render on demand (skip the frame when no
  transform, camera or size changed). See `product-scene.ts`.
- `createStage()` adapts pixel ratio to the device on its own. Set the
  ceiling and floor, not a fixed value.
- No `mix-blend-mode` on large elements over a canvas, and no CSS `filter:
  blur()` on anything inside a pinned section. Both force a repaint every
  frame.
- Lighthouse performance 90+ on desktop. Test on a mid-range laptop, not only
  an M-series Mac.

## Copy and writing

- No em dashes anywhere: copy, comments or commit messages.
- Avoid AI-sounding phrases ("dive into", "unleash", "game-changing",
  "elevate", "seamless").
- Use correlative pairs ("not only...but also", "whether...or") only when
  necessary.
- Prices in CAD.

## Before calling something done

1. `npm run check` passes with 0 errors.
2. `npm run build` passes.
3. Scroll the whole page in Chrome. Check pins do not overlap and nothing is
   clipped at 1440x900 and 390x844.
4. Turn on reduced motion (DevTools > Rendering) and check the page still reads.
5. No console errors.
