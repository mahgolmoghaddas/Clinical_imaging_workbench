import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = join(process.cwd(), "apps/web/public/slices");
mkdirSync(outDir, { recursive: true });

const W = 512;
const H = 512;
const N = 100;

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function makePPM(i) {
  // PPM (P6) binary is super easy to write without extra deps.
  // We'll write grayscale into RGB channels.
  const header = `P6\n${W} ${H}\n255\n`;
  const data = Buffer.alloc(W * H * 3);

  const t = i / (N - 1);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - W / 2) / (W / 2);
      const dy = (y - H / 2) / (H / 2);

      // synthetic "anatomy": rings + gradient + moving blob
      const r = Math.sqrt(dx * dx + dy * dy);
      const ring = Math.sin(18 * r - t * 6) * 0.15;
      const grad = (dx * 0.15 + dy * 0.1);
      const bx = dx - (t * 0.6 - 0.3);
      const by = dy - (Math.cos(t * Math.PI * 2) * 0.15);
      const blob = Math.exp(-(bx * bx + by * by) / 0.02) * 0.6;

      let v = 0.35 + ring + grad + blob;
      v = clamp01(v);

      const c = Math.round(v * 255);
      const idx = (y * W + x) * 3;
      data[idx] = c;
      data[idx + 1] = c;
      data[idx + 2] = c;
    }
  }

  return Buffer.concat([Buffer.from(header, "ascii"), data]);
}

for (let i = 0; i < N; i++) {
  const ppm = makePPM(i);
  const name = `slice_${String(i).padStart(3, "0")}.ppm`;
  writeFileSync(join(outDir, name), ppm);
}

console.log(`Generated ${N} slices in ${outDir}`);
console.log(`Note: files are .ppm (supported by Three.js TextureLoader).`);
