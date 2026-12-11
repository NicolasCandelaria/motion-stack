import * as THREE from 'three';
import { ScrollTrigger, prefersReducedMotion } from '../motion/core';
import { trackPointer } from '../motion/pointer';
import { createStage } from './stage';
import { palette, hexToRgb } from '../tokens';
import noise from '../../shaders/noise.glsl?raw';
import vertexShader from '../../shaders/hero.vert?raw';
import heroFrag from '../../shaders/hero.frag?raw';

const v3 = (hex: string) => new THREE.Vector3(...hexToRgb(hex));

export function createHeroScene(canvas: HTMLCanvasElement, section: HTMLElement) {
  // The field is soft and slow, so it renders under native resolution
  // (the browser upscales it) at 30fps. Visually identical, a fraction of the cost.
  const stage = createStage({
    canvas,
    container: section,
    maxDpr: 0.75,
    minDpr: 0.4,
    fps: 30,
    alpha: false,
    antialias: false,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uScroll: { value: 0 },
    uInk: { value: v3(palette.ink) },
    uPaper: { value: v3(palette.paper) },
    uAccent: { value: v3(palette.accent) },
    uCool: { value: v3(palette.cool) },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: `${noise}\n${heroFrag}`,
    uniforms,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(quad);

  stage.onResize((w, h) => uniforms.uResolution.value.set(w, h));

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom top',
    onUpdate: (self) => (uniforms.uScroll.value = self.progress),
  });

  const reduced = prefersReducedMotion();
  const pointer = trackPointer();

  stage.onFrame((time) => {
    if (!reduced) {
      uniforms.uTime.value = time + 20; // offset so the first frame is already interesting
      uniforms.uMouse.value.set(pointer.x, pointer.y);
    } else {
      uniforms.uTime.value = 24;
    }
    stage.renderer.render(scene, camera);
  });

  stage.renderOnce();
  return stage;
}
