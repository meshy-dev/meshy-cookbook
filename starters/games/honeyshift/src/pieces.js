import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import modelBytes from '../assets/hero.glb';
import { sculpture, tau } from './sculpt.js';

// Fit a self-contained GLB to the tile and put its feet at the origin.
export async function beekeeper() {
  const manager = new T.LoadingManager().setURLModifier(url => {
    if (!/^(data|blob):/.test(url)) throw Error('Use a GLB with its textures embedded.');
    return url;
  });
  const { scene } = await new GLTFLoader(manager).parseAsync(modelBytes.buffer, '');
  scene.traverse(node => {
    if (node.isLight) node.visible = false;
    if (!node.isMesh) return;
    // Keep the painted face readable when our sun is behind the beekeeper.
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
  const scale = Math.min(1.03 / Math.max(size.x, size.z), 1.37 / size.y);
  if (!Number.isFinite(scale) || scale <= 0) throw Error('The GLB has no visible mesh.');
  const feet = bounds.getCenter(new T.Vector3());
  feet.y = bounds.min.y;
  scene.position.sub(feet);
  const pivot = new T.Group();
  pivot.add(scene);
  pivot.scale.setScalar(scale);
  return pivot;
}

// A bulbous drop bends toward the light, with two painted highlights.
const profile = [
  [0,0], [.12,.01], [.21,.04], [.276,.104], [.31,.173], [.322,.25], [.31,.33],
  [.286,.39], [.23,.47], [.17,.55], [.11,.63], [.05,.74], [.02,.81], [0,.84],
];
const liquid = new T.LatheGeometry(profile.map(([x,y]) => new T.Vector2(x,y)), 40);
const colors = [];
for (let i = 0; i < liquid.attributes.position.count; i++) {
  const h = liquid.attributes.position.getY(i);
  const color = new T.Color('#df3610').lerp(new T.Color('#ff6e0e'), Math.min(1,h * 3))
    .lerp(new T.Color('#ffbe31'), Math.max(0,(h-.3)*1.8));
  colors.push(...color.toArray());
}
liquid.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
const syrup = new T.MeshPhongMaterial({ vertexColors: true, shininess: 36, specular: '#ffdb85' });
export function drop() {
  const { put, finish } = sculpture();
  put('glow-ball', '#ffffe8', -.138, .464, .184, .096, .156, .066, -.55, -.45, -.43);
  put('glow-ball', '#fff6ae', -.218, .346, .201, .054);
  put('glow-ball', '#ffda66', .18, .166, .228, .116, .048, .035, .12, .68, .48);
  const model = finish();
  model.add(new T.Mesh(liquid, syrup));
  return model;
}

export function cap() {
  const { put, finish } = sculpture();
  put('hex', '#b94a14', 0, .02, 0, .89, .10, .89);
  put('bevel', '#ff9f0b', 0, .10, 0, .89, .08, .89);
  put('glow-cube', '#fffee7', -.106, .155, .056, .21, .025, .082, 0, -.75);
  put('glow-cube', '#fffee7', .074, .155, -.018, .43,.026,.082, 0, .82);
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
    transparent: true, color: '#31fede', map: soft, depthWrite: false, blending: T.AdditiveBlending,
  }));
}
