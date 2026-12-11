import { defineConfig } from 'astro/config';

// Static output, served from GitHub Pages at /motion-stack.
// For a custom domain or Vercel, set `site` to the domain and remove `base`.
export default defineConfig({
  site: 'https://nicolascandelaria.github.io',
  base: '/motion-stack',
  devToolbar: { enabled: false },
});
