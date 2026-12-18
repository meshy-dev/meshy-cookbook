// Reuse geometry and draw each group of similar garden details in one GPU call.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const shapes = {
  slab: new RoundedBoxGeometry(1, 1, 1, 1, 0.105),
  cube: new T.BoxGeometry(),
  stone: new T.IcosahedronGeometry(0.5, 0),
  leaf: new T.OctahedronGeometry(0.5),
  cloud: new T.DodecahedronGeometry(0.5, 0),
  ball: new T.SphereGeometry(0.5, 16, 10),
  stem: new T.CylinderGeometry(0.4, 0.5, 1, 8),
  disk: new T.CylinderGeometry(0.5, 0.5, 1, 32),
  cone: new T.CylinderGeometry(0.12, 0.5, 1, 12),
  roof: new T.CylinderGeometry(0.16, 0.65, 1, 4, 1, false, Math.PI / 4),
  circle: new T.TorusGeometry(0.46, 0.04, 6, 36).rotateX(Math.PI / 2),
};
const lit = new T.MeshLambertMaterial();
const glow = new T.MeshBasicMaterial();

export function sculpture() {
  const batches = new Map();
  const stamp = new T.Object3D();

  function put(shape, color, x, y, z, w, h = w, d = w, pitch = 0, yaw = 0, roll = 0) {
    stamp.position.set(x, y, z);
    stamp.rotation.set(pitch, yaw, roll, 'YXZ');
    stamp.scale.set(w, h, d);
    stamp.updateMatrix();
    if (!batches.has(shape)) batches.set(shape, []);
    batches.get(shape).push([stamp.matrix.clone(), new T.Color(color)]);
  }

  function finish(shadows = false) {
    const group = new T.Group();
    for (const [shape, copies] of batches) {
      const light = shape.startsWith('glow');
      const mesh = new T.InstancedMesh(shapes[shape.replace('glow-', '')], light ? glow : lit, copies.length);
      copies.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.castShadow = mesh.receiveShadow = shadows && !light;
      group.add(mesh);
    }
    return group;
  }
  return { put, finish };
}

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export const tau = Math.PI * 2;
