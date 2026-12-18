import * as T from 'three';
import { tau } from './sculpt.js';

// One reusable mesh handles both drifting blossoms and each planting burst.
export function petals(scene) {
  const stamp = new T.Object3D();
  const mesh = new T.InstancedMesh(new T.OctahedronGeometry(1),
    new T.MeshLambertMaterial(), 36);
  mesh.frustumCulled = false;
  scene.add(mesh);

  let burst;
  function scatter(tile, time) {
    burst = tile ? { tile, time } : null;
  }

  function draw(tree, time, reduced) {
    mesh.visible = !reduced;
    if (reduced) return;
    let count = 0;
    const t = time / 1000;
    function place(x, y, z, a, scale) {
      stamp.position.set(x, y, z);
      stamp.scale.set(scale, scale * 0.4, scale * 1.6);
      stamp.rotation.set(a, t + a, 2.8 * t + a);
      stamp.updateMatrix();
      mesh.setMatrixAt(count++, stamp.matrix);
    }
    if (tree) {
      for (let i = 0; i < 15; i++) {
        const phase = (t / (5 + i % 4) + i * 0.73) % 1;
        const x = tree.x + Math.sin(i * 5) + phase * (1.4 + i * 0.34);
        const y = 1.8 - 2.3 * phase + Math.sin(t * 1.53 + i) * 0.32;
        const z = tree.z + Math.cos(i * 0.76 + t * 0.45) + phase * (i % 2 ? 3.5 : -2);
        place(x, y, z, i + t * 1.57, 0.055 * Math.sin(phase * Math.PI));
      }
    }
    if (burst) {
      const phase = Math.max(0, (time - burst.time) / 800);
      if (phase >= 1) burst = null;
      else {
        for (let i = 0; i < 21; i++) {
          const angle = i * tau / 21, radius = (0.69 + (i % 5) * 0.27) * phase;
          const x = burst.tile.x + radius * Math.cos(angle);
          const y = 0.52 + Math.sin(phase * Math.PI) * (0.6 + (i % 4) * 0.38);
          const z = burst.tile.z + radius * Math.sin(angle);
          place(x, y, z, i + phase * tau, Math.sin(phase * Math.PI) * 0.085);
        }
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { draw, scatter, color: mesh.material.color };
}
