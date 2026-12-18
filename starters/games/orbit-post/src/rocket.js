// A small transparent Three.js layer over the 2D flight board. A centered
// pivot lets a new GLB fly without changing the route or its collision size.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import hero from '../assets/hero.glb';

export async function makeRocket(canvas) {
  const manager = new T.LoadingManager().setURLModifier((url) => {
    if (!/^(blob:|data:)/.test(url)) throw new Error('Use a standalone GLB.');
    return url;
  });
  const { scene: model } = await new GLTFLoader(manager).parseAsync(hero.buffer, '');
  const scene = new T.Scene();
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(320, 320, false);
  const camera = new T.OrthographicCamera(-0.66, 0.66, 0.66, -0.66, 0.1, 10);
  camera.position.z = 4;
  const bounds = new T.Box3().setFromObject(model);
  const size = bounds.getSize(new T.Vector3());
  const length = Math.max(size.x, size.y, size.z);
  if (!(length > 0 && isFinite(length))) throw new Error('No rocket mesh found.');
  const pivot = new T.Group();
  pivot.scale.setScalar(1 / length);
  model.position.sub(bounds.getCenter(new T.Vector3()));
  model.traverse((o) => {
    if (o.isLight) o.visible = false;
  });
  pivot.add(model);
  const light = new T.DirectionalLight(0xffedd5, 2.45);
  light.position.set(-2, 3, 3);
  const rim = new T.DirectionalLight(0x4fffe6, 3.5);
  rim.position.set(0, -2, -3);
  scene.add(new T.HemisphereLight(0xffffff, 0xffdadf, 1.75), light, rim, pivot);

  return (x, y, diameter, heading, t) => {
    const side = diameter * 1.32;
    canvas.style.width = canvas.style.height = side + 'px';
    canvas.style.transform = 'translate(' + (x - side / 2) + 'px,' + (y - side / 2) + 'px)';
    // The nose of the included rocket points along local +Y.
    pivot.rotation.set(0.07, 0.42 * Math.sin(t * 2.8), -heading - Math.PI / 2, 'ZXY');
    renderer.render(scene, camera);
  };
}
