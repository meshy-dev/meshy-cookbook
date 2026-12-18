import * as T from 'three';
import { directions } from './puzzle.js';
import { island } from './island.js';
import { gardener, seed, flower, glow, shadow } from './pieces.js';
import { paintSky } from './sky.js';
import { petals } from './petals.js';

const angle = Math.PI / 5;
const elevation = Math.PI * 0.212;
const clamp = x => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;

// Find the island's silhouette in camera space, including the tree and hanging vines.
function measure(model, camera) {
  const point = new T.Vector3(), matrix = new T.Matrix4(), bounds = new T.Box3();
  model.traverse(node => {
    if (!node.isInstancedMesh) return;
    for (let i = 0; i < node.count; i++) {
      node.getMatrixAt(i, matrix);
      matrix.premultiply(camera.matrixWorldInverse);
      for (let corner = 0; corner < 8; corner++) {
        point.set(corner & 1 ? 0.5 : -0.5, corner & 2 ? 0.5 : -0.5, corner & 4 ? 0.5 : -0.5);
        bounds.expandByPoint(point.applyMatrix4(matrix));
      }
    }
  });
  return bounds;
}

function marker() {
  const loop = new T.Mesh(new T.TorusGeometry(0.39, 0.026, 6, 44),
    new T.MeshBasicMaterial({ color: '#fffede' }));
  loop.rotation.x = Math.PI / 2;
  return loop;
}

export class View {
  constructor(canvas, sky, frame) {
    this.canvas = canvas;
    this.sky = sky;
    this.frame = frame;
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene = new T.Scene();
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 70);
    this.scene.add(new T.HemisphereLight('#fffbe2', '#a6cfdd', 1.78));
    this.sun = new T.DirectionalLight('#fff1c7', 2.11);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.3, far: 32 });
    this.sun.shadow.normalBias = 0.012;
    this.sun.shadow.bias = -0.00036;
    const rim = new T.DirectionalLight('#ffdfaf', 1.1);
    rim.position.set(2, 2, -4);
    this.scene.add(this.sun, this.sun.target, rim);
    this.cursor = marker();
    this.contact = shadow();
    this.scene.add(this.cursor, this.contact);
    this.point = new T.Vector3();
    this.ray = new T.Raycaster();
    this.ground = new T.Plane(new T.Vector3(0, 1, 0));
    this.sparkles = new T.InstancedMesh(new T.OctahedronGeometry(1),
      new T.MeshBasicMaterial({ color: '#fffbb6' }), 54);
    this.sparkles.frustumCulled = false;
    this.scene.add(this.sparkles);
    this.petals = petals(this.scene);
  }

  async load() {
    this.hero = await gardener();
    this.scene.add(this.hero);
  }

  level(board, garden, index) {
    if (this.model) {
      this.scene.remove(this.model);
      this.model.traverse(node => {
        if (node.isInstancedMesh) node.dispose();
        if (node.isSprite || node.userData.shadow) node.material.dispose();
      });
    }
    this.board = board;
    this.model = island(board, garden, index);
    this.petals.color.set(garden.color);
    this.scene.add(this.model);
    this.lantern = null;
    if (this.model.userData.lantern) {
      const { x, z } = this.model.userData.lantern;
      this.lantern = glow();
      this.lantern.position.set(x + 0.15, 1.14, z + 0.21);
      this.lantern.scale.setScalar(1.32);
      this.model.add(this.lantern);
    }
    this.pieces = board.start.seeds.map(() => {
      const sprout = seed(), bloom = flower(garden.color), spot = shadow();
      spot.userData.shadow = true;
      this.model.add(sprout, bloom, spot);
      return { sprout, bloom, spot };
    });
    this.lights = board.soil.map(index => {
      const light = glow(), { x, z } = board.tiles[index];
      light.position.set(x, 0.23, z);
      light.scale.setScalar(1.32);
      this.model.add(light);
      return light;
    });

    const center = new T.Vector3((board.width - 1) / 2, 0, (board.height - 1) / 2);
    this.camera.position.setFromSphericalCoords(20, Math.PI / 2 - elevation, angle).add(center);
    this.camera.lookAt(center);
    this.camera.updateMatrixWorld();
    this.sun.target.position.copy(center);
    this.sun.position.set(-5, 10, 3).add(center);
    this.renderer.shadowMap.needsUpdate = true;
    this.bounds = measure(this.model, this.camera);
    this.resize();
  }

  resize() {
    if (!this.board) return;
    const { width, height } = this.canvas.getBoundingClientRect();
    const frame = this.frame.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio, 2);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    paintSky(this.sky, width, height, ratio);
    const extent = this.bounds.getSize(new T.Vector3());
    const center = this.bounds.getCenter(new T.Vector3());
    this.unit = Math.min(frame.width / extent.x, frame.height / extent.y);
    const left = center.x - (frame.x + frame.width / 2) / this.unit;
    const top = center.y + (frame.y + frame.height / 2) / this.unit;
    Object.assign(this.camera, { left, top, right: left + width / this.unit, bottom: top - height / this.unit });
    this.camera.updateProjectionMatrix();
  }

  pick(px, py, state) {
    const { width, height } = this.canvas.getBoundingClientRect();
    // A finger on the top of a seed should still select its tile.
    for (const index of state.seeds) {
      const { x, z } = this.board.tiles[index];
      const p = this.point.set(x, 0.4, z).project(this.camera);
      if (Math.hypot(px - (1 + p.x) * width / 2, py - (1 - p.y) * height / 2) < this.unit * 0.34)
        return index;
    }
    this.ray.setFromCamera({ x: px * 2 / width - 1, y: 1 - py * 2 / height }, this.camera);
    const hit = this.ray.ray.intersectPlane(this.ground, this.point);
    const tile = this.board.tiles.findIndex(t => t.x === Math.round(hit.x) && t.z === Math.round(hit.z));
    return tile >= 0 && '.o+@'.includes(this.board.tiles[tile].symbol) ? tile : null;
  }

  swipe(dx, dy) {
    const x = dx * Math.cos(angle) + dy * Math.sin(angle) / Math.sin(elevation);
    const z = -dx * Math.sin(angle) + dy * Math.cos(angle) / Math.sin(elevation);
    if (Math.abs(x) > Math.abs(z)) return x > 0 ? 'right' : 'left';
    return z > 0 ? 'down' : 'up';
  }

  draw(state, motion, highlight, time, reduced) {
    const clock = reduced ? 0 : time / 1000;
    const { tiles, soil } = this.board;
    const before = motion?.before ?? state;
    const progress = motion && !reduced ? clamp((time - motion.start) / motion.duration) : 1;
    const move = progress * progress * (3 - 2 * progress);
    const hop = Math.sin(progress * Math.PI);
    const from = tiles[before.player], to = tiles[state.player];
    const [dx, dz] = directions[motion?.direction || 'down'];
    const x = mix(from.x, to.x, move), z = mix(from.z, to.z, move);
    // A small hop and a turn toward the destination work without a skeleton.
    const turn = dx * Math.cos(angle) - dz * Math.sin(angle);
    const rise = mix(soil.includes(before.player) ? 0.09 : 0, soil.includes(state.player) ? 0.09 : 0, move);
    this.hero.position.set(x, rise + 0.035 + 0.21 * hop, z);
    this.hero.rotation.set(-0.15 + 0.13 * hop, angle + turn * hop * 1.08,
      Math.sin(clock * 1.9) * 0.014 - turn * hop * 0.11, 'YXZ');
    this.contact.position.set(x, rise + 0.019, z);
    this.contact.scale.setScalar(1.04 - 0.12 * hop);
    this.contact.material.opacity = 0.63 - 0.18 * hop;
    this.cursor.visible = highlight !== null;
    if (highlight !== null) {
      const { x, z } = tiles[highlight];
      this.cursor.position.set(x, 0.115, z);
      this.cursor.scale.setScalar(1 + 0.06 * Math.sin(clock * 5));
    }
    this.pieces.forEach(({ sprout, bloom, spot }, i) => {
      const a = tiles[before.seeds[i]], b = tiles[state.seeds[i]];
      const x = mix(a.x, b.x, move), z = mix(a.z, b.z, move);
      const planted = soil.includes(state.seeds[i]);
      const opening = planted && a !== b && !reduced ? clamp((time - motion.start - motion.duration * 0.75) / 350) : 1;
      sprout.visible = spot.visible = !planted || opening < 0.38;
      sprout.position.set(x, 0.018 + (a !== b ? 0.12 * hop : 0), z);
      sprout.rotation.y = Math.sin(clock * 1.6 + i) * 0.12;
      spot.position.set(x, 0.022, z);
      bloom.visible = planted;
      bloom.position.set(x, 0.075, z);
      bloom.scale.setScalar(Math.max(0.001, opening + Math.sin(Math.PI * opening) * 0.54));
      bloom.rotation.y = 0.1 * Math.sin(clock * 2) + i;
    });
    this.lights.forEach((light, i) => {
      light.material.opacity = 0.5 + Math.cos(clock * 2.1 + i) * 0.13;
    });
    if (this.lantern) this.lantern.material.opacity = 0.6 + Math.sin(clock * 3) * 0.1;
    const matrix = new T.Matrix4();
    let count = 0;
    for (const id of soil) {
      const { x, z } = tiles[id];
      for (let i = 0; i < 9 && count < this.sparkles.instanceMatrix.count; i++) {
        const age = (clock * 0.46 + i * 0.38) % 1;
        const size = 0.032 * Math.sin(age * Math.PI), a = i * 2.4 + clock * 0.57;
        matrix.makeScale(size, size * 2.1, size).setPosition(x + 0.38 * Math.sin(a), 0.16 + age, z + 0.38 * Math.cos(a));
        this.sparkles.setMatrixAt(count++, matrix);
      }
    }
    this.sparkles.instanceMatrix.needsUpdate = true;
    this.sparkles.count = count;
    this.petals.draw(this.model.userData.tree, time, reduced);
    this.renderer.render(this.scene, this.camera);
  }
}
