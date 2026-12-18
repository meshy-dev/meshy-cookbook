// Static scenery. The rules know only about the eight sides of the deck.
import * as THREE from 'three';

function paint(width, height, draw) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  draw(surface.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function path(ctx, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
}

function corners(deck, inset = 0) {
  const x = deck.width / 2 - inset;
  const z = deck.depth / 2 - inset;
  const c = deck.cut - inset * 0.586;
  return [[-x + c, -z], [x - c, -z], [x, -z + c], [x, z - c],
    [x - c, z], [-x + c, z], [-x, z - c], [-x, -z + c]];
}

function floorMap(deck) {
  const { width, depth } = deck;
  const scale = Math.min(90, 2048 / Math.max(width, depth));
  return paint(Math.round(width * scale), Math.round(depth * scale), (ctx, w, h) => {
    ctx.translate(w / 2, h / 2);
    ctx.scale(w / width, h / depth);
    const grad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, Math.max(width, depth) / 1.85);
    grad.addColorStop(0, '#23386a');
    grad.addColorStop(0.6, '#192751');
    grad.addColorStop(1, '#11183e');
    ctx.fillStyle = grad;
    ctx.fillRect(-width / 2, -depth / 2, width, depth);

    // Recessed, chamfered metal panels and tiny lit junctions.
    for (let x = -14; x < 14; x += 2) for (let y = -14; y < 14; y += 2) {
      path(ctx, [[x + 0.14, y], [x + 2, y], [x + 2, y + 1.86],
        [x + 1.86, y + 2], [x, y + 2], [x, y + 0.14]]);
      ctx.lineWidth = 0.035;
      ctx.strokeStyle = '#0b1734';
      ctx.stroke();
      ctx.fillStyle = '#ffffff06';
      if ((x + y) % 4 === 0) ctx.fill();
      ctx.fillStyle = '#688bcd53';
      ctx.fillRect(x + 0.22, y + 0.04, 0.36, 0.02);
      ctx.fillRect(x + 0.11, y + 0.16, 0.045, 0.045);
      ctx.fillRect(x + 1.83, y + 1.83, 0.045, 0.045);
      ctx.fillStyle = '#6fe1ff7b';
      ctx.fillRect(x - 0.07, y - 0.015, 0.14, 0.03);
      ctx.fillRect(x - 0.015, y - 0.07, 0.03, 0.14);
    }

    // The four corner rails cast blue light across the launch deck.
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      ctx.save();
      ctx.scale(a, b);
      ctx.translate(-width / 2, -depth / 2);
      const wash = ctx.createRadialGradient(1.1, 1.1, 0.5, 1.1, 1.1, 6.5);
      wash.addColorStop(0, '#009dff88');
      wash.addColorStop(1, '#397bff00');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, 8, 8);
      ctx.lineWidth = 0.035;
      ctx.strokeStyle = '#5dceff80';
      ctx.beginPath();
      for (const [x, y] of [[1.2, 4.5], [1.2, 2.6], [2.6, 1.2], [4.5, 1.2]]) ctx.lineTo(x, y);
      ctx.stroke();
      for (let n = 0; n < 3; n++) {
        const x = 1.2 + 0.27 * n, y = 1.76 - 0.27 * n;
        ctx.fillStyle = '#83e4ff9c';
        path(ctx, [[x, y + 0.24], [x + 0.16, y + 0.08], [x + 0.31, y + 0.23], [x + 0.15, y + 0.39]]);
        ctx.fill();
      }
      ctx.restore();
    }

    // Concentric launch markings, with an ECG motif at the center.
    for (const [radius, size, dash] of [[3.2, 0.04, []], [3, 0.12, [0.45, 0.15]], [2.35, 0.025, []]]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.setLineDash(dash);
      ctx.lineWidth = size;
      ctx.strokeStyle = '#6bd9ff4d';
      ctx.stroke();
    }
    ctx.strokeStyle = '#72dcff44';
    ctx.lineWidth = 0.13;
    ctx.beginPath();
    for (const [x, y] of [[-1.65, 0], [-0.86, 0], [-0.39, -0.89], [0.21, 0.95], [0.65, 0], [1.65, 0]]) ctx.lineTo(x, y);
    ctx.stroke();

    for (const [inset, size, color, dash] of [
      [0.21, 0.48, '#070d26', []], [0.55, 0.035, '#5067a2', []],
      [0.8, 0.04, '#5693c9aa', [0.19, 0.15]], [0.18, 0.065, '#30eaff', []],
      [0.18, 0.13, '#9affff', [0.65, 4.2]],
    ]) {
      path(ctx, corners(deck, inset));
      ctx.setLineDash(dash);
      ctx.lineWidth = size;
      ctx.strokeStyle = color;
      ctx.shadowColor = '#00cfff';
      ctx.shadowBlur = inset === 0.18 ? 0.48 * scale : 0;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    // Inward arrows at the four entrances.
    for (const side of [0, 1, 2, 3]) {
      ctx.save();
      ctx.rotate(side * Math.PI / 2);
      ctx.translate(0, -(side % 2 ? width : depth) / 2);
      ctx.fillStyle = '#3edcfc91';
      for (const y of [1.05, 1.35]) {
        path(ctx, [[-0.48, y], [0, y + 0.2], [0.48, y], [0.48, y + 0.13], [0, y + 0.33], [-0.48, y + 0.13]]);
        ctx.fill();
      }
      ctx.restore();
    }
  });
}

export function platform(deck) {
  const group = new THREE.Group();
  function slab(inset, y, height, material) {
    const shape = new THREE.Shape(corners(deck, inset).map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, position.getX(i) / deck.width + 0.5, position.getY(i) / deck.depth + 0.5);
    }
    const mesh = new THREE.Mesh(geo, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    group.add(mesh);
  }
  const steel = new THREE.MeshStandardMaterial({ color: 0x334879, metalness: 0.34, roughness: 0.62 });
  slab(0.13, -1.25, 0.7, steel);
  slab(-0.10, -0.83, 0.19, new THREE.MeshBasicMaterial({ color: 0x3a64fb }));
  slab(-0.16, -0.67, 0.58, steel);
  slab(0, -0.1, 0.1, new THREE.MeshBasicMaterial({ map: floorMap(deck) }));

  const plate = new THREE.BoxGeometry();
  const light = new THREE.MeshBasicMaterial({ color: 0x7cffff });
  function rail(x, y, z, w, h, d, turn, material) {
    const mesh = new THREE.Mesh(plate, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.y = turn;
    group.add(mesh);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const x = a * (deck.width / 2 - deck.cut / 2 + 0.13);
    const z = b * (deck.depth / 2 - deck.cut / 2 + 0.13);
    const turn = a * b * Math.PI / 4;
    rail(x, -0.26, z, 3.3, 1.03, 0.55, turn, steel);
    rail(x, 0.27, z, 2.55, 0.05, 0.16, turn, light);
    rail(x + a * 0.2, -0.33, z + b * 0.2, 1.9, 0.13, 0.06, turn, light);
  }
  return group;
}

// Stacks of buildings, drawn in batches so the skyline costs only a few draw calls.
export function city() {
  const group = new THREE.Group();
  group.rotation.y = -0.47;
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const windows = paint(128, 512, ctx => {
    ctx.fillStyle = '#131841';
    ctx.fillRect(0, 0, 128, 512);
    for (let y = 9; y < 512; y += 11) {
      const color = random() > 0.83 ? '#eb6ecf' : '#519ffd';
      for (let x = 6; x < 123; x += 9) {
        ctx.fillStyle = random() < 0.23 ? color : '#323c78';
        ctx.fillRect(x, y, 6, 4);
      }
    }
  });
  const side = new THREE.MeshBasicMaterial({ map: windows });
  const roof = new THREE.MeshStandardMaterial({ color: 0x242c5c });
  const cube = new THREE.BoxGeometry();
  const blocks = new THREE.InstancedMesh(cube, [side, side, roof, roof, side, side], 625);
  const tops = new THREE.InstancedMesh(cube, roof, 625);
  const ads = new THREE.InstancedMesh(cube, new THREE.MeshBasicMaterial(), 625);
  const matrix = new THREE.Matrix4();
  const colors = [0x7081fb, 0xa550db, 0x386ce7, 0x3accfa, 0xf3319e];
  let i = 0;
  for (let row = -12; row <= 12; row++) for (let col = -12; col <= 12; col++) {
    const x = col * 3.2, z = row * 3.2, y = -2 - random() * 11.5;
    const w = 1.4 + random() * 1.25, d = 1.1 + random() * 1.45;
    blocks.setMatrixAt(i, matrix.makeScale(w, 16, d).setPosition(x, y - 8, z));
    tops.setMatrixAt(i, matrix.makeScale(w * 0.66, 0.45, d * 0.7).setPosition(x, y + 0.2, z));
    ads.setMatrixAt(i, matrix.makeScale(w * 0.8, 0.16, 0.1).setPosition(x, y - 0.07, z + d / 2));
    ads.setColorAt(i, new THREE.Color(colors[Math.floor(random() * colors.length)]));
    i++;
  }
  group.add(blocks, tops, ads);
  return group;
}
