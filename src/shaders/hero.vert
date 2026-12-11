varying vec2 vUv;

void main() {
  vUv = uv;
  // Fullscreen quad: skip the camera entirely.
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
