import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import hero from '../assets/hero.glb';
import { islands, stars, height, bells } from './course.js';
import { makeIsland, makeStar } from './scenery.js';
import { Sky } from './sky.js';

// Scale around a centered pivot so a replacement GLB doesn't change collisions.
async function loadHero() {
  const manager = new T.LoadingManager().setURLModifier((url) => {
    if (!/^(blob:|data:)/.test(url)) throw Error('Use a GLB with embedded textures.');
    return url;
  });
  const { scene } = await new GLTFLoader(manager).parseAsync(hero.buffer, '');
  const bounds = new T.Box3().setFromObject(scene);
  const size = bounds.getSize(new T.Vector3());
  const scale = 1.48 / Math.max(size.x, size.y, size.z);
  if (!Number.isFinite(scale) || scale <= 0) throw Error('No visible mesh in hero.glb.');
  scene.traverse((child) => {
    if (child.isLight) child.visible = false;
    if (child.isMesh) {
      // A touch of warm fill keeps the painted face visible against the sky.
      for (const material of [child.material].flat()) {
        if (!material.map || !material.emissive) continue;
        material.emissiveMap = material.map;
        material.emissive.set(0xfff0df);
        material.emissiveIntensity = 0.22;
      }
    }
  });
  const center = new T.Group();
  center.add(scene);
  center.scale.setScalar(scale);
  center.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale);
  const pivot = new T.Group();
  pivot.add(center);
  return pivot;
}

function light(x, y, z, color, intensity) {
  const sun = new T.DirectionalLight(color, intensity);
  sun.position.set(x, y, z);
  return sun;
}

function sparkleMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#ffffed');
  g.addColorStop(0.3, '#fff38ec0');
  g.addColorStop(1, '#ffec6000');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

export class World {
  constructor(canvas, sky) {
    this.sky = new Sky(sky);
    this.renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    this.scene = new T.Scene();
    this.scene.add(
      new T.HemisphereLight(0xfffaff, 0xffc5b9, 1.82),
      light(-4, 6, 4, 0xfff1c9, 2.3),
      light(3, 0.5, 3, 0xacf7ff, 0.54),
      light(4, 5, -4, 0xffedcf, 2.5),
    );
    this.tiles = islands.map(makeIsland);
    const proto = makeStar();
    const shine = new T.SpriteMaterial({
      map: sparkleMap(),
      transparent: true,
      depthWrite: false,
      opacity: 0.94,
    });
    this.starModels = stars.map(() => {
      const star = proto.clone();
      const glow = new T.Sprite(shine);
      glow.scale.setScalar(1.48);
      glow.position.z = -0.25;
      this.scene.add(star, glow);
      return { star, glow };
    });
    this.tiles.forEach((t) => this.scene.add(t.group));
    this.shadow = new T.Mesh(
      new T.CircleGeometry(1, 32),
      new T.MeshBasicMaterial({
        color: 0x004438,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);
    this.sparks = [];
    this.bits = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 132);
    this.bits.frustumCulled = false;
    this.particle = new T.Object3D();
    this.scene.add(this.bits);
    this.rings = new Map();
    this.resize();
    this.reset();
  }

  async init() {
    this.hero = await loadHero();
    this.scene.add(this.hero);
  }
  resize() {
    const w = innerWidth,
      h = innerHeight,
      dpr = Math.min(devicePixelRatio, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.sky.resize(w, h, Math.min(dpr, 1.5));
    this.width = Math.max(9.65, Math.min(23, (11.05 * w) / h), (8.5 * w) / h);
    this.height = (this.width * h) / w;
    Object.assign(this.camera, {
      left: -this.width / 2,
      right: this.width / 2,
      top: this.height / 2,
      bottom: -this.height / 2,
    });
    this.camera.updateProjectionMatrix();
    this.snap = true;
  }
  reset() {
    this.snap = true;
    this.rings.clear();
    this.sparks.length = 0;
    this.turn = 0.4;
    this.squash = 0;
    this.time = 0;
  }
  burst(x, y, n, colors, speed) {
    for (let i = 0; i < n && this.sparks.length < this.bits.instanceMatrix.count; i++) {
      const a = Math.random() * Math.PI * 2,
        v = (0.35 + Math.random()) * speed;
      this.sparks.push({
        x,
        y,
        vy: Math.sin(a) * v + speed * 0.55,
        vx: Math.cos(a) * v,
        life: 0.32 + 0.38 * Math.random(),
        color: colors[i % colors.length],
        size: 0.06 + Math.random() * 0.085,
      });
    }
  }
  event(name, g) {
    if (name === 'jump' || name === 'land') {
      this.squash = name === 'jump' ? -0.12 : 0.16;
      this.burst(g.x, g.y + 0.12, 9, [0xf9ffff, 0xc0f7fa], 1.85);
    }
    if (name === 'star') this.burst(g.x, g.y + 0.8, 12, [0xffd32c, 0xfff7aa, 0xff983b], 3);
    if (name === 'fall') this.snap = true;
    if (name === 'bell') {
      const p = bells[g.rung - 1];
      this.rings.set(p, this.time);
      this.burst(p.bell, p.top + 1.3, 44, [0xf75534, 0xffdd39, 0x00dcbb, 0xfe83bb], 4.4);
    }
  }
  particles(dt) {
    let i = 0;
    for (const p of this.sparks) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= 7 * dt;
      const part = this.particle;
      part.position.set(p.x, p.y, 1.1);
      part.rotation.set(p.life * 9, p.vx, p.life * 6);
      part.scale.setScalar(Math.max(0, p.size * Math.min(1, p.life * 4)));
      part.updateMatrix();
      this.bits.setMatrixAt(i, part.matrix);
      this.bits.setColorAt(i++, new T.Color(p.color));
    }
    this.bits.count = i;
    this.bits.instanceMatrix.needsUpdate = true;
    if (this.bits.instanceColor) this.bits.instanceColor.needsUpdate = true;
    this.sparks = this.sparks.filter((p) => p.life > 0);
  }
  draw(g, dt) {
    const t = (this.time += dt);
    const focus = Math.min(g.x + this.width * 0.245, bells.at(-1).bell);
    this.cx = this.snap ? focus : T.MathUtils.damp(this.cx, focus, 8, dt);
    this.snap = false;
    const y = 0.14 * this.height + 0.45;
    this.camera.position.set(this.cx, y + 4.35, 24);
    this.camera.lookAt(this.cx, y, 0);
    this.sky.draw(this.cx, t);
    this.tiles.forEach(({ group, bell, rotor }, i) => {
      const p = islands[i];
      group.visible = p.right + 2 > this.cx - this.width / 2 && p.left - 2 < this.cx + this.width / 2;
      group.position.y = height(p, g.time);
      if (rotor) rotor.rotation.z = 0.5 - t * 0.63;
      if (bell) {
        const elapsed = t - this.rings.get(p);
        bell.rotation.z = Number.isFinite(elapsed)
          ? Math.sin(elapsed * 13) * 0.72 * Math.exp(-elapsed * 1.6)
          : Math.sin(t * 2.2) * 0.06;
      }
    });
    this.starModels.forEach(({ star, glow }, i) => {
      const { x, y } = stars[i];
      star.visible = glow.visible = !g.collected.has(i) && Math.abs(this.cx - x) < this.width / 2 + 1;
      star.position.set(x, y + Math.sin(i + t * 2.6) * 0.08, 0.1);
      star.rotation.set(-0.15, Math.sin(t * 2 + i) * 0.64, Math.sin(i + t * 3) * 0.13);
      glow.position.copy(star.position);
      glow.position.z -= 0.23;
    });
    this.turn = T.MathUtils.damp(this.turn, g.facing * (g.vx ? 0.85 : 0.32), 14, dt);
    this.squash = T.MathUtils.damp(this.squash, 0, 14, dt);
    this.hero.position.set(g.x, g.y + 0.87 + Math.sin(t * 4) * 0.042, 0.4);
    this.hero.rotation.set(-0.08, this.turn, -g.vx * 0.032 + 0.026 * Math.sin(t * 3));
    this.hero.scale.set(1 + this.squash, 1 - this.squash, 1);
    const under = islands.find((p) => p.left < g.x && p.right > g.x);
    this.shadow.visible = !!under && g.y >= height(under, g.time) - 0.15;
    if (under) {
      const top = height(under, g.time);
      this.shadow.position.set(g.x, top + 0.036, 0.25);
      this.shadow.scale.setScalar(0.53 - 0.065 * Math.max(0, g.y - top));
    }
    this.particles(dt);
    this.renderer.render(this.scene, this.camera);
  }
}
