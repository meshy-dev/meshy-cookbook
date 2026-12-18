import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import hero from '../assets/hero.glb';
import { roadX, heading, tuning } from './course.js';
import { addHighway } from './highway.js';
import { addMarkers } from './markers.js';
import { paintSky } from './sky.js';

// This Meshy hover car faces +Z. Point the nose down the road along -Z.
const modelRotation = [0, Math.PI, 0];
const modelLength = 4.12;
const hoverHeight = 1.06;
// Exhaust positions as fractions of vehicle length, after rotation and centering.
const engines = [[-0.148, -0.006, 0.505], [0.148, -0.006, 0.505]];

async function loadRacer() {
  const data = hero.buffer.slice(hero.byteOffset, hero.byteOffset + hero.byteLength);
  const manager = new THREE.LoadingManager();
  manager.setURLModifier(url => {
    if (/^(data:|blob:)/i.test(url)) return url;
    throw new Error('Use a standalone GLB with embedded meshes and textures.');
  });
  const { scene: model } = await new GLTFLoader(manager).parseAsync(data, '');
  // Let the sun catch the smooth bodywork of a color-only export.
  model.traverse(part => {
    const paint = part.material;
    if (paint?.isMeshStandardMaterial && !paint.roughnessMap && paint.roughness === 1) {
      paint.roughness = 0.48;
      paint.metalness = 0.10;
    }
  });
  model.rotation.set(...modelRotation);
  const box = new THREE.Box3().setFromObject(model);
  const scale = modelLength / box.getSize(new THREE.Vector3()).z;
  if (!Number.isFinite(scale)) throw new Error('The model must have depth.');
  model.scale.multiplyScalar(scale);
  model.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
  return model;
}

function radialTexture(stops) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const paint = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [pos, color] of stops) paint.addColorStop(pos, color);
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function addEffects(group, scene) {
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 6.1), new THREE.MeshBasicMaterial({
    map: radialTexture([[0, '#07021fdf'], [0.58, '#10072dc1'], [1, '#17113300']]),
    transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  // Two tapering wakes fade out toward the camera, attached to the racer.
  const wake = document.createElement('canvas');
  wake.width = 64;
  wake.height = 256;
  const ctx = wake.getContext('2d');
  const flare = ctx.createLinearGradient(0, 0, 64, 0);
  for (const [t, color] of [[0, '#09daff00'], [0.39, '#1ae4ff70'], [0.5, '#ffffff'],
    [0.61, '#1ae4ff70'], [1, '#09daff00']]) flare.addColorStop(t, color);
  ctx.fillStyle = flare;
  ctx.fillRect(0, 0, 64, 256);
  ctx.globalCompositeOperation = 'destination-in';
  const fade = ctx.createLinearGradient(0, 0, 0, 256);
  fade.addColorStop(0, '#ffffff');
  fade.addColorStop(1, '#ffffff00');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 256);
  const ribbon = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(wake), transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const glow = new THREE.SpriteMaterial({
    map: radialTexture([[0, '#ffffff'], [0.2, '#7bffff'], [0.34, '#00ceffac'], [1, '#011fff00']]),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const fire = new THREE.MeshBasicMaterial({
    color: '#60dcff', opacity: 0.65, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  });
  const exhausts = engines.map(([x, y, z]) => {
    const engine = new THREE.Group();
    engine.position.set(x * modelLength, y * modelLength, z * modelLength);
    const jet = new THREE.Sprite(glow);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.155, 1, 24), fire);
    flame.rotation.x = Math.PI / 2;
    const trail = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1), ribbon);
    trail.rotation.x = -Math.PI / 2;
    engine.add(jet, flame, trail);
    group.add(engine);
    return { jet, flame, trail };
  });
  return (race, clock) => {
    shadow.position.set(group.position.x, 0.025, group.position.z);
    shadow.rotation.z = group.rotation.y;
    const intensity = race.boost > 0 ? 1.38 : 1;
    ribbon.opacity = Math.min(1, race.speed / 52);
    for (const { jet, flame, trail } of exhausts) {
      jet.scale.setScalar((1.15 + 0.045 * Math.sin(clock * 19)) * intensity);
      flame.scale.y = (0.34 + 0.045 * Math.sin(clock * 34) + race.speed * 0.015) * intensity;
      flame.position.z = flame.scale.y / 2;
      trail.scale.y = 1.5 + race.speed * intensity * 0.038;
      trail.position.z = trail.scale.y / 2;
    }
  };
}

export async function createWorld(canvas, sky, reduced) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(57, 1, 0.2, 198);
  camera.rotation.order = 'YXZ';
  scene.fog = new THREE.Fog('#f68899', 46, 191);
  const sun = new THREE.DirectionalLight('#ffe0ce', 2.14);
  sun.position.set(5, 8, -4);
  const fill = new THREE.DirectionalLight('#deedff', 1.29);
  fill.position.set(-4, 3, 8);
  scene.add(sun, fill, new THREE.HemisphereLight('#fff6fe', '#b67bcc', 1.89));
  addHighway(scene);
  const updateMarkers = addMarkers(scene);
  const racer = new THREE.Group();
  racer.add(await loadRacer());
  scene.add(racer);
  const updateEffects = addEffects(racer, scene);

  let back, rise;
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const portrait = Math.max(0, Math.min(1, (1.05 - w / h) * 1.8));
    back = 8.55 + 1.75 * portrait;
    rise = 2.89 + (h < 650 ? 0.77 : 1.1) * portrait;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8, 1920 / Math.max(w, h)));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 57 + 11 * portrait;
    const horizon = 0.37 + 0.025 * portrait;
    camera.rotation.x = -Math.atan((1 - 2 * horizon) * Math.tan(camera.fov * Math.PI / 360));
    camera.updateProjectionMatrix();
    paintSky(sky, w, h, horizon * h);
  }

  function draw(race, clock) {
    const spin = reduced && race.phase !== 'ready' ? 0 : Math.max(0, 1 - race.time / 0.78);
    const idle = spin * spin * (3 - 2 * spin);
    const d = race.distance;
    const x = roadX(d);
    const dir = heading(d);
    const lean = race.sideSpeed / tuning.sideSpeed;
    const bob = reduced ? 0 : Math.sin(clock * 2.3) * 0.055;
    racer.position.set(x + race.x, hoverHeight + bob, -d);
    racer.rotation.set(0.006 + bob * 0.12 - idle * 0.165, idle * 2.49 - Math.atan(dir + lean * 0.26),
      -lean * 0.225 + idle * 0.174, 'YXZ');
    camera.position.set(x + race.x * 0.77 - dir * back * 0.7,
      hoverHeight + rise - idle * 0.58, -d + back + idle * 0.13);
    camera.rotation.y = -Math.atan(dir * 0.7) - (reduced ? 0 : lean * 0.036);
    sky.style.transform = 'translateX(' + (camera.rotation.y * canvas.clientHeight * 0.46) + 'px)';
    updateEffects(race, clock);
    updateMarkers(d);
    renderer.render(scene, camera);
  }
  resize();
  return { draw, resize };
}
