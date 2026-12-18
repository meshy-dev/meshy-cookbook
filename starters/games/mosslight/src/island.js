// Static scenery. Everything on a path sits at y=0, so changes here need no rule changes.
import { randomSource, sculpture, tau } from './sculpt.js';
import { directions } from './puzzle.js';

export function island(board, garden, index) {
  const { put, finish } = sculpture();
  const random = randomSource(408 + index);
  const pick = colors => colors[Math.floor(random() * colors.length)];
  const scatter = amount => amount * (random() - 0.5);
  const green = () => pick(['#90ca59', '#68b360', '#48a468', '#aad959', '#deeb6e']);
  const moss = () => pick(['#8cc959', '#a2d656', '#82bf55']);
  const stone = () => pick(['#647d74', '#7f9283', '#6f8a79']);
  const tiles = board.tiles.filter(t => t.symbol !== ' ');
  const rocks = tiles.filter(t => t.symbol === '#');
  const tree = rocks.slice().sort((a, b) => a.x - b.x + (a.z - b.z) * 0.55)[0];
  const lamp = rocks.slice().sort((a, b) => b.x - a.x + (a.z - b.z) * 0.7)[0];

  function tuft(x, y, z, size) {
    for (let i = 0; i < 6; i++) {
      const angle = i * 2.4, h = size * (0.6 + random() * 0.5);
      put('leaf', green(), x + h * 0.22 * Math.sin(angle), y + h * 0.24,
        z + h * 0.22 * Math.cos(angle), h * 0.42, h, h * 0.34, 0.3 + random(), angle);
    }
  }

  function flowers(x, y, z) {
    for (let i = 0; i < 4; i++) {
      const xx = x + scatter(0.36), zz = z + scatter(0.36), h = 0.1 + random() * 0.12;
      put('stem', '#4d9557', xx, y + h / 2, zz, 0.021, h, 0.021);
      put('cloud', i % 2 ? garden.color : '#fff8cf', xx, y + h, zz, 0.12, 0.09, 0.12);
      put('ball', '#ffbd3d', xx, y + h + 0.033, zz, 0.06);
    }
  }

  function mushrooms(x, z) {
    for (const [offset, size] of [[0.19, 0.27], [-0.1, 0.43]]) {
      put('stem', '#fff5c9', x + offset, 0.32 + size * 0.35, z + offset, size * 0.4, size * 0.74, size * 0.4);
      put('ball', '#ed5543', x + offset, 0.32 + size * 0.77, z + offset, size, size * 0.55, size);
      for (let i = 0; i < 4; i++) put('stone', '#ffe1b5',
        x + offset + Math.sin(i * 1.72) * size * 0.25, 0.32 + size, z + offset + Math.cos(i * 1.72) * size * 0.25, size * 0.16);
    }
  }

  function vine(x, z, dx, dz) {
    const length = 3 + Math.floor(random() * 7);
    for (let i = 0; i < length; i++) {
      const bend = 0.06 * Math.sin(i * 1.6) + (i % 2 ? 0.045 : -0.045);
      const size = 0.24 - i * 0.012;
      put('stone', i % 2 ? '#77bd54' : '#44995c',
        x + dx * 0.05 + dz * bend, -0.17 - i * 0.108, z + dz * 0.05 + dx * bend,
        size, size * 1.24, size, 0, i, 0.5);
    }
  }

  function blossomTree(x, y, z) {
    const bark = '#835847';
    put('stem', bark, x, y + 0.40, z, 0.33, 0.87, 0.32, 0, 0, 0.19);
    put('stem', bark, x + 0.015, y + 0.91, z, 0.23, 0.59, 0.23, 0, 0, -0.44);
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5;
      const dx = Math.sin(a), dz = Math.cos(a);
      put('stem', bark, x + 0.24 * dx - 0.06, y + 0.77 + i * 0.05, z + 0.24 * dz,
        0.14, 0.75, 0.14, 0.97, a);
      put('stem', bark, x + 0.19 * dx, y + 0.04, z + 0.19 * dz, 0.14, 0.5, 0.14, 1.83, a);
    }
    for (let i = 0; i < 17; i++) {
      const r = Math.sqrt(i / 17), a = i * 2.4;
      const xx = x + Math.sin(a) * 0.81 * r, zz = z + Math.cos(a) * 0.69 * r;
      const yy = y + 1.55 - r * 0.45 + scatter(0.29);
      put('cloud', garden.color, xx, yy, zz, 0.98, 0.79, 0.96, i, i);
      if (i % 2 === 0) put('cloud', '#ffddb0', xx + 0.11, yy + 0.28, zz + 0.22, 0.24, 0.17, 0.26);
      for (let n = 0; n < 3; n++) {
        put('stone', n ? garden.color : '#ffe5bc', xx + scatter(0.74),
          yy + random() * 0.35, zz + scatter(0.74), 0.13 + random() * 0.23);
      }
    }
  }

  function lantern(x, y, z) {
    put('slab', '#708879', x, y + 0.09, z, 0.53, 0.16, 0.53);
    put('slab', '#526e69', x, y + 0.27, z, 0.31, 0.34, 0.31);
    put('slab', '#425d5c', x, y + 0.45, z, 0.56, 0.09, 0.56);
    put('glow-cube', '#ffdf6e', x, y + 0.7, z, 0.37, 0.44, 0.37);
    for (const dx of [-0.19, 0.19]) for (const dz of [-0.19, 0.19])
      put('cube', '#466459', x + dx, y + 0.7, z + dz, 0.055, 0.48, 0.055);
    put('roof', '#456d63', x, y + 1.03, z, 0.78, 0.27, 0.78);
    put('cloud', moss(), x, y + 1.17, z, 0.39, 0.14, 0.39);
    put('ball', '#e8a147', x, y + 1.25, z, 0.13, 0.21, 0.13);
  }

  function soil(x, z) {
    put('disk', '#987046', x, 0.022, z, 0.87, 0.065, 0.87);
    put('disk', '#644339', x, 0.062, z, 0.74, 0.04, 0.74);
    put('glow-circle', '#ffe568', x, 0.085, z, 0.78);
    for (let i = 0; i < 5; i++) {
      const a = tau * i / 5;
      put('glow-ball', '#ffcf40', x + Math.sin(a) * 0.143, 0.084, z + Math.cos(a) * 0.143,
        0.114, 0.023, 0.19, 0, a);
    }
    put('glow-disk', '#fff3a1', x, 0.09, z, 0.11, 0.023, 0.11);
  }

  for (const tile of tiles) {
    const { x, z, symbol } = tile;
    const depth = 0.51 + random() * 0.24;
    put('slab', stone(), x, -0.22 - depth / 2, z, 1, depth, 1);
    put('stone', '#4f7069', x, -0.74, z, 1.33, 0.76 + random() * 0.56, 1.42, 0, random());
    put('slab', '#498a53', x, -0.29, z, 1.015, 0.2, 1.015);
    put('slab', moss(), x, -0.19, z, 1.04, 0.19, 1.04);
    if (symbol === '#') {
      put('slab', stone(), x, -0.01, z, 0.95, 0.55, 0.95);
      put('slab', moss(), x, 0.24, z, 0.99, 0.19, 0.99);
      if (tile === tree) blossomTree(x - 0.27, 0.32, z - 0.02);
      else if (tile === lamp) lantern(x, 0.32, z);
      else if ((x + z * 2 + index) % 3 === 0) mushrooms(x, z);
      else {
        put('stone', stone(), x - 0.08, 0.4, z - 0.03, 0.66, 0.53, 0.68, 0.2, random());
        put('stone', moss(), x - 0.1, 0.55, z - 0.04, 0.55, 0.22, 0.55);
      }
      for (const side of [-1, 1]) tuft(x + 0.32 * side, 0.32, z + 0.29, 0.32 + random() * 0.17);
      flowers(x, 0.36, z + 0.33);
    } else {
      put('slab', pick(['#efd69c', '#f4dca9', '#ffe6ae', '#fbe1a3']), x, -0.101, z,
        0.96, 0.202, 0.96, 0, scatter(0.034));
      for (let i = 0; i < 4; i++)
        put('stone', '#debd86', x + scatter(0.77), 0.001, z + scatter(0.77), 0.036 + random() * 0.08, 0.003, 0.045);
      if (symbol === '+') soil(x, z);
    }

    for (const [dx, dz] of Object.values(directions)) {
      if (tiles.some(t => t.x === x + dx && t.z === z + dz)) continue;
      const xx = x + 0.54 * dx, zz = z + 0.54 * dz;
      put('stone', moss(), xx, -0.22, zz, 0.68 - Math.abs(dx) * 0.35, 0.34, 0.68 - Math.abs(dz) * 0.35);
      tuft(xx, -0.11, zz, 0.21 + random() * 0.21);
      if (random() < 0.53) flowers(xx, -0.12, zz);
      if (random() < 0.75) vine(xx, zz, dx, dz);
    }
  }
  const model = finish(true);
  model.userData.tree = tree;
  if (lamp && lamp !== tree) model.userData.lantern = { x: lamp.x, z: lamp.z };
  return model;
}
