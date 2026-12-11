# Motion Stack

A starter for motion-first sites. Astro for speed, GSAP for choreography,
Three.js for real-time 3D, Lenis for smooth scroll. No Tailwind, no component
kit, no template look.

## Stack

| Layer        | Tool                          | Why |
| ------------ | ----------------------------- | --- |
| Framework    | Astro (static)                | Ships zero JS by default. Only motion code loads. |
| Choreography | GSAP + ScrollTrigger + SplitText | Timelines, pinning, scrubbing, text splitting. All plugins are free. |
| 3D           | Three.js                      | Custom shaders and product scenes, no React wrapper. |
| Scroll       | Lenis                         | Smooth scroll on the same ticker as GSAP. |
| Type         | Instrument Serif + Bricolage Grotesque | Self-hosted via Fontsource. Not Inter. |
| Hosting      | Vercel                        | Push to GitHub, it deploys. |

## Run it

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve the build
npm run check     # type check
```

## What's in the demo

- **Hero**: fullscreen domain-warped GLSL flow field that bends toward the
  pointer and fades on scroll, with a masked character reveal.
- **Marquee**: endless loop whose speed, direction and skew react to scroll
  velocity.
- **Work gallery**: vertical scroll drives horizontal travel, with parallax
  inside each card (`containerAnimation`).
- **Product study**: a branded can built in code, pinned for three scroll
  beats. Swap in a GLTF of any product.
- **Outro**: character reveal and a magnetic button.
- **Everywhere**: custom cursor, hide-on-scroll nav, reduced-motion fallbacks,
  touch fallbacks (native swipe instead of pinning).

## Structure

```
src/
  components/      Sections. Markup, scoped styles, choreography.
  layouts/Base.astro   Fonts, global init (Lenis, reveals, cursor).
  lib/
    motion/core.ts     GSAP + plugins + Lenis + ease presets. Import from here.
    motion/reveal.ts   data-reveal helpers.
    motion/pointer.ts  Cursor, magnetic, shared smoothed pointer.
    three/stage.ts     Renderer boilerplate (DPR, resize, pause offscreen).
    three/*-scene.ts   One file per WebGL scene.
    tokens.ts          Palette for WebGL (mirror of tokens.css).
  shaders/         GLSL, imported with ?raw.
  styles/          tokens.css (colour, type scale), global.css.
```

## Common changes

**Use a real product model.** In `product-scene.ts`, replace `buildCan()` with
a GLTF load:

```ts
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
const gltf = await new GLTFLoader().loadAsync('/models/product.glb');
const product = gltf.scene;
```

Put the file in `public/models/`. Compress it with `npx gltf-transform optimize`.

**Change the palette.** Edit `src/styles/tokens.css` and `src/lib/tokens.ts`
together. The shader and the can label read from `tokens.ts`.

**Add a reveal.** Put `data-reveal="lines"` on any heading. No JS needed.

## Deploy

**GitHub Pages (current):** every push to `main` builds and deploys through
`.github/workflows/deploy.yml`. Live at
https://nicolascandelaria.github.io/motion-stack/. The `base` in
`astro.config.mjs` must match the repo name.

**Vercel or a custom domain:** set `site` to the domain, remove `base`, then
import the repo in Vercel and accept the defaults.

**Starting a new project:** this repo is meant to be used as a GitHub template
("Use this template"). Change `base` to the new repo name.

## Working with AI

`CLAUDE.md` holds the rules: motion vocabulary, performance budget, what not to
use and the copy rules. Point any AI session at it before asking for changes.
