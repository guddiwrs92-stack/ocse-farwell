import * as THREE from 'three';

const cache: Record<string, THREE.CanvasTexture> = {};

export function getGlowTexture(): THREE.CanvasTexture {
  if (cache.glow) return cache.glow;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(233, 221, 255, 0.72)');
  grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.glow = tex;
  return tex;
}

export function getRayTexture(): THREE.CanvasTexture {
  if (cache.ray) return cache.ray;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, 'rgba(212, 175, 55, 0.78)');
  grad.addColorStop(0.45, 'rgba(233, 221, 255, 0.24)');
  grad.addColorStop(1, 'rgba(233, 221, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.ray = tex;
  return tex;
}

export function getTagTexture(): THREE.CanvasTexture {
  if (cache.tag) return cache.tag;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f5ecd8';
  ctx.fillRect(0, 0, 256, 128);

  // Subtle gold inner border
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 108);

  // Tag text: "You're Invited"
  ctx.fillStyle = '#240b42';
  ctx.font = '600 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("You're Invited", 128, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.tag = tex;
  return tex;
}

export function getVelvetBumpTexture(): THREE.CanvasTexture {
  if (cache.velvetBump) return cache.velvetBump;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#9a9a9a';
  ctx.lineWidth = 1;
  for (let i = -128; i < 256; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  cache.velvetBump = tex;
  return tex;
}

export function getDiscoTexture(): THREE.CanvasTexture {
  if (cache.disco) return cache.disco;
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#3a1670';
  ctx.fillRect(0, 0, 192, 96);
  const cols = 18;
  const rows = 9;
  const w = 192 / cols;
  const h = 96 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isGold = (r + c) % 6 === 0;
      ctx.fillStyle = isGold ? '#d4af37' : (r + c) % 2 === 0 ? '#e9ddff' : '#8b5cf6';
      ctx.fillRect(c * w + 1, r * h + 1, w - 2, h - 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.disco = tex;
  return tex;
}

export function getCarpetTexture(): THREE.CanvasTexture {
  if (cache.carpet) return cache.carpet;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2d1058';
  ctx.fillRect(0, 0, 128, 256);

  // Gold edge trim lines
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(8, 0, 4, 256);
  ctx.fillRect(116, 0, 4, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  cache.carpet = tex;
  return tex;
}

export function getShadowBlobTexture(): THREE.CanvasTexture {
  if (cache.shadowBlob) return cache.shadowBlob;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(5, 2, 10, 0.72)');
  grad.addColorStop(0.6, 'rgba(5, 2, 10, 0.25)');
  grad.addColorStop(1, 'rgba(5, 2, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  cache.shadowBlob = tex;
  return tex;
}
