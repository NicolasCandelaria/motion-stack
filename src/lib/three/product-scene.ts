import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { trackPointer } from '../motion/pointer';
import { createStage } from './stage';
import { palette } from '../tokens';

/**
 * A branded beverage can, built from code (no model file needed).
 * Swap buildCan() for a GLTF of any product: the scroll choreography in
 * ProductSpin.astro only touches `product.position/rotation` and `camera`.
 */
export async function createProductScene(canvas: HTMLCanvasElement, container: HTMLElement) {
  const stage = createStage({ canvas, container, maxDpr: 1.5, minDpr: 1 });
  const { renderer } = stage;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(new THREE.Color(palette.accent), 2.5);
  rim.position.set(-4, 1, -3);
  scene.add(key, rim);

  // Canvas text only uses fonts that are already loaded, so load them first.
  await Promise.all([
    document.fonts.load('italic 100px "Instrument Serif"'),
    document.fonts.load('600 64px "Bricolage Grotesque Variable"'),
  ]).catch(() => undefined);
  const product = buildCan();
  // `rig` takes pointer tilt (rotation) and the entry drop (position).
  // `product` takes the pinned scroll timeline. Separate objects means
  // no two tweens ever fight over the same property.
  const rig = new THREE.Group();
  rig.add(product);
  scene.add(rig);

  stage.onResize((w, h) => {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });

  const pointer = trackPointer();
  // Render on demand: skip the frame when nothing on screen changed.
  let lastKey = '';
  let lastSize = '';
  stage.onFrame(() => {
    rig.rotation.x = -pointer.y * 0.12;
    rig.rotation.y = pointer.x * 0.25;
    const key = [
      rig.rotation.x, rig.rotation.y, rig.position.y,
      product.position.x, product.position.y,
      product.rotation.x, product.rotation.y, product.rotation.z,
      camera.position.z,
    ].map((v) => v.toFixed(4)).join();
    // A resize clears the canvas, so size is part of "did anything change".
    const sz = `${stage.size.width}x${stage.size.height}@${renderer.getPixelRatio()}`;
    if (key === lastKey && sz === lastSize) return;
    lastKey = key;
    lastSize = sz;
    renderer.render(scene, camera);
  });

  stage.renderOnce();
  return { stage, scene, camera, product, rig };
}

function buildCan() {
  const group = new THREE.Group();

  // Profile of a 355 ml can, revolved around Y.
  const profile: [number, number][] = [
    [0.0, -1.2], [0.5, -1.2], [0.58, -1.17], [0.64, -1.1], [0.66, -1.0],
    [0.66, 0.98], [0.6, 1.1], [0.54, 1.16], [0.555, 1.2], [0.52, 1.215],
    [0.49, 1.17], [0.0, 1.17],
  ];
  const lathe = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 128);
  const metal = new THREE.MeshPhysicalMaterial({
    color: 0xdedee4,
    metalness: 1,
    roughness: 0.22,
  });
  group.add(new THREE.Mesh(lathe, metal));

  const labelTex = new THREE.CanvasTexture(drawLabel());
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = 8;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.662, 0.662, 1.9, 128, 1, true),
    new THREE.MeshPhysicalMaterial({
      map: labelTex,
      roughness: 0.38,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    }),
  );
  label.position.y = -0.02;
  label.rotation.y = Math.PI; // centre of the artwork faces the camera
  group.add(label);

  return group;
}

/** Label artwork drawn to a canvas. Replace with a real texture when you have one. */
function drawLabel() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, 0, c.width, c.height);

  // Fine stripes for texture.
  ctx.fillStyle = 'rgba(12,12,14,0.06)';
  for (let y = 0; y < c.height; y += 14) ctx.fillRect(0, y, c.width, 4);

  // Front: wordmark.
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 300px "Instrument Serif"';
  ctx.fillText('Motion', 1024, 430);

  ctx.font = '600 64px "Bricolage Grotesque Variable", sans-serif';
  ctx.fillText('S T A C K   N o . 0 0 1', 1024, 650);

  ctx.fillRect(704, 560, 640, 4);
  ctx.fillRect(704, 730, 640, 4);

  ctx.font = '500 34px "Bricolage Grotesque Variable", sans-serif';
  ctx.fillText('ASTRO  /  GSAP  /  THREE.JS', 1024, 790);

  // Back: barcode and small print, around the seam.
  ctx.fillStyle = palette.paper;
  ctx.fillRect(60, 300, 300, 420);
  ctx.fillStyle = palette.ink;
  let x = 90;
  for (let i = 0; i < 38; i++) {
    const w = [3, 5, 8][(i * 7) % 3];
    ctx.fillRect(x, 330, w, 300);
    x += w + 3;
  }
  ctx.font = '500 26px "Bricolage Grotesque Variable", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('0 61414 00001 7', 92, 670);

  ctx.save();
  ctx.translate(1880, 512);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.font = '600 30px "Bricolage Grotesque Variable", sans-serif';
  ctx.fillText('BUILT TO MOVE  /  355 ML', 0, 0);
  ctx.restore();

  return c;
}
