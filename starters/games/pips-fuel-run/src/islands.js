import * as T from 'three';
import { TAU, randomStream } from './sky.js';

// Bake each little island into two draws. This keeps the hand-placed pebbles,
// blades of grass, crystals, hazard stripes and lights cheap to render.
class Kit {
  constructor() {
    this.solid = { positions: [], colors: [] };
    this.lamps = { positions: [], colors: [] };
  }
  tri(a, b, c, color, lit = false) {
    const batch = lit ? this.lamps : this.solid;
    const rgb = new T.Color(color).toArray();
    batch.positions.push(...a, ...b, ...c);
    batch.colors.push(...rgb, ...rgb, ...rgb);
  }
  add(g, color, x, y, z, rx = 0, ry = 0, rz = 0, lit = false) {
    const geo = g.index ? g.toNonIndexed() : g;
    geo.rotateX(rx);
    geo.rotateZ(rz);
    geo.rotateY(ry);
    geo.translate(x, y, z);
    const batch = lit ? this.lamps : this.solid;
    const rgb = new T.Color(color).toArray();
    for (const v of geo.attributes.position.array) batch.positions.push(v);
    for (let i = 0; i < geo.attributes.position.count; i++) batch.colors.push(...rgb);
    if (g !== geo) geo.dispose();
    g.dispose();
  }
  box(w, h, d, color, x, y, z, ry = 0, rz = 0, lit = false) {
    this.add(new T.BoxGeometry(w, h, d), color, x, y, z, 0, ry, rz, lit);
  }
  disc(top, bottom, h, color, y, n = 32, lit = false, x = 0, z = 0) {
    this.add(new T.CylinderGeometry(top, bottom, h, n), color, x, y, z, 0, 0, 0, lit);
  }
  rim(radius, thick, y, color, lit = true, x = 0, z = 0) {
    this.add(new T.TorusGeometry(radius, thick, 6, 56), color, x, y, z, Math.PI / 2, 0, 0, lit);
  }
  rock(size, x, y, z, color, rz = 0) {
    this.add(
      new T.DodecahedronGeometry(size, 0).scale(1, 0.83, 0.89),
      color,
      x,
      y,
      z,
      0.32,
      x * 14,
      rz
    );
  }
  crystal(x, y, z, len, lean, palette) {
    const at = (a, b, c) => [x + a + lean * b, y + b, z + c],
      teal = palette === 1;
    const colors = teal
      ? [0x14e4ed, 0x5bffff, 0x22b5e2, 0x2972df]
      : [0xfa7fe4, 0xffbff3, 0xcb63fe, 0x9330c9];
    for (let i = 0; i < 5; i++) {
      const point = (k, t) =>
        at(Math.cos((k * TAU) / 5) * len * 0.198, t, Math.sin((k * TAU) / 5) * len * 0.198);
      const a = point(i, -0.03),
        b = point(i + 1, -0.03),
        c = point(i, len * 0.74),
        d = point(i + 1, len * 0.74);
      this.tri(a, c, b, colors[(i + 2) % 4]);
      this.tri(b, c, d, colors[(i + 2) % 4]);
      this.tri(c, at(0, len, 0), d, colors[(i + 1) % 3], true);
    }
  }
  done() {
    const root = new T.Group();
    for (const part of [this.solid, this.lamps]) {
      if (!part.positions.length) continue;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(part.positions, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(part.colors, 3));
      g.computeVertexNormals();
      const common = { vertexColors: true, side: T.DoubleSide };
      const m =
        part === this.solid
          ? new T.MeshStandardMaterial({ ...common, flatShading: true, roughness: 0.82 })
          : new T.MeshBasicMaterial(common);
      root.add(new T.Mesh(g, m));
    }
    return root;
  }
}

function cliff(kit, rand, R, launch) {
  const N = launch ? 27 : 19;
  const colors = [
    [0x43c6ab, 0x56d0ac, 0x68ddaf, 0x3ebca0, 0x45c3ac],
    [0x28a999, 0x237d89, 0x27828a, 0x30aba2, 0x42bb9c],
    [0x42617c, 0x2a5872, 0x334d70, 0x54769a, 0x295976],
    [0x64527f, 0x615384, 0x443e66, 0x625487, 0x544d80],
    [0x463f72, 0x484471, 0x383565, 0x363265, 0x56517b],
    [0x29294f, 0x383261, 0x463969, 0x30325d, 0x3f386a],
    [0x292650, 0x242046, 0x2f2453, 0x38305b, 0x352c5c],
  ];
  const at = Array.from({ length: N }, (_, i) => ({
    a: (TAU * (i + rand() * 0.24)) / N,
    r: 0.91 + 0.14 * rand(),
  }));
  const h = launch ? 1.35 : 1;
  const ring = (size, y, jitter, rough, off) =>
    at.map(({ a, r }) => {
      const v = size * R * r * (1 + rough * (rand() - 0.5));
      return [Math.cos(a + off) * v, (y - jitter * rand()) * h, Math.sin(a + off) * v * 0.79];
    });
  const rows = [
    ring(0.57, 0.005, 0.005, 0.03, 0),
    ring(0.94, 0.02, 0.04, 0.04, 0),
    ring(1, -0.04, 0.09, 0.05, 0.02),
    ring(0.965, -0.14, 0.12, 0.12, 0),
    ring(0.94, -0.29, 0.2, 0.15, 0.04),
    ring(0.695, -0.48, 0.34, 0.27, -0.08),
    ring(0.34, -0.77, 0.3, 0.53, 0.14),
    ring(0.062, -1.15, 0.06, 0.16, 0.23),
  ];
  const color = (k) => colors[k][Math.floor(rand() * colors[k].length)];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    kit.tri([0, 0, 0], rows[0][j], rows[0][i], color(0));
    for (let k = 0; k < rows.length - 1; k++) {
      const a = rows[k][i],
        b = rows[k][j],
        c = rows[k + 1][i],
        d = rows[k + 1][j];
      kit.tri(a, b, d, color(k));
      kit.tri(a, d, c, color(k));
    }
    kit.tri(rows.at(-1)[i], rows.at(-1)[j], [0, -1.28 * h, 0], color(6));
    if (i % 2 === 0) {
      const [x, y, z] = rows[4][i];
      const s = rand() * 0.16 + 0.064;
      kit.rock(s, x * 0.91, y - 0.07, z * 0.91, 0x514a77);
    }
  }
  for (let i = 0; i < (launch ? 62 : 30); i++) {
    const a = rand() * TAU,
      r = (0.65 + rand() * 0.22) * R,
      x = r * Math.cos(a),
      z = r * 0.79 * Math.sin(a);
    if (launch && z > 0 && Math.abs(x) < 1.1) continue;
    const color = rand() < 0.55 ? 0x218881 : 0x53c5a0;
    kit.rock(0.022 + rand() * 0.073, x, 0.026, z, color);
    if (i % 3 === 0)
      for (let j = 0; j < 3; j++) {
        const lean = rand() - 0.5;
        kit.add(
          new T.ConeGeometry(0.039, 0.09 + rand() * 0.19, 4),
          [0x35bf8c, 0x9de17e, 0x228c83][j],
          x + lean * 0.13,
          0.055,
          z,
          0,
          0,
          lean
        );
      }
  }
}

function pad(kit, launch) {
  const s = launch ? 1.24 : 0.55;
  kit.disc(s * 0.96, s, 0.11, 0x252e50, 0.066, 16);
  kit.disc(s, s * 0.96, 0.062, 0x62799b, 0.139, 16);
  kit.disc(s * 0.91, s * 0.94, 0.046, 0x304164, 0.18, 32);
  kit.rim(s * 0.84, 0.016, 0.203, 0xbccedb);
  kit.rim(s * 0.68, 0.014, 0.205, launch ? 0xfac760 : 0x52f9e8);
  kit.disc(s * 0.59, s * 0.59, 0.01, 0x243954, 0.205);
  const n = launch ? 24 : 12;
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n;
    kit.box(
      s * 0.115,
      0.009,
      s * 0.047,
      launch ? 0xffc152 : 0xb9edec,
      s * 0.763 * Math.sin(a),
      0.207,
      s * 0.763 * Math.cos(a),
      a,
      0,
      true
    );
    if (i % 3 === 0)
      kit.box(
        0.09,
        0.042,
        0.025,
        0xa5f6ff,
        s * 0.986 * Math.sin(a),
        0.14,
        s * 0.986 * Math.cos(a),
        a,
        0,
        true
      );
  }
}

export function island(index) {
  const launch = index === 3,
    kit = new Kit(),
    rand = randomStream(5771 + index * 97);
  const R = launch ? 2.06 : 1.14;
  cliff(kit, rand, R, launch);
  pad(kit, launch);
  const side = index % 2 === 0 ? -1 : 1;
  for (const sign of [-1, 1]) {
    const x = sign * R * 0.7,
      z = sign === side ? -0.16 : 0.09;
    kit.rock(0.163, x, 0.08, z, 0x346078);
    kit.rock(0.112, x + 0.13, 0.07, z + 0.02, 0x5c6186);
    if (launch && sign === -1) continue;
    const height = (side === sign ? 0.62 : 0.29) * (launch ? 0.76 : 1);
    const p = (index + (sign === side ? 1 : 0)) % 2;
    kit.crystal(x, 0.1, z, height, 0.21 * sign, p);
    kit.crystal(x + sign * 0.11, 0.06, z + 0.073, height * 0.59, 0.54 * sign, p);
    kit.crystal(x - sign * 0.082, 0.08, z + 0.11, height * 0.48, -0.25 * sign, p);
  }
  if (launch) {
    // Painted fins on the landing deck, two beacons and a windsock.
    for (const sign of [-1, 1]) {
      const x = sign * 1.16,
        z = 0.64;
      kit.disc(0.1, 0.14, 0.15, 0x2b3655, 0.105, 8, false, x, z);
      kit.disc(0.044, 0.057, 0.3, 0xc9cad3, 0.24, 8, false, x, z);
      kit.disc(0.072, 0.072, 0.1, 0xff7956, 0.42, 10, true, x, z);
      kit.disc(0.064, 0.073, 0.026, 0xffdf9b, 0.48, 10, true, x, z);
    }
    kit.disc(0.105, 0.14, 0.18, 0x304668, 0.095, 8, false, -1.46, -0.13);
    kit.disc(0.022, 0.033, 0.9, 0xe9e8dd, 0.55, 8, false, -1.46, -0.13);
    kit.rock(0.055, -1.46, 1, -0.13, 0xffb948);
    kit.tri([-1.46, 0.94, -0.12], [-1.46, 0.65, -0.12], [-1.94, 0.805, -0.11], 0xff5840, true);
    kit.tri([-1.56, 0.905, -0.115], [-1.56, 0.69, -0.115], [-1.64, 0.73, -0.115], 0xffedd1, true);
    kit.tri([-1.64, 0.73, -0.115], [-1.64, 0.88, -0.115], [-1.56, 0.905, -0.115], 0xffedd1, true);
  }
  // Pebbles floating off the edges are cosmetic. They're never colliders.
  for (let i = 0; i < 8; i++) {
    const dir = rand() > 0.5 ? 1 : -1;
    const x = (0.31 + rand() * 0.75) * R * dir;
    kit.rock(
      0.024 + rand() * 0.103,
      x,
      -(0.7 + rand() * 0.61) * (launch ? 1.33 : 1),
      rand() * 0.52,
      rand() < 0.5 ? 0x504676 : 0x655c8c
    );
  }
  const group = kit.done();
  group.rotation.set(0.395, 0, 0);
  return group;
}

export function cell() {
  const k = new Kit();
  const steel = 0x243155,
    light = 0xcee5f8;
  // Bright glass core with a darker edge and a soft vertical glint.
  for (let n = 0; n < 32; n++) {
    const p = (i, y) => [0.209 * Math.sin((i * TAU) / 32), y, 0.209 * Math.cos((i * TAU) / 32)];
    const angle = ((n + 0.5) * TAU) / 32;
    const color = new T.Color(0x09a69d).lerp(
      new T.Color(0x5bffd1),
      0.08 + 0.92 * Math.max(0, Math.cos(angle + 0.24)) ** 1.7
    );
    k.tri(p(n, -0.24), p(n + 1, -0.24), p(n, 0.24), color, true);
    k.tri(p(n, 0.24), p(n + 1, -0.24), p(n + 1, 0.24), color, true);
  }
  k.disc(0.1, 0.099, 0.085, 0xdde5eb, 0.39, 14);
  for (const s of [1, -1]) {
    k.disc(0.225, 0.225, 0.091, steel, 0.258 * s, 18);
    k.disc(0.245, 0.245, 0.082, light, 0.309 * s, 18);
    k.disc(0.221, 0.221, 0.04, s === 1 ? 0xffec99 : 0x52e9da, 0.355 * s, 16, true);
    k.disc(0.223, 0.223, 0.023, 0xb5fff3, 0.207 * s, 24, true);
    for (const x of [-1, 1]) k.box(0.034, 0.096, 0.031, 0x434e73, x * 0.124, 0.31 * s, 0.193, 0);
  }
  k.box(0.033, 0.38, 0.012, 0xd2ffe8, -0.156, 0, 0.147, -0.76, 0, true);
  const bolt = new T.Shape();
  bolt.moveTo(0.04, 0.203);
  bolt.lineTo(-0.119, -0.027);
  bolt.lineTo(-0.025, -0.027);
  bolt.lineTo(-0.053, -0.205);
  bolt.lineTo(0.124, 0.046);
  bolt.lineTo(0.028, 0.046);
  bolt.lineTo(0.074, 0.203);
  bolt.closePath();
  k.add(new T.ShapeGeometry(bolt), 0x084e58, 0, 0, 0.215, 0, 0, 0, true);
  return k.done();
}
export function asteroid() {
  const kit = new Kit();
  kit.rock(1, 0, 0, 0, 0x494376);
  kit.rock(0.61, 0.64, -0.12, 0.06, 0x554c87);
  kit.rock(0.23, -0.48, 0.21, 0.6, 0x615888);
  kit.rock(0.2, -1.29, -0.34, 0.1, 0x4a4071);
  kit.rock(0.08, -1.48, -0.68, 0.1, 0x393560);
  return kit.done();
}
