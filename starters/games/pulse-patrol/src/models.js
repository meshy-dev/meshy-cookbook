// Art and colors only. Collider sizes and special abilities live in settings.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import hero from '../assets/hero.glb';
import { drones, look } from './settings.js';

export async function pilotModel() {
  const manager = new THREE.LoadingManager().setURLModifier(url => {
    if (!/^(data|blob):/.test(url)) throw Error('Use a self-contained GLB.');
    return url;
  });
  const { scene } = await new GLTFLoader(manager).parseAsync(hero.buffer, '');
  scene.traverse(node => {
    if (node.isLight) node.visible = false;
  });
  const box = new THREE.Box3().setFromObject(scene);
  const extent = Math.max(...box.getSize(new THREE.Vector3()).toArray());
  if (!extent || !isFinite(extent)) throw Error('The pilot needs visible geometry.');
  const pivot = new THREE.Group();
  pivot.add(scene);
  scene.position.sub(box.getCenter(new THREE.Vector3())).divideScalar(extent);
  scene.scale.divideScalar(extent);
  pivot.scale.setScalar(look.pilotSize);
  pivot.rotation.x = look.pilotTilt;
  const jets = look.nozzles.map(point => {
    const jet = new THREE.Group();
    jet.position.fromArray(point);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.067, 0.15, 12).rotateZ(Math.PI).translate(0, -0.075, 0),
      new THREE.MeshBasicMaterial({ color: 0xb4fbff, transparent: true, opacity: 0.93 }),
    );
    const light = halo(0x00eaff, 0.43, 1.18);
    light.position.y = -0.055;
    jet.add(flame, light);
    pivot.add(jet);
    return jet;
  });
  return { model: pivot, jets };
}

export function halo(color, size, strength = 1) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    color, map: glow, opacity: strength, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  sprite.scale.setScalar(size);
  return sprite;
}

export function poolLight(color, size, strength) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({
      color, map: glow, opacity: strength, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  mesh.position.y = 0.02;
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

// One soft light texture shared by engines, enemy glows and plasma shots.
const glow = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [position, alpha] of [[0, 1], [0.21, 0.52], [0.52, 0.13], [1, 0]]) {
    gradient.addColorStop(position, 'rgba(255,255,255,' + alpha + ')');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  return new THREE.CanvasTexture(canvas);
})();

export function ring(radius, width, color, opacity = 1, arc = Math.PI * 2) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(radius - width, radius, 96, 1, 0, arc),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

// Join small pieces by material so one swarm uses few draw calls.
export function attacker(kind) {
  const { tint, radius } = drones[kind];
  const armor = [], trim = [];
  function part(list, shape, color, size, position, yaw = 0) {
    const geo = shape.index ? shape.toNonIndexed() : shape;
    geo.deleteAttribute('uv');
    geo.scale(...size).rotateY(yaw).translate(...position);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    const paint = new THREE.Color(color);
    for (let i = 0; i < colors.length; i += 3) paint.toArray(colors, i);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    list.push(geo);
  }

  const core = new THREE.IcosahedronGeometry(1);
  part(armor, core, 0x342450, [0.72, 0.67, 0.9], [0, 0, 0]);
  part(armor, new THREE.OctahedronGeometry(), tint, [0.61, 0.4, 0.87], [0, 0.38, -0.28]);
  for (const sign of [-1, 1]) {
    const span = kind === 'lancer' ? 1.54 : 0.94;
    part(armor, new THREE.OctahedronGeometry(), tint, [0.42, 0.63, span], [sign * 0.74, 0, -0.18], sign * 0.22);
    part(trim, new THREE.OctahedronGeometry(), tint, [0.23, 0.27, 0.64], [sign * 0.89, 0.34, -0.1], sign * 0.18);
    if (kind === 'tank') {
      part(armor, new THREE.BoxGeometry(), 0x443568, [0.54, 0.61, 1.1], [sign * 0.9, 0.04, 0.45]);
      part(trim, new THREE.BoxGeometry(), tint, [0.29, 0.08, 0.75], [sign * 0.9, 0.37, 0.45]);
    }
  }
  if (kind === 'lancer') {
    part(trim, new THREE.OctahedronGeometry(), 0xffda59, [0.21, 0.21, 0.8], [0, 0, 1.07]);
  }
  part(trim, new THREE.SphereGeometry(1, 10, 8), tint, [0.56, 0.34, 0.34], [0, 0.35, 0.51]);
  part(trim, new THREE.SphereGeometry(1, 10, 8), 0xfff7ec, [0.36, 0.2, 0.24], [0, 0.51, 0.63]);
  const body = new THREE.Group();
  body.add(
    new THREE.Mesh(mergeGeometries(armor), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true })),
    new THREE.Mesh(mergeGeometries(trim), new THREE.MeshBasicMaterial({ vertexColors: true })),
    halo(tint, 5.6, 0.53),
  );
  body.scale.setScalar(radius * 1.2);

  const unit = new THREE.Group();
  const light = ring(radius * 1.22, 0.037, tint, 0.58);
  light.position.y = 0.035;
  const warning = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.025, 7.2),
    new THREE.MeshBasicMaterial({ color: tint, opacity: 0.78, transparent: true, depthWrite: false }),
  );
  warning.position.set(0, 0.12, 3.6);
  unit.add(body, light, warning, poolLight(tint, radius * 5.5, 0.28));
  return unit;
}
