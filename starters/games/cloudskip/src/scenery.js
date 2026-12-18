// The islands are assembled from low-poly pieces. Bake stationary scenery
// into one colored mesh per island so dozens of flowers cost one draw call.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const paint = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.84 });
const tau = Math.PI * 2;

class Pieces {
  parts = [];
  add(geometry, color, x, y, z, sx, sy, sz, rotation = 0) {
    geometry.scale(sx, sy, sz);
    geometry.rotateZ(rotation);
    geometry.translate(x, y, z);
    const part = geometry.index ? geometry.toNonIndexed() : geometry;
    part.deleteAttribute('uv');
    const c = new T.Color(color);
    const array = new Float32Array(part.attributes.position.count * 3);
    for (let i = 0; i < array.length; i += 3) c.toArray(array, i);
    part.setAttribute('color', new T.BufferAttribute(array, 3));
    this.parts.push(part);
  }
  rock(color, x, y, z, w, h, d, angle) {
    this.add(new T.DodecahedronGeometry(1), color, x, y, z, w, h, d, angle);
  }
  box(color, x, y, z, w, h, d, angle) {
    this.add(new T.BoxGeometry(), color, x, y, z, w, h, d, angle);
  }
  tube(color, x, y, z, w, h, d, base = 1, angle = 0, sides = 12) {
    this.add(new T.CylinderGeometry(1, base, 1, sides), color, x, y, z, w, h, d, angle);
  }
  bake() {
    const geometry = mergeGeometries(this.parts);
    this.parts.forEach((part) => part.dispose());
    return new T.Mesh(geometry, paint);
  }
}

function mill(parts, x) {
  const z = -0.65;
  parts.tube(0xffedcc, x, 1.13, z, 0.46, 2.4, 0.46, 1.44);
  parts.tube(0xff7046, x, 2.69, z, 0.08, 0.89, 0.08, 8.7);
  parts.tube(0xa34532, x, 2.26, z, 0.67, 0.1, 0.67);
  parts.tube(0xc07b48, x, 0.2, z, 0.68, 0.43, 0.68);
  parts.box(0x754136, x, 0.37, 0.005, 0.43, 0.72, 0.11);
  parts.rock(0xffcb40, x + 0.1, 0.46, 0.06, 0.046, 0.046, 0.046);
  parts.box(0x39709b, x - 0.12, 1.28, -0.12, 0.2, 0.34, 0.15);
  parts.box(0x72e7e4, x - 0.12, 1.3, -0.04, 0.13, 0.26, 0.025);
  const blades = new Pieces();
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4;
    const plank = (color, across, along, w, h, depth) =>
      blades.box(
        color,
        across * Math.cos(a) - along * Math.sin(a),
        along * Math.cos(a) + across * Math.sin(a),
        depth,
        w,
        h,
        0.065,
        a,
      );
    plank(0x7b3728, 0, 0.85, 0.08, 1.72, 0);
    plank(0xfff8de, 0.16, 1.12, 0.27, 1.09, 0);
    plank(0xff5936, 0.16, 1.59, 0.28, 0.14, 0.01);
    plank(0xff8052, 0.16, 1.4, 0.28, 0.056, 0.01);
  }
  blades.rock(0xe64327, 0, 0, 0, 0.24, 0.24, 0.18);
  blades.rock(0xffd46a, 0, 0, 0.11, 0.15, 0.15, 0.13);
  const rotor = blades.bake();
  rotor.position.set(x, 2.16, 0.18);
  return rotor;
}

function bellArch(parts, x) {
  for (const dx of [-0.97, 0.97]) {
    parts.tube(0x793e38, x + dx, 1.24, -0.56, 0.095, 2.5, 0.095, 1.35);
    parts.tube(0xf3bf62, x + dx, 0.33, -0.56, 0.14, 0.21, 0.14);
    parts.tube(0xffc557, x + dx, 2.6, -0.56, 0.14, 0.17, 0.14);
    parts.box(0xf9593b, x + dx, 1.89, -0.53, 0.23, 0.75, 0.17);
    parts.box(0xffefb0, x + dx, 1.63, -0.53, 0.235, 0.07, 0.185);
    parts.box(0xffefb0, x + dx, 1.75, -0.53, 0.235, 0.03, 0.185);
  }
  parts.box(0xb25531, x, 2.34, -0.55, 2.66, 0.21, 0.25);
  parts.box(0xf89842, x, 2.46, -0.55, 2.74, 0.066, 0.32);
  const chime = new Pieces();
  chime.tube(0x87422c, 0, -0.17, 0, 0.06, 0.33, 0.06);
  chime.rock(0xffb10f, 0, -0.65, 0, 0.53, 0.59, 0.53);
  chime.tube(0xffbe16, 0, -0.8, 0, 0.41, 0.56, 0.41, 1.37);
  chime.tube(0xce6a17, 0, -1.05, 0, 0.56, 0.12, 0.56, 1.08);
  chime.tube(0xffde48, 0, -1.13, 0, 0.65, 0.14, 0.65);
  chime.rock(0xe05821, 0, -1.28, 0, 0.18, 0.18, 0.18);
  chime.rock(0xfff8ae, -0.17, -0.58, 0.47, 0.075, 0.12, 0.05, -0.37);
  const bell = chime.bake();
  bell.position.set(x, 2.31, -0.42);
  return bell;
}

export function makeIsland(p, i) {
  const group = new T.Group();
  const parts = new Pieces();
  let seed = 7 + i * 971;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const half = (p.right - p.left) / 2;
  group.position.x = (p.left + p.right) / 2;
  // Three cutaway strata, a ribbon of turf and a sunlit top.
  parts.tube(0x805066, 0, -1.25, 0, half * 0.87, 1.24, 1.08, 0.32, 0, 9);
  parts.tube(0xb9684c, 0, -0.73, 0, half * 0.96, 0.86, 1.28, 0.87, 0, 10);
  parts.tube(0xf19b5e, 0, -0.41, 0, half * 0.97, 0.27, 1.35, 0.96);
  parts.tube(0x2d9551, 0, -0.24, 0, half + 0.04, 0.34, 1.41, 0.97);
  parts.tube(0xaad645, 0, -0.055, 0, half + 0.06, 0.15, 1.45, 1.0);
  for (let j = 0; j < half * 6; j++) {
    const a = rand() * Math.PI,
      r = 0.18 + rand() * 0.32;
    parts.rock(
      [0x794457, 0x965067, 0xba684e, 0x7c5868][j % 4],
      Math.cos(a) * half * 0.72,
      -1.03 - rand() * 0.66,
      Math.sin(a) * 0.8,
      r,
      r * 1.65,
      r,
      rand(),
    );
  }
  for (let j = 0; j < half * 13; j++) {
    const a = (j / (half * 13)) * Math.PI,
      r = 0.18 + rand() * 0.16;
    parts.rock(
      [0x77c642, 0x5fba3f, 0x99d53c, 0x419b46][j % 4],
      Math.cos(a) * (half - 0.12),
      -0.16 - rand() * 0.11,
      Math.sin(a) * 1.28,
      r,
      r * 0.75,
      r * 0.8,
    );
    if (j % 6 === 3) {
      const x = Math.cos(a) * half * 0.95,
        z = Math.sin(a) * 1.38;
      for (let k = 0; k < 4; k++)
        parts.rock(
          k % 2 ? 0x1d8751 : 0x56ad31,
          x + Math.sin(k * 4) * 0.06,
          -0.43 - k * 0.14,
          z - k * 0.036,
          0.15 - k * 0.015,
          0.18,
          0.085,
          k % 2 ? 0.6 : -0.6,
        );
    }
  }
  for (let j = 0; j < half * 5; j++) {
    const x = (rand() * 2 - 1) * (half - 0.3),
      z = (rand() - 0.5) * 1.5;
    const flowerY = 0.17 + rand() * 0.14;
    parts.rock(0x5dac32, x - 0.05, 0.1, z, 0.05, 0.15, 0.075, 0.55);
    parts.rock(0x569831, x + 0.06, 0.1, z, 0.05, 0.17, 0.075, -0.46);
    if (j % 2 === 0) {
      const petal = [0xfff7df, 0xff633a, 0xffe549][j % 3];
      for (let n = 0; n < 5; n++)
        parts.rock(
          petal,
          x + Math.cos((n * tau) / 5) * 0.08,
          flowerY + Math.sin((n * tau) / 5) * 0.08,
          z,
          0.071,
          0.067,
          0.071,
        );
      parts.rock(0xff9721, x, flowerY, z + 0.05, 0.073, 0.073, 0.064);
    }
  }
  // Rounded bushes and a short split-rail fence.
  for (let j = 0; j < half * 2 + 1; j++) {
    const x = (rand() * 2 - 1) * (half - 0.28),
      r = 0.24 + rand() * 0.45;
    parts.rock(j % 2 ? 0x38a956 : 0x77c941, x, 0.13, -0.86, r, r, r);
  }
  if (!p.lift) {
    for (let j = -1; j <= 1; j++)
      parts.box(0xa86537, j * half * 0.65, 0.31, -1, 0.123, 0.68, 0.12, 0.09 * j);
    parts.box(0xf9bb72, 0, 0.4, -1.02, half * 1.5, 0.11, 0.095);
  } else {
    for (let j = -1; j <= 1; j++) {
      for (const side of [-1, 1])
        parts.box(0xffe977, 0.45 * j + 0.065 * side, -0.63, 1.28, 0.2, 0.085, 0.08, -0.68 * side);
    }
  }
  const rotor = p.mill ? mill(parts, i === 0 ? -1.55 : 1.48) : null;
  const bell = p.bell !== undefined ? bellArch(parts, p.bell - group.position.x) : null;
  group.add(parts.bake());
  if (rotor) group.add(rotor);
  if (bell) group.add(bell);
  return { group, rotor, bell };
}

export function makeStar() {
  const path = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.17 : 0.31;
    path[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a));
  }
  path.closePath();
  const geo = new T.ExtrudeGeometry(path, {
    depth: 0.065,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geo.center();
  return new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      color: 0xffd029,
      emissive: 0xf6890b,
      emissiveIntensity: 0.48,
      roughness: 0.18,
      metalness: 0.22,
    }),
  );
}
