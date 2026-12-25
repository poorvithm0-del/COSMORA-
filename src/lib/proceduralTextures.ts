import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, maxAnisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for repeatable planets
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createPlanetTexture(planetId: string, maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const [canvas, ctx] = createCanvas(w, h);
  const rand = seededRandom(planetId.split('').reduce((a, c) => a + c.charCodeAt(0) * 13, 7));

  if (planetId === 'sun') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f59e0b');
    grad.addColorStop(0.5, '#fef08a');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 2 + rand() * 14;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 250, 200, 0.28)' : 'rgba(234, 88, 12, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(canvas, maxAnisotropy);
  }

  if (planetId === 'earth') {
    const sea = ctx.createLinearGradient(0, 0, 0, h);
    sea.addColorStop(0, '#e2e8f0');
    sea.addColorStop(0.11, '#0c4a6e');
    sea.addColorStop(0.5, '#0369a1');
    sea.addColorStop(0.89, '#0c4a6e');
    sea.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, w, h);

    // Continents
    for (let i = 0; i < 28; i++) {
      const cx = rand() * w;
      const cy = 34 + rand() * (h - 68);
      const rx = 16 + rand() * 44;
      const ry = 10 + rand() * 24;
      ctx.fillStyle = rand() > 0.35 ? '#15803d' : '#a16207';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Clouds
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 95; i++) {
      ctx.beginPath();
      ctx.ellipse(rand() * w, 16 + rand() * (h - 32), 12 + rand() * 34, 3 + rand() * 8, rand() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return finalizeTexture(canvas, maxAnisotropy);
  }

  if (planetId === 'mars') {
    ctx.fillStyle = '#b45334';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(124, 45, 18, 0.35)' : 'rgba(251, 146, 60, 0.25)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 6 + rand() * 30, 4 + rand() * 14, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Polar caps
    ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
    ctx.fillRect(0, 0, w, 14);
    ctx.fillRect(0, h - 14, w, 14);
    return finalizeTexture(canvas, maxAnisotropy);
  }

  if (planetId === 'jupiter') {
    const bands = ['#c9a07a', '#9c6644', '#e6ccb2', '#b08968', '#7f5539', '#ddb892', '#8c5a3c', '#e6ccb2'];
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = bands[Math.floor((y / 8) % bands.length)];
      ctx.fillRect(0, y, w, 10);
      ctx.fillStyle = `rgba(255,255,255,${rand() * 0.08})`;
      ctx.fillRect(0, y + rand() * 4, w, 2);
    }
    // Great Red Spot
    ctx.fillStyle = '#b94a2d';
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.62, 34, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 215, 170, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();
    return finalizeTexture(canvas, maxAnisotropy);
  }

  if (planetId === 'saturn') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#9c9273');
    grad.addColorStop(0.2, '#d8c28c');
    grad.addColorStop(0.42, '#e8d8ad');
    grad.addColorStop(0.65, '#cbb178');
    grad.addColorStop(0.85, '#b69f6f');
    grad.addColorStop(1, '#847a5e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = `rgba(255, 248, 220, ${0.06 + rand() * 0.12})`;
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 4);
    }
    return finalizeTexture(canvas, maxAnisotropy);
  }

  if (planetId === 'venus') {
    ctx.fillStyle = '#d4a36a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(254, 243, 199, 0.25)' : 'rgba(180, 120, 60, 0.2)';
      ctx.fillRect(0, rand() * h, w, 4 + rand() * 14);
    }
    return finalizeTexture(canvas, maxAnisotropy);
  }

  if (planetId === 'uranus') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#67e8f9');
    g.addColorStop(0.5, '#a5f3fc');
    g.addColorStop(1, '#38bdf8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return finalizeTexture(canvas, maxAnisotropy);
  }

  if (planetId === 'neptune') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1d4ed8');
    g.addColorStop(0.5, '#2563eb');
    g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(147, 197, 253, 0.25)';
      ctx.fillRect(0, rand() * h, w, 2 + rand() * 4);
    }
    return finalizeTexture(canvas, maxAnisotropy);
  }

  // Mercury / Moon cratered stone
  ctx.fillStyle = '#8d8b88';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 2 + rand() * 12;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(60, 60, 60, 0.4)' : 'rgba(200, 200, 200, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, maxAnisotropy);
}

export function createSaturnRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 32);
  for (let x = 0; x < 512; x++) {
    const t = x / 512;
    let alpha = 0;
    let color = '226, 208, 168';
    if (t > 0.08 && t < 0.25) {
      alpha = 0.28 + Math.sin(t * 140) * 0.08;
      color = '160, 148, 128';
    } else if (t >= 0.25 && t < 0.62) {
      alpha = 0.78 + Math.sin(t * 190) * 0.14;
      color = '232, 214, 174';
    } else if (t >= 0.62 && t < 0.68) {
      // Cassini Division gap
      alpha = 0.06;
    } else if (t >= 0.68 && t < 0.94) {
      alpha = 0.55 + Math.cos(t * 160) * 0.12;
      color = '206, 192, 162';
    }
    ctx.fillStyle = `rgba(${color}, ${Math.max(0, Math.min(1, alpha))})`;
    ctx.fillRect(x, 0, 1, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  return tex;
}

export function createSunGlowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  g.addColorStop(0, 'rgba(255, 244, 196, 0.95)');
  g.addColorStop(0.25, 'rgba(251, 191, 36, 0.45)');
  g.addColorStop(0.55, 'rgba(245, 158, 11, 0.12)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
