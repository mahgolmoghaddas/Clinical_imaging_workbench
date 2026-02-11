import * as THREE from "three";

export type Viewer = {
  resize: () => void;
  dispose: () => void;
};

export function createViewer(canvas: HTMLCanvasElement): Viewer {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.MeshBasicMaterial({ color: 0x22cc88 }); 
  const quad = new THREE.Mesh(geometry, material);
  scene.add(quad);

  let raf = 0;

  const render = () => {
    renderer.render(scene, camera);
    raf = requestAnimationFrame(render);
  };
  render();

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    renderer.setSize(clientWidth, clientHeight, false);
  };

  // initial sizing
  resize();

  const dispose = () => {
    cancelAnimationFrame(raf);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };

  return { resize, dispose };
}
