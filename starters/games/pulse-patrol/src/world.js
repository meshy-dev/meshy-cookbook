import * as THREE from 'three';
import { deckFor } from './arena.js';
import { city, platform } from './stage.js';
import { attacker, halo, pilotModel, poolLight, ring } from './models.js';
import { drones, look, strike } from './settings.js';

const tilt = 0.57;
const projection = Math.cos(tilt);
const aqua = 0x38f9fc;

// Recycle the visual objects as the simulation removes and spawns drones.
function pool(scene, prototype) {
  const copies = [];
  return {
    hide() { for (const child of copies) child.visible = false; },
    use() {
      let child = copies.find(item => !item.visible);
      if (!child) {
        child = prototype.clone();
        copies.push(child);
        scene.add(child);
      }
      child.visible = true;
      return child;
    },
  };
}

export class World {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 140);
    this.camera.position.set(0, 54 * projection, 54 * Math.sin(tilt));
    this.camera.lookAt(0, 0, 0);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x292263);
    this.scene.fog = new THREE.Fog(0x413689, 57, 79);
    const sun = new THREE.DirectionalLight(0xfffcf9, 2.1);
    sun.position.set(-4, 7, 3);
    const rim = new THREE.DirectionalLight(0x8aafff, 1.95);
    rim.position.set(2, 4, -5);
    this.scene.add(city(), new THREE.HemisphereLight(0xe5f2ff, 0x9196ff, 1.63), sun, rim);
    this.time = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.pilot = new THREE.Group();
    this.thruster = poolLight(0x00ccff, 4.2, 1.2);
    this.tracker = ring(1.18, 0.05, aqua, 0.88);
    this.tracker.position.y = 0.03;
    this.shield = ring(1.27, 0.09, 0xffb59d, 0.95, Math.PI * 0.86);
    this.shield.position.y = 0.055;
    this.range = ring(1, 0.008, aqua, 0.24);
    this.range.position.y = 0.06;
    this.pilot.add(this.thruster, this.tracker, this.shield, this.range);
    this.scene.add(this.pilot);

    const bolt = new THREE.Group();
    bolt.add(
      new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe8ffff })),
      halo(aqua, 8, 1.6),
    );
    bolt.scale.set(0.10, 0.10, 0.44);
    this.shots = pool(this.scene, bolt);
    this.swarm = {};
    for (const type in drones) this.swarm[type] = pool(this.scene, attacker(type));

    this.ripple = ring(1, 0.048, 0x89ffff);
    this.echo = ring(1, 0.085, aqua);
    this.bloom = ring(1, 0.65, 0x24ffee);
    this.scene.add(this.ripple, this.echo, this.bloom);
    this.zone = new THREE.Group();
    this.timer = ring(strike.radius, 0.1, 0xffeed4);
    this.zone.add(
      ring(strike.radius, strike.radius, 0xff5800, 0.27),
      ring(strike.radius, 0.09, 0xff8c43), this.timer,
    );
    this.beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, strike.radius, 5, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff9145, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    this.scene.add(this.zone, this.beam);
    this.sparks = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial(), 200,
    );
    this.sparks.count = 0;
    this.sparks.frustumCulled = false;
    this.scene.add(this.sparks);
    this.particles = [];
  }

  async load() {
    const { model, jets } = await pilotModel();
    this.model = model;
    this.jets = jets;
    this.pilot.add(this.model);
  }

  resize(w, h, top, bottom) {
    const viewHeight = Math.max(120, h - top - bottom);
    const deck = deckFor(w / viewHeight * projection);
    const scale = Math.min(w / (deck.width + 2.7), viewHeight / (deck.depth * projection + 1.3));
    this.scale = scale;
    this.centerX = w / 2;
    this.centerY = top + viewHeight / 2;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 2200 / Math.max(w, h)));
    this.renderer.setSize(w, h, false);
    Object.assign(this.camera, {
      left: -this.centerX / scale, right: this.centerX / scale,
      top: this.centerY / scale, bottom: (this.centerY - h) / scale,
    });
    this.camera.updateProjectionMatrix();
    if (this.floor) {
      this.scene.remove(this.floor);
      this.floor.traverse(mesh => {
        mesh.geometry?.dispose();
        mesh.material?.map?.dispose();
        mesh.material?.dispose();
      });
    }
    this.floor = platform(deck);
    this.scene.add(this.floor);
    return deck;
  }

  groundPoint(x, y) {
    return { x: (x - this.centerX) / this.scale, z: (y - this.centerY) / (projection * this.scale) };
  }

  effect(event) {
    if (event.type === 'wave') this.reset();
    if (event.type === 'pulse') this.blast = { ...event, age: 0 };
    if (event.type === 'strike') {
      this.beam.position.set(event.x, 2.5, event.z);
      this.impact = 0.3;
    }
    if (this.reduced || !['break', 'pulse', 'damage', 'strike'].includes(event.type)) return;
    const shock = event.type === 'pulse';
    const tint = event.tint ?? (shock ? aqua : 0xff647d);
    for (let i = 0; i < (shock ? 36 : 13); i++) {
      const angle = Math.random() * 2 * Math.PI;
      const velocity = shock ? event.radius * 2.2 : 2 + Math.random() * 3;
      this.particles.push({
        x: event.x, z: event.z, dx: velocity * Math.cos(angle), dz: velocity * Math.sin(angle),
        age: 0, span: 0.25 + Math.random() * 0.31,
        color: new THREE.Color(i % 4 ? tint : 0xffffff),
      });
    }
  }

  drawEffects(dt) {
    this.beam.visible = this.impact > 0;
    if (this.beam.visible) {
      this.beam.material.opacity = this.impact * 2.8;
      this.impact -= dt;
    }
    this.ripple.visible = this.echo.visible = this.bloom.visible = !!this.blast;
    if (this.blast) {
      const blast = this.blast;
      blast.age = Math.min(1, blast.age + dt / 0.5);
      const size = blast.radius * (1 - (1 - blast.age) ** 3);
      this.ripple.position.set(blast.x, 0.36, blast.z);
      this.echo.position.set(blast.x, 0.18, blast.z);
      this.bloom.position.set(blast.x, 0.32, blast.z);
      this.ripple.scale.setScalar(size);
      this.echo.scale.setScalar(size * 0.84);
      this.bloom.scale.setScalar(size);
      this.ripple.material.opacity = 1 - blast.age;
      this.echo.material.opacity = (1 - blast.age) * 0.45;
      this.bloom.material.opacity = (1 - blast.age) * 0.16;
      if (blast.age === 1) this.blast = null;
    }
    this.particles = this.particles.filter(p => (p.age += dt) < p.span).slice(-200);
    this.sparks.count = this.particles.length;
    if (!this.sparks.count) return;
    const matrix = new THREE.Matrix4();
    this.particles.forEach((p, i) => {
      const a = p.age, size = 0.09 * (1 - a / p.span);
      matrix.makeScale(size, size * 2, size);
      matrix.setPosition(p.x + p.dx * a, 0.6 + 4 * a - 8 * a * a, p.z + p.dz * a);
      this.sparks.setMatrixAt(i, matrix);
      this.sparks.setColorAt(i, p.color);
    });
    this.sparks.instanceMatrix.needsUpdate = this.sparks.instanceColor.needsUpdate = true;
  }

  draw(game, dt, movement) {
    this.time += dt;
    const t = this.reduced ? 0 : this.time;
    const bot = game.bot;
    this.pilot.position.set(bot.x, 0, bot.z);
    this.model.position.y = 1.12 + 0.08 * Math.sin(3.2 * t);
    this.model.rotation.z = -movement.x * 0.15;
    this.model.rotation.y = movement.x * 0.28 + Math.sin(t * 1.8) * 0.11;
    this.model.rotation.x = look.pilotTilt + movement.z * 0.11;
    const thrust = (movement.x || movement.z ? 1.27 : 0.81) + 0.09 * Math.sin(16 * t);
    for (const jet of this.jets) jet.scale.y = thrust;
    this.shield.visible = bot.grace > 0;
    this.shield.rotation.z = 9 * t;
    this.tracker.material.color.setHex(bot.grace ? 0xff8c86 : aqua);
    this.thruster.material.color.setHex(bot.grace ? 0xff4775 : 0x00cbff);
    this.thruster.scale.setScalar(1.06 + 0.08 * Math.sin(6.8 * t));
    this.range.visible = !bot.chargeIn;
    this.range.scale.setScalar(bot.pulseRadius);
    this.range.material.opacity = 0.23 + Math.sin(3 * t) * 0.05;

    this.zone.visible = !!game.danger;
    if (game.danger) {
      this.zone.position.set(game.danger.x, 0.08, game.danger.z);
      this.timer.scale.setScalar(game.danger.remaining / strike.warning);
    }

    for (const type in this.swarm) this.swarm[type].hide();
    for (const enemy of game.enemies) {
      const unit = this.swarm[enemy.type].use();
      const [body, light, warning] = unit.children;
      unit.position.set(enemy.x, 0, enemy.z);
      unit.rotation.y = enemy.lock || enemy.dash > 0
        ? Math.atan2(enemy.dx, enemy.dz)
        : Math.atan2(bot.x - enemy.x, bot.z - enemy.z);
      const hover = Math.sin(3.8 * t + enemy.x * 1.5);
      body.position.y = 0.72 + 0.10 * hover;
      body.rotation.z = 0.13 * hover;
      body.scale.setScalar(enemy.radius * (1.2 + enemy.hit * 2) * (1 - enemy.entry));
      light.scale.setScalar(1 + enemy.entry * 1.5);
      warning.visible = enemy.lock > 0;
    }

    this.shots.hide();
    for (const bolt of game.bolts) {
      const beam = this.shots.use();
      beam.position.set(bolt.x, 0.8, bolt.z);
      beam.rotation.y = Math.atan2(bolt.target.x - bolt.x, bolt.target.z - bolt.z);
    }
    this.drawEffects(dt);
    this.renderer.render(this.scene, this.camera);
  }

  reset() {
    this.particles = [];
    this.impact = 0;
    this.blast = null;
  }
}
