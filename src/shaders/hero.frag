// Domain-warped flow field with contour lines and film grain.
// Requires noise.glsl to be prepended.
uniform float uTime;
uniform vec2 uMouse;      // -1..1, smoothed
uniform vec2 uResolution;
uniform float uScroll;    // 0..1 progress through the hero
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uAccent;
uniform vec3 uCool;

varying vec2 vUv;

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 m = uMouse * 0.5 * vec2(aspect, 1.0);

  float t = uTime * 0.05;

  // Pointer pulls the field toward it.
  float d = length(p - m);
  float pull = smoothstep(0.55, 0.0, d);

  // Two layers of domain warping.
  float q0 = fbm(vec3(p * 1.3, t));
  vec2 q = vec2(q0, q0 * 0.8 + snoise(vec3(p * 0.9 + 5.2, t)) * 0.4);
  vec2 r = vec2(
    fbm(vec3(p * 1.5 + 2.0 * q + vec2(1.7, 9.2), t * 1.4)),
    fbm(vec3(p * 1.5 + 2.0 * q + vec2(8.3, 2.8), t * 1.4))
  );
  r += pull * 0.4 * (p - m);

  float f = fbm(vec3(p * 1.1 + 2.4 * r, t * 0.7 + uScroll * 0.6));

  vec3 col = mix(uInk, uCool, smoothstep(-0.35, 0.55, f));
  col = mix(col, uAccent, smoothstep(0.25, 0.85, length(r) * (f + 0.4) + pull * 0.2));

  // Topographic contour lines, drifting slowly.
  float bands = abs(fract(f * 7.0 - uTime * 0.03) - 0.5);
  float line = smoothstep(0.035, 0.0, bands);
  col = mix(col, uPaper, line * 0.12);

  // Vignette, then fade to ink as you scroll away.
  col *= 1.0 - 0.45 * dot(p * 0.85, p * 0.85);
  col = mix(col, uInk, uScroll * 0.8);

  // Film grain keeps gradients from banding and looking "digital".
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 91.7, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * 0.05;

  gl_FragColor = vec4(col, 1.0);
}
