import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import pipBytes from '../assets/pip.glb';
import rocketBytes from '../assets/rocket.glb';
import { asteroid, cell, island } from './islands.js';
import { clamp } from './flight.js';

const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const mix = (a, b, t) => a + (b - a) * t;
const loader = new GLTFLoader(
  new T.LoadingManager().setURLModifier((url) => {
    if (!url.startsWith('data:') && !url.startsWith('blob:'))
      throw new Error('Use a self-contained model');
    return url;
  })
);

function free(root) {
  const resources = new Set();
  root.traverse((node) => {
    if (!node.isMesh) return;
    resources.add(node.geometry);
    for (const mat of [node.material].flat()) {
      for (const slot of Object.values(mat)) if (slot?.isTexture) resources.add(slot);
      resources.add(mat);
    }
  });
  for (const res of resources) {
    res.dispose();
    if (res.isTexture) res.image?.close?.();
  }
}
async function model(buffer) {
  const h = new DataView(buffer);
  if (
    buffer.byteLength < 20 ||
    h.getUint32(0, true) !== 0x46546c67 ||
    h.getUint32(4, true) !== 2 ||
    h.getUint32(8, true) !== buffer.byteLength
  )
    throw Error('Invalid GLB');
  const { scene } = await loader.parseAsync(buffer, '');
  let mesh = false;
  scene.traverse((o) => {
    if (o.isLight) o.visible = false;
    if (o.isMesh && o.geometry.getAttribute('position')?.count >= 3) mesh = true;
  });
  const bounds = new T.Box3().setFromObject(scene),
    dims = bounds.getSize(new T.Vector3());
  const unit = Math.max(dims.x, dims.y, dims.z);
  if (!mesh || !(unit > 0) || !Number.isFinite(unit)) {
    free(scene);
    throw Error('No usable mesh');
  }
  const centering = new T.Group();
  centering.add(scene);
  centering.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-1 / unit);
  centering.scale.setScalar(1 / unit);
  const pivot = new T.Group();
  pivot.add(centering);
  return pivot;
}

function lightSpot() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext('2d');
  const grad = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'white');
  grad.addColorStop(0.26, '#ffffff9a');
  grad.addColorStop(0.62, '#ffffff35');
  grad.addColorStop(1, '#ffffff00');
  pen.fillStyle = grad;
  pen.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
export class World {
  constructor(canvas) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.scene = new T.Scene();
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 10000);
    this.camera.position.z = 4400;
    this.scene.add(new T.HemisphereLight(0xf8fcff, 0xf8d5ff, 1.79));
    const lamp = (x, y, z, color, i) => {
      const light = new T.DirectionalLight(color, i);
      light.position.set(x, y, z);
      this.scene.add(light);
    };
    lamp(-3, 5, 4, 0xfff3dc, 2.04);
    lamp(3, 1, 2, 0xbce7ff, 0.66);
    lamp(2, 2, -3, 0x75edff, 2.35);
    lamp(-3, 0, -2, 0xff93a2, 1.38);
    const tex = lightSpot();
    const spot = (color, opacity = 1, dark = false) => {
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: tex,
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          blending: dark ? T.NormalBlending : T.AdditiveBlending,
        })
      );
      this.scene.add(sprite);
      return sprite;
    };
    const ring = (r, thickness, color) => {
      const loop = new T.Mesh(
        new T.TorusGeometry(r, thickness, 6, 72),
        new T.MeshBasicMaterial({ color })
      );
      loop.rotation.x = 1.18;
      this.scene.add(loop);
      return loop;
    };
    this.stops = [0, 1, 2].map((i) => {
      const base = island(i),
        battery = cell();
      this.scene.add(base, battery);
      return {
        base,
        battery,
        halo: spot(0x04ffbf, 0.72),
        pool: spot(0x19faea, 0.6),
        ring: ring(0.37, 0.021, 0x70ffdf),
        shadow: spot(0x080c23, 0.95, true),
      };
    });
    this.pad = island(3);
    this.scene.add(this.pad);
    this.padShade = spot(0x080922, 1, true);
    this.portLight = spot(0x5efaff, 0.44);
    this.dockRing = ring(1.3, 0.023, 0x78ffdb);
    this.engine = spot(0x69faff, 0.79);
    this.rocketFire = spot(0xff7734, 1);
    const backdrop = [
      [-0.01, 0.26, 0.49],
      [0.31, 0.26, 0.16],
      [0.32, 0.83, 0.28],
      [0.666, 0.52, 0.19],
      [0.948, 0.686, 0.26],
      [0.92, 0.286, 0.17],
      [0.08, 0.6, 0.15],
      [0.48, 0.923, 0.13],
      [0.744, 0.836, 0.125],
      [0.397, 0.451, 0.08],
    ];
    this.stones = backdrop.map(([x, y, size], i) => {
      const object = asteroid();
      object.rotation.z = i * 3;
      object.traverse((o) => {
        if (o.isMesh) {
          o.material.color.set(0xa9a2d1);
          o.material.transparent = true;
          o.material.opacity = 0.76;
          o.material.side = T.FrontSide;
        }
      });
      this.scene.add(object);
      return { object, x, y, size };
    });
  }
  async init() {
    [this.sample, this.rocket] = await Promise.all([model(pipBytes.buffer), model(rocketBytes.buffer)]);
    this.pilot = this.sample;
    this.scene.add(this.pilot, this.rocket);
  }
  async setPilot(file) {
    const next = file ? await model(await file.arrayBuffer()) : this.sample;
    this.scene.remove(this.pilot);
    if (this.pilot !== this.sample) free(this.pilot);
    this.pilot = next;
    this.scene.add(this.pilot);
  }
  resize(l, ratio) {
    const { width: w, height: h } = l;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    Object.assign(this.camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    this.camera.updateProjectionMatrix();
  }
  render(run, clock, reduced) {
    const l = run.layout,
      { width: w, height: h, unit: u, cells, ship } = l;
    const t = reduced ? 0 : clock;
    const phase = run.launchTime;
    const board = smooth(phase / 0.65),
      focus = smooth(phase / 1.28);
    const burn = clamp((phase - 1.95) / 1.37);
    const left = (w / 2 - ship.x) * focus,
      down = (h * 0.56 - ship.y) * focus + (reduced ? 0 : h * burn ** 2 * 0.64);
    const pos = (node, x, y, z, width = 1, height = width) => {
      node.position.set(x - w / 2, h / 2 - y, z * u);
      node.scale.set(u * width, u * height, u * width);
    };
    this.stones.forEach(({ object, x, y, size }, i) => {
      pos(
        object,
        x * w + left * 0.24 + Math.sin(t * 0.22 + i) * 7,
        y * h + down * 0.36 + Math.cos(t * 0.43 + i * 42) * 6,
        -10 - i * 0.4,
        size * (l.wide ? 1 : 0.79)
      );
      object.rotation.x = t * (i % 2 === 0 ? 0.17 : -0.21) + i;
      object.rotation.y = t * 0.11 + i * 3.7;
    });
    this.stops.forEach(({ base, battery, halo, pool, ring, shadow }, i) => {
      const point = cells[i],
        gone = run.taken[i];
      const x = point.x + left;
      const floor = point.y + down + u * (0.81 + 0.027 * Math.sin(1.53 * t + 2.1 * i));
      const y = floor - u * (0.826 + 0.064 * Math.sin(t * 2.5 + i * 2));
      pos(base, x, floor, -4);
      pos(shadow, x, floor - u * 0.17, -3.39, 0.9, 0.235);
      battery.visible = halo.visible = pool.visible = ring.visible = !gone;
      if (!gone) {
        pos(battery, x, y, -1.8, 1.04);
        battery.rotation.set(0.17, Math.sin(1.43 * t + i) * 0.42, 0.1 * Math.cos(1.88 * t + i));
        pos(halo, x, y, -2.42, 1.68, 1.68);
        halo.material.opacity = 0.72 + 0.1 * Math.sin(3 * t + i);
        pos(ring, x, floor - u * 0.211, -3.1, 1 + 0.08 * Math.sin(t * 3.1));
        pos(pool, x, floor - u * 0.232, -2.8, 1.39, 0.53);
      }
    });
    const big = l.wide ? 1 : 0.845;
    const baseX = ship.x + left,
      baseY = ship.y + down + 1.224 * u * big;
    pos(this.pad, baseX, baseY, -4.6, big);
    pos(this.padShade, baseX, baseY - 0.19 * u * big, -3.29, 2.33 * big, 0.67 * big);
    this.padShade.material.opacity = 1 - burn;
    const hasFuel = run.count === 3;
    this.dockRing.visible = hasFuel && phase < 1.95;
    pos(this.dockRing, baseX, baseY - 0.23 * u * big, -2.72, (1 + 0.04 * Math.sin(t * 5)) * big);
    const rocketY = ship.y + down - h * (0.12 * burn + 1.57 * burn * burn);
    const vibration = reduced ? 0 : Math.sin(phase * 89) * Math.min(phase, 1) * u * 0.021;
    pos(this.rocket, baseX + vibration, rocketY, -0.46, 2.22 * big);
    this.rocket.rotation.set(0.14, -0.205 + focus * 0.205, 0);
    pos(
      this.portLight,
      baseX + vibration + 0.022 * u,
      rocketY - 0.195 * u,
      0.3,
      0.54 * big,
      0.54 * big
    );
    this.portLight.material.opacity = (hasFuel ? 0.57 : 0.25) + 0.09 * Math.sin(t * 2.4);
    this.rocketFire.visible = phase > 1.55;
    if (this.rocketFire.visible)
      pos(
        this.rocketFire,
        baseX,
        rocketY + 1.11 * u * big,
        -1.35,
        (1.8 + 0.32 * Math.sin(53 * t)) * big,
        (1.83 + burn * 3) * big
      );

    const p = run.position,
      vel = run.velocity;
    const vx = clamp(vel.x / (u * run.settings.speed), -1, 1),
      vy = clamp(vel.y / (u * run.settings.speed), -1, 1);
    const px = mix(p.x + left, baseX, board);
    const py =
      mix(p.y + down + u * 0.062 * Math.sin(2.67 * t), rocketY - 0.16 * u, board) -
      Math.sin(board * Math.PI) * u * 0.42;
    const size = (l.wide ? 1.35 : 1.21) * (1 - board);
    const tilt = -(reduced ? 0.07 : 0.28) * vx + 0.025 * Math.sin(2.3 * t);
    this.engine.visible = this.pilot.visible = board < 1;
    pos(this.pilot, px, py, 2.2, size);
    this.pilot.rotation.set(
      0.045 + 0.2 * vy,
      0.14 + 0.53 * vx + 0.04 * Math.sin(t * 1.78),
      tilt,
      'ZXY'
    );
    const jetX = px + Math.sin(tilt) * size * u * 0.47,
      jetY = py + 0.514 * size * u;
    pos(this.engine, jetX, jetY, 1.57, size * 0.66, size * (run.dash ? 0.98 : 0.53));
    this.renderer.render(this.scene, this.camera);
    return { px, py, jetX, jetY, size, rocketX: baseX, rocketY, baseY, big, down, left, burn, board };
  }
}
