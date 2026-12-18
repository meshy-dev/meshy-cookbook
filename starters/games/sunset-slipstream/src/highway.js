import * as THREE from 'three';
import { roadX, bend, tuning } from './course.js';

// Colors are painted directly onto triangles. One draw call per stretch of scenery.
function scenery() {
  const positions = [], colors = [];
  const ink = new THREE.Color();
  function triangle(color, a, b, c) {
    positions.push(...a, ...b, ...c);
    ink.set(color);
    for (let i = 0; i < 3; i++) colors.push(ink.r, ink.g, ink.b);
  }
  function quad(color, a, b, c, d) {
    triangle(color, a, b, c);
    triangle(color, a, c, d);
  }
  function mesh(material) {
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return new THREE.Mesh(shape, material);
  }
  return { triangle, quad, mesh };
}

// Position relative to the road. Positive distance points toward negative world Z.
const point = (d, x, y) => [roadX(d) + x, y, -d];
const edge = tuning.halfRoad;

// Generate the asphalt with lane dashes, reflective paint and streaks of sunset.
function roadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  const paint = ctx.createLinearGradient(0, 0, 1024, 0);
  ['#252241', '#392966', '#44326f', '#543d74', '#754575', '#583c72', '#3b315f', '#252241']
    .forEach((color, i) => paint.addColorStop(i / 7, color));
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 1024, 2048);
  let seed = 7421;
  const rand = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  for (let i = 0; i < 690; i++) {
    ctx.fillStyle = i % 2 ? '#f8acbf08' : '#140f2e10';
    ctx.fillRect(rand() * 1024, rand() * 2048, 1 + rand() * 3, 20 + rand() * 370);
  }
  for (const sign of [-1, 1]) {
    const line = 512 * (1 + sign * tuning.lane * 0.5 / edge);
    ctx.fillStyle = '#ffdcc7';
    for (let y = 0; y < 2048; y += 512) ctx.fillRect(line - 6, y, 12, 224);
    const border = sign === 1 ? 981 : 0;
    for (let y = 0; y < 2048; y += 128) {
      ctx.fillStyle = y % 256 ? '#ff4f74' : '#ffd3c4';
      ctx.fillRect(border, y, 43, 128);
    }
    ctx.fillStyle = '#ffeacd';
    ctx.fillRect(512 + sign * 454 - 4, 0, 8, 2048);
    ctx.fillStyle = '#241837';
    ctx.fillRect(512 + sign * 442 - 2, 0, 4, 2048);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function surface(start, end, material) {
  const vertices = [], uv = [], index = [];
  for (let d = start; d <= end; d += 2) {
    const i = vertices.length / 3;
    vertices.push(...point(d, -edge, 0), ...point(d, edge, 0));
    uv.push(0, d / 28, 1, d / 28);
    if (d < end) index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  shape.setIndex(index);
  return new THREE.Mesh(shape, material);
}

function railing(batch, d, side) {
  function strip(color, x0, y0, x1, y1, length = 2) {
    const a = side * (edge + x0), b = side * (edge + x1);
    batch.quad(color, point(d, a, y0), point(d, b, y1),
      point(d + length, b, y1), point(d + length, a, y0));
  }
  strip('#22193e', 0, 0, 0, 0.65);
  strip('#3c275f', 0, 0.65, 1.3, 0.65);
  strip('#ff5f96', -0.01, 0.43, -0.01, 0.53);
  strip('#ffb190', -0.02, 0.64, 0.21, 0.65);
  if (d % 6 === 0) {
    strip('#ffc679', -0.035, 0.24, -0.035, 0.55, 0.37);
    strip('#301947', 0.04, 0.65, 0.04, 1.07, 0.27);
    strip('#ffc679', 0.02, 1.08, 0.02, 1.22, 0.29);
  }
}

// A leaning trunk and split, folded fronds, with a warm edge facing the sun.
function palm(batch, d, side, height) {
  const x = roadX(d) + side * (edge + 1.06);
  const trunk = (u, w) => [x + side * (0.72 * u - 1.6 * u * u) + w, 0.42 + u * height, -d];
  for (let i = 0; i < 7; i++) {
    const u = i / 7, v = (i + 1) / 7;
    const a = 0.21 - 0.08 * u, b = 0.21 - 0.08 * v;
    batch.quad(i % 2 ? '#331841' : '#3c1c49', trunk(u, -a), trunk(u, a), trunk(v, b), trunk(v, -b));
    batch.quad('#a04062', trunk(u, a * 0.56), trunk(u, a), trunk(v, b), trunk(v, b * 0.56));
  }
  const [cx, cy, cz] = trunk(1, 0);
  for (let i = 0; i < 11; i++) {
    const angle = i * 2.4 + d;
    const size = (0.41 + Math.cos(i) * 0.08) * height;
    const rise = i % 3 === 0 ? 0.51 : i % 3 === 1 ? 0.13 : -0.27;
    const leaf = (t, offset) => [
      cx + size * (Math.cos(angle) * t - Math.sin(angle) * offset),
      cy + size * (t * rise + 0.96 * t * (1 - t) - Math.abs(offset) * 0.85),
      cz + size * (Math.sin(angle) * t + Math.cos(angle) * offset),
    ];
    for (let j = 0; j < 5; j++) {
      const u = j / 5, v = (j + 1) / 5;
      for (const k of [-1, 1]) {
        const width = 0.167 * k * Math.sin((u + 0.1) * Math.PI);
        const color = k < 0 ? '#251b44' : rise > 0 ? '#713265' : '#472152';
        batch.quad(color, leaf(u, 0), leaf(u + 0.11, width), leaf(v + 0.055, width * 0.72), leaf(v, 0));
      }
    }
  }
}

function sign(batch, d, side) {
  const at = (x, y, front = 0) => [roadX(d) + side * (edge + 0.83 + x), y, front - d];
  batch.quad('#392448', at(-0.09, 0), at(0.09, 0), at(0.09, 2), at(-0.09, 2));
  batch.quad('#231c46', at(-1, 1.55), at(1, 1.55), at(1, 2.92), at(-1, 2.92));
  batch.quad('#fc926c', at(-1, 2.92), at(1, 2.92), at(1, 3), at(-1, 3));
  for (const x of [-0.82, -0.03]) {
    for (const dir of [-1, 1]) {
      const y = 2.24 + dir * 0.52;
      batch.quad('#ffe271', at(x, 2.24, 0.05), at(x + 0.38, 2.24, 0.05), at(x + 0.88, y, 0.05), at(x + 0.5, y, 0.05));
    }
  }
}

export function addHighway(scene) {
  const pavement = new THREE.MeshBasicMaterial({ map: roadTexture() });
  const paint = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (let start = -20; start < tuning.length + 210; start += 100) {
    const end = start + 100;
    scene.add(surface(start, end, pavement));
    const batch = scenery();
    for (let d = start; d < end; d += 2) {
      for (const side of [-1, 1]) {
        railing(batch, d, side);
        if (d >= 0 && (d % 34 === (side < 0 ? 6 : 12) || d % 86 === (side < 0 ? 20 : 48))) {
          palm(batch, d, side, d === 6 ? 4.92 : 4.7 + 3.1 * Math.abs(Math.sin(d * 1.12)));
        } else if (d !== 42 && d % 14 === 0 && side * bend(d) < -0.006) {
          sign(batch, d, side);
        }
      }
    }
    scene.add(batch.mesh(paint));
  }
}
