import * as THREE from 'three';

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export interface ProceduralTextures {
  plywood: THREE.CanvasTexture;
  plywoodExtrude: THREE.CanvasTexture;
  pine: THREE.CanvasTexture;
  metal: THREE.CanvasTexture;
  metalBump: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
}

let cached: ProceduralTextures | null = null;

export function getProceduralTextures(): ProceduralTextures {
  if (cached) return cached;

  // --- Fenólico industrial 18 mm ---
  const [pCanvas, pCtx] = makeCanvas(512, 512);
  const prng = createSeededRandom(42);
  const pGrad = pCtx.createLinearGradient(0, 0, 0, 512);
  pGrad.addColorStop(0, '#c8965a');
  pGrad.addColorStop(0.5, '#be884c');
  pGrad.addColorStop(1, '#c69358');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i++) {
    const y = prng() * 512;
    const h = 1 + prng() * 4;
    const alpha = 0.04 + prng() * 0.09;
    pCtx.fillStyle = prng() > 0.45 ? `rgba(110, 65, 24, ${alpha})` : `rgba(235, 198, 145, ${alpha * 0.8})`;
    pCtx.beginPath();
    pCtx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin(x * 0.02 + i * 0.7) * (1.5 + prng() * 3);
      pCtx.lineTo(x, y + wave);
    }
    pCtx.lineTo(512, y + h);
    pCtx.lineTo(0, y + h);
    pCtx.closePath();
    pCtx.fill();
  }
  // Nudos sutiles de fenólico
  for (let k = 0; k < 4; k++) {
    const kx = 60 + prng() * 392;
    const ky = 60 + prng() * 392;
    const rx = 14 + prng() * 14;
    const ry = 6 + prng() * 6;
    const kg = pCtx.createRadialGradient(kx, ky, 1, kx, ky, rx);
    kg.addColorStop(0, 'rgba(92, 54, 22, 0.35)');
    kg.addColorStop(1, 'rgba(92, 54, 22, 0)');
    pCtx.fillStyle = kg;
    pCtx.beginPath();
    pCtx.ellipse(kx, ky, rx, ry, (prng() - 0.5) * 0.4, 0, Math.PI * 2);
    pCtx.fill();
  }

  const plywood = new THREE.CanvasTexture(pCanvas);
  plywood.wrapS = THREE.RepeatWrapping;
  plywood.wrapT = THREE.RepeatWrapping;
  plywood.colorSpace = THREE.SRGBColorSpace;
  plywood.anisotropy = 4;

  const plywoodExtrude = plywood.clone();
  plywoodExtrude.needsUpdate = true;
  plywoodExtrude.repeat.set(0.65, 0.65);

  // --- Pino bruto 2"x2" ---
  const [wCanvas, wCtx] = makeCanvas(512, 256);
  const wrng = createSeededRandom(99);
  wCtx.fillStyle = '#e2be82';
  wCtx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 110; i++) {
    const y = wrng() * 256;
    const alpha = 0.05 + wrng() * 0.1;
    wCtx.strokeStyle = wrng() > 0.4 ? `rgba(146, 98, 42, ${alpha})` : `rgba(250, 228, 184, ${alpha})`;
    wCtx.lineWidth = 1 + wrng() * 2.5;
    wCtx.beginPath();
    wCtx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      wCtx.lineTo(x, y + Math.sin(x * 0.015 + i) * 2.2);
    }
    wCtx.stroke();
  }
  const pine = new THREE.CanvasTexture(wCanvas);
  pine.wrapS = THREE.RepeatWrapping;
  pine.wrapT = THREE.RepeatWrapping;
  pine.colorSpace = THREE.SRGBColorSpace;
  pine.anisotropy = 4;

  // --- Chapa acanalada sinusoidal ---
  const [mCanvas, mCtx] = makeCanvas(256, 256);
  const [mbCanvas, mbCtx] = makeCanvas(256, 256);
  const waves = 11;
  for (let y = 0; y < 256; y++) {
    const phase = (y / 256) * waves * Math.PI * 2;
    const s = Math.sin(phase) * 0.5 + 0.5;
    const shade = Math.round(145 + s * 62);
    mCtx.fillStyle = `rgb(${shade - 6}, ${shade}, ${shade + 9})`;
    mCtx.fillRect(0, y, 256, 1);

    const bShade = Math.round(s * 255);
    mbCtx.fillStyle = `rgb(${bShade}, ${bShade}, ${bShade})`;
    mbCtx.fillRect(0, y, 256, 1);
  }
  const mrng = createSeededRandom(123);
  for (let i = 0; i < 600; i++) {
    const x = mrng() * 256;
    const y = mrng() * 256;
    mCtx.fillStyle = mrng() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(30,41,59,0.04)';
    mCtx.fillRect(x, y, 2 + mrng() * 8, 1);
  }

  const metal = new THREE.CanvasTexture(mCanvas);
  metal.wrapS = THREE.RepeatWrapping;
  metal.wrapT = THREE.RepeatWrapping;
  metal.colorSpace = THREE.SRGBColorSpace;
  metal.anisotropy = 4;

  const metalBump = new THREE.CanvasTexture(mbCanvas);
  metalBump.wrapS = THREE.RepeatWrapping;
  metalBump.wrapT = THREE.RepeatWrapping;

  // --- Carpeta de cemento ---
  const [cCanvas, cCtx] = makeCanvas(512, 512);
  const crng = createSeededRandom(7);
  cCtx.fillStyle = '#d6d3cd';
  cCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const x = crng() * 512;
    const y = crng() * 512;
    const v = 190 + Math.round((crng() - 0.5) * 44);
    cCtx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 5}, 0.25)`;
    cCtx.fillRect(x, y, 2, 2);
  }
  const concrete = new THREE.CanvasTexture(cCanvas);
  concrete.wrapS = THREE.RepeatWrapping;
  concrete.wrapT = THREE.RepeatWrapping;
  concrete.repeat.set(4, 4);
  concrete.colorSpace = THREE.SRGBColorSpace;

  cached = { plywood, plywoodExtrude, pine, metal, metalBump, concrete };
  return cached;
}
