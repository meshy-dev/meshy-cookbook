// Paint bright cutouts for roadside objects. Each kind shares one texture and mesh.
import * as THREE from 'three';
import { gates, barriers, roadX, tuning } from './course.js';

function sign(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.lineJoin = 'round';
  const path = (color, size, ...xy) => {
    ctx.beginPath();
    for (let i = 0; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1]);
    if (size) {
      ctx.lineWidth = size;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  };
  draw(ctx, path);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
}

function gate(ctx, path) {
  const arch = [120, 512, 120, 169, 212, 77, 556, 77, 648, 169, 648, 512];
  ctx.shadowBlur = 56;
  ctx.shadowColor = '#08fff2';
  path('#15fff5', 42, ...arch);
  ctx.shadowBlur = 0;
  path('#20194a', 48, ...arch);
  path('#00bfc1', 34, ...arch);
  path('#affff4', 13, ...arch);
  for (const x of [120, 648]) {
    path('#1b183d', 0, x - 47, 512, x - 25, 411, x + 25, 411, x + 47, 512);
    path('#00e2cc', 13, x - 25, 481, x + 25, 481);
    path('#a6fffc', 9, x - 19, 451, x + 19, 451);
  }
  path('#251548', 0, 271, 45, 497, 45, 474, 111, 294, 111);
  for (const x of [324, 384, 444]) path('#81fff5', 13, x - 22, 93, x, 65, x + 22, 93);
}

function pad(ctx, path) {
  const glow = ctx.createLinearGradient(0, 0, 0, 512);
  glow.addColorStop(0, '#43fffff0');
  glow.addColorStop(1, '#04e9ef00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);
  for (const y of [26, 172, 318]) {
    path('#3affe8', 0, 49, y + 93, 256, y, 463, y + 93, 463, y + 146,
      256, y + 53, 49, y + 146);
    path('#caffff', 14, 51, y + 93, 256, y + 7, 461, y + 93);
  }
}

function barrier(ctx, path) {
  path('#321b43', 0, 0, 256, 31, 72, 481, 72, 512, 256);
  path('#ff3d58', 0, 19, 215, 48, 95, 464, 95, 493, 215);
  for (let x = 32; x < 415; x += 88) {
    path('#ffcf6b', 0, x, 215, x + 49, 95, x + 90, 95, x + 41, 215);
  }
  for (const [color, size] of [['#2d173f', 93], ['#ff455a', 77]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(256, 98, size, 0, Math.PI * 2);
    ctx.fill();
  }
  path('#ffffdc', 22, 218, 60, 294, 136);
  path('#ffffdc', 22, 294, 60, 218, 136);
}

function finish(ctx) {
  ctx.fillStyle = '#251646';
  ctx.fillRect(0, 0, 1024, 155);
  for (let x = 0; x < 32; x++) {
    for (let y = 0; y < 4; y++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = '#fff2c4';
        ctx.fillRect(x * 32, y * 32, 32, 32);
      }
    }
  }
  ctx.fillStyle = '#251646';
  ctx.fillRect(249, 0, 526, 155);
  ctx.fillStyle = '#fff2c4';
  ctx.textAlign = 'center';
  ctx.font = 'italic 900 125px sans-serif';
  ctx.fillText('FINISH', 512, 115);
  for (const x of [0, 992]) {
    ctx.fillRect(x, 144, 32, 368);
  }
}

export function addMarkers(scene) {
  const markers = [];
  const arch = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.8), sign(768, 512, gate));
  const arrows = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 5), sign(512, 512, pad));
  const block = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.56), sign(512, 256, barrier));

  function place(template, d, lane, y) {
    const mesh = template.clone();
    mesh.position.set(roadX(d) + lane * tuning.lane, y, -d);
    scene.add(mesh);
    markers.push({ d, mesh });
    return mesh;
  }

  for (const [d, lane] of gates) {
    place(arch, d, lane, 2.4);
    const stripe = place(arrows, d, lane, 0.03);
    stripe.position.z += 2.5;
    stripe.rotation.x = -Math.PI / 2;
    stripe.rotation.z = Math.atan((roadX(d) - roadX(d - 5)) / -5);
    stripe.position.x += (roadX(d - 5) - roadX(d)) / 2;
  }
  for (const [d, lane] of barriers) place(block, d, lane, 0.78);
  const end = new THREE.Mesh(new THREE.PlaneGeometry(14.3, 7.15), sign(1024, 512, finish));
  place(end, tuning.length, 0, 3.575);

  // Hide crossed markers before they could block the chase camera.
  return distance => {
    for (const { d, mesh } of markers) mesh.visible = d > distance && d < distance + 188;
  };
}
