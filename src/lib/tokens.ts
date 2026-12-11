// Single source of truth for colours used in WebGL.
// Keep in sync with src/styles/tokens.css.
export const palette = {
  ink: '#0c0c0e',
  paper: '#ece6da',
  accent: '#ff4f1a',
  cool: '#1f2c74',
} as const;

/** Raw sRGB hex to a 0..1 triple. Use for ShaderMaterial uniforms (no colour management). */
export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
