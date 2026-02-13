import * as THREE from "three";

export type Viewer = {
  resize: () => void;
  dispose: () => void;
  loadSyntheticStack: (count: number) => void;
  setSlice: (index: number) => void;
  getSliceCount: () => number;
  getSliceIndex: () => number;
  setWindowLevel: (window: number, level: number) => void;
  getWindowLevel: () => { window: number; level: number };
};

type CacheEntry = { texture: THREE.Texture; lastUsed: number };


export function createViewer(canvas: HTMLCanvasElement): Viewer {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0xff00ff, 1);


  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
  camera.position.z = 1;
  camera.updateProjectionMatrix();


  const geometry = new THREE.PlaneGeometry(2, 2);
  const uniforms = {
    uTex: { value: null as THREE.Texture | null },
    uWindow: { value: 0.5 }, // contrast-ish
    uLevel: { value: 0.5 },  // brightness-ish
  };
  
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uTex;
      uniform float uWindow;
      uniform float uLevel;
      varying vec2 vUv;
  
      // Map intensity using window/level similar to medical viewers.
      // input assumed in [0..1].
      float wl(float x, float w, float l) {
        // clamp to avoid divide-by-zero
        w = max(w, 0.0001);
        float lo = l - w * 0.5;
        float hi = l + w * 0.5;
        return clamp((x - lo) / (hi - lo), 0.0, 1.0);
      }
  
      void main() {
        vec3 rgb = texture2D(uTex, vUv).rgb;
        float x = rgb.r; // grayscale in R
        float y = wl(x, uWindow, uLevel);
        gl_FragColor = vec4(vec3(y), 1.0);
      }
    `,
  });
  
  const quad = new THREE.Mesh(geometry, material);
  scene.add(quad);

  let sliceCount = 0;
  let sliceIndex = 0;

  const cache = new Map<number, CacheEntry>();
  const CACHE_LIMIT = 12;
  let useCounter = 0;

  const W = 512;
  const H = 512;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
  };

  let raf = 0;
  const render = () => {
    renderer.render(scene, camera);
    raf = requestAnimationFrame(render);
  };

  const evictIfNeeded = () => {
    if (cache.size <= CACHE_LIMIT) return;
    let oldestKey: number | null = null;
    let oldestUse = Infinity;
    for (const [k, v] of cache.entries()) {
      if (v.lastUsed < oldestUse) {
        oldestUse = v.lastUsed;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) {
      const entry = cache.get(oldestKey);
      if (entry) entry.texture.dispose();
      cache.delete(oldestKey);
    }
  };

  const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

  const makeTexture = (i: number): THREE.DataTexture => {
    // RGBA (4 bytes per pixel) is the most reliable path
    const data = new Uint8Array(W * H * 4);
  
    const t = sliceCount <= 1 ? 0 : i / (sliceCount - 1);
  
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = (x - W / 2) / (W / 2);
        const dy = (y - H / 2) / (H / 2);
  
        // synthetic "anatomy"
        const r = Math.sqrt(dx * dx + dy * dy);
        const ring = Math.sin(18 * r - t * 6) * 0.15;
        const grad = dx * 0.15 + dy * 0.1;
  
        const bx = dx - (t * 0.6 - 0.3);
        const by = dy - Math.cos(t * Math.PI * 2) * 0.15;
        const blob = Math.exp(-(bx * bx + by * by) / 0.02) * 0.6;
  
        let v = 0.35 + ring + grad + blob;
        v = clamp01(v);
  
        const c = Math.round(v * 255);
  
        const idx = (y * W + x) * 4;
        data[idx] = c;       // R
        data[idx + 1] = c;   // G
        data[idx + 2] = c;   // B
        data[idx + 3] = 255; // A (opaque)
      }
    }
  
    const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
    tex.needsUpdate = true;
  
    // Keep it simple + fast
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
  
    return tex;
  };
  

  const getTexture = (idx: number): THREE.Texture => {
    const hit = cache.get(idx);
    if (hit) {
      hit.lastUsed = ++useCounter;
      return hit.texture;
    }
    const tex = makeTexture(idx);
    cache.set(idx, { texture: tex, lastUsed: ++useCounter });
    evictIfNeeded();
    return tex;
  };

  const prefetchNeighbors = (center: number) => {
    for (const n of [center - 2, center - 1, center + 1, center + 2]) {
      if (n < 0 || n >= sliceCount) continue;
      if (cache.has(n)) continue;
      // generate + cache
      getTexture(n);
    }
  };

  const applySlice = (idx: number) => {
    if (sliceCount === 0) return;
    const clamped = Math.max(0, Math.min(sliceCount - 1, idx));
    sliceIndex = clamped;

    const tex = getTexture(clamped);
    uniforms.uTex.value = tex;


    prefetchNeighbors(clamped);
  };

  const loadSyntheticStack = (count: number) => {
    // reset cache
    for (const entry of cache.values()) entry.texture.dispose();
    cache.clear();

    sliceCount = count;
    sliceIndex = 0;
    applySlice(0);
  };

  const setSlice = (idx: number) => applySlice(idx);
  const getSliceCount = () => sliceCount;
  const getSliceIndex = () => sliceIndex;
  const setWindowLevel = (window: number, level: number) => {
    uniforms.uWindow.value = Math.max(0.001, Math.min(1, window));
    uniforms.uLevel.value = Math.max(0, Math.min(1, level));
  };
  
  const getWindowLevel = () => ({
    window: uniforms.uWindow.value,
    level: uniforms.uLevel.value,
  });
  

  resize();
  render();

  const dispose = () => {
    cancelAnimationFrame(raf);
    for (const entry of cache.values()) entry.texture.dispose();
    cache.clear();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };

  return { resize, dispose, loadSyntheticStack, setSlice, getSliceCount, getSliceIndex, setWindowLevel, getWindowLevel };
}
