import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import modelBytes from '../assets/hero.glb';
import { sculpture, tau } from './sculpt.js';

// Fit a self-contained GLB to the tile and put its feet at the origin.
export async function gardener() {
  const manager = new T.LoadingManager().setURLModifier(url => {
    if (!/^(data|blob):/.test(url)) throw Error('Use a GLB with its textures embedded.');
    return url;
  });
  const { scene } = await new GLTFLoader(manager).parseAsync(modelBytes.buffer, '');
  scene.traverse(node => {
    if (node.isLight) node.visible = false;
    if (!node.isMesh) return;
    // Keep the painted face readable when our sun is behind the gardener.
    for (const material of [node.material].flat()) {
      if (material.map && material.emissive) {
        material.emissiveMap = material.map;
        material.emissive.set('#ffffff');
        material.emissiveIntensity = 0.30;
      }
    }
  });
  const bounds = new T.Box3().setFromObject(scene);
  const size = bounds.getSize(new T.Vector3());
  const scale = Math.min(0.94 / Math.max(size.x, size.z), 1.37 / size.y);
  if (!Number.isFinite(scale) || scale <= 0) throw Error('The GLB has no visible mesh.');
  const feet = bounds.getCenter(new T.Vector3());
  feet.y = bounds.min.y;
  scene.position.sub(feet);
  const pivot = new T.Group();
  pivot.add(scene);
  pivot.scale.setScalar(scale);
  return pivot;
}

export function seed() {
  const { put, finish } = sculpture();
  put('ball', '#ff9120', 0, 0.33, 0, 0.68, 0.62, 0.68);
  put('cone', '#ffc334', 0, 0.53, 0, 0.62, 0.35, 0.62);
  for (let i = 0; i < 6; i++) {
    const a = tau * i / 6;
    put('ball', '#ffb114', 0.23 * Math.sin(a), 0.38, 0.23 * Math.cos(a),
      0.24, 0.47, 0.25, -0.24, a);
    put('ball', '#ffe77f', 0.24 * Math.sin(a), 0.53, 0.24 * Math.cos(a),
      0.052, 0.16, 0.09, -0.63, a);
  }
  put('stem', '#507237', 0, 0.71, 0, 0.07, 0.25, 0.07, 0, 0, 0.22);
  put('ball', '#579b42', -0.155, 0.8, 0.07, 0.4, 0.12, 0.25, 0, 0.47, -0.55);
  put('ball', '#91cc37', 0.117, 0.84, -0.072, 0.41, 0.115, 0.26, 0, 0.52, 0.76);
  return finish();
}

export function flower(color) {
  const { put, finish } = sculpture();
  put('stem', '#559534', 0, 0.36, 0, 0.076, 0.55, 0.076);
  for (let i = 0; i < 4; i++) {
    const a = i * tau / 4;
    put('ball', i % 2 ? '#4cac48' : '#86c13b', Math.sin(a) * 0.2, 0.24,
      Math.cos(a) * 0.2, 0.24, 0.129, 0.53, -0.53, a);
  }
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8;
    put('ball', color, 0.258 * Math.sin(a), 0.62,
      0.258 * Math.cos(a), 0.203, 0.143, 0.437, -0.45, a);
    put('ball', '#fff8d5', 0.146 * Math.sin(a), 0.67,
      0.146 * Math.cos(a), 0.145, 0.091, 0.301, -0.51, a);
  }
  put('ball', '#ffb214', 0, 0.76, 0, 0.3, 0.25, 0.3);
  return finish();
}

const texture = document.createElement('canvas');
texture.width = texture.height = 96;
const ctx = texture.getContext('2d');
const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
gradient.addColorStop(0, '#ffffff');
gradient.addColorStop(0.42, '#ffffffa6');
gradient.addColorStop(1, '#ffffff00');
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 96, 96);
const soft = new T.CanvasTexture(texture);
const base = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

export function shadow() {
  const shade = new T.Mesh(base, new T.MeshBasicMaterial({
    transparent: true, color: '#402f22', opacity: 0.62, map: soft, depthWrite: false,
  }));
  shade.scale.setScalar(1.12);
  return shade;
}

export function glow() {
  return new T.Sprite(new T.SpriteMaterial({
    transparent: true, color: '#ffab1d', map: soft, depthWrite: false, blending: T.AdditiveBlending,
  }));
}
