import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finishTex(canvas, repeatX = 1, repeatY = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// 1. Hand-Painted Sunlit Terracotta Patio + Ornate Cobalt/Turquoise Talavera Center Medallion!
function createPatioTex() {
  const S = 1024;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');

  g.fillStyle = '#cf7144';
  g.fillRect(0, 0, S, S);

  const tile = 64;
  for (let y = 0; y < S; y += tile) {
    for (let x = 0; x < S; x += tile) {
      const alt = ((x / tile + y / tile) % 2 === 0);
      g.fillStyle = alt ? '#d67b4b' : '#c66a3e';
      g.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      g.fillStyle = 'rgba(255, 224, 178, 0.14)';
      g.fillRect(x + 3, y + 3, tile - 6, 4);
      g.strokeStyle = 'rgba(84, 34, 18, 0.42)';
      g.lineWidth = 3;
      g.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);
    }
  }

  const cx = S * 0.5;
  const cy = S * 0.5;

  // Ornate Cobalt & Cream Talavera Outer Ring
  g.fillStyle = '#f5e8cc';
  g.beginPath(); g.arc(cx, cy, 452, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1b4980';
  g.lineWidth = 22;
  g.beginPath(); g.arc(cx, cy, 438, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#1cb8a8';
  g.lineWidth = 10;
  g.beginPath(); g.arc(cx, cy, 412, 0, Math.PI * 2); g.stroke();

  // Warm Sandy Terracotta Inner Court (rich warm contrast so bright candies & characters pop!)
  const courtGrad = g.createRadialGradient(cx, cy, 40, cx, cy, 398);
  courtGrad.addColorStop(0, '#f0ca96');
  courtGrad.addColorStop(0.56, '#dfaa6f');
  courtGrad.addColorStop(1, '#cc8449');
  g.fillStyle = courtGrad;
  g.beginPath(); g.arc(cx, cy, 398, 0, Math.PI * 2); g.fill();

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const px = cx + Math.cos(a) * 414;
    const py = cy + Math.sin(a) * 414;
    g.fillStyle = i % 2 === 0 ? '#e6396b' : '#f5b82e';
    g.beginPath(); g.arc(px, py, 10, 0, Math.PI * 2); g.fill();
  }

  g.strokeStyle = 'rgba(130, 62, 26, 0.17)';
  g.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140);
    g.lineTo(cx + Math.cos(a) * 396, cy + Math.sin(a) * 396);
    g.stroke();
  }

  // Central Hand-Painted Talavera Sun Star Medallion
  g.fillStyle = '#1b4980';
  g.beginPath(); g.arc(cx, cy, 138, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f5e8cc';
  g.beginPath(); g.arc(cx, cy, 122, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.fillStyle = i % 2 === 0 ? '#1cb8a8' : '#e6396b';
    g.beginPath();
    g.moveTo(22, -16);
    g.quadraticCurveTo(75, -24, 114, 0);
    g.quadraticCurveTo(75, 24, 22, 16);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.fillStyle = '#f5b82e';
  g.beginPath(); g.arc(cx, cy, 42, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1b4980';
  g.lineWidth = 6;
  g.beginPath(); g.arc(cx, cy, 42, 0, Math.PI * 2); g.stroke();

  return finishTex(c, 1, 1);
}

// 2. Warm Hand-Laid Outer Courtyard Terracotta Tile Texture (with tiny cobalt Talavera corner diamond accents!)
function createOuterTileTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#994324';
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 64) {
    for (let x = 0; x < S; x += 64) {
      g.fillStyle = ((x + y) / 64) % 2 === 0 ? '#ab502d' : '#944022';
      g.fillRect(x + 2, y + 2, 60, 60);
      g.fillStyle = 'rgba(255, 212, 160, 0.09)';
      g.fillRect(x + 3, y + 3, 58, 3);
      g.strokeStyle = 'rgba(48, 16, 8, 0.48)';
      g.lineWidth = 3;
      g.strokeRect(x + 1.5, y + 1.5, 61, 61);
      // Tiny inlaid cobalt Talavera corner diamond at tile intersections!
      g.fillStyle = '#1b4980';
      g.beginPath();
      g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y);
      g.closePath();
      g.fill();
      g.fillStyle = '#f5c956';
      g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill();
    }
  }
  return finishTex(c, 6, 6);
}

// 3. High-Res Sunlit Hand-Troweled Adobe Plaster Wall Texture + Talavera Frieze
function createAdobeTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#c8603a');
  grad.addColorStop(0.50, '#da7c4d');
  grad.addColorStop(1, '#ba5432');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) {
    const x = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = Math.abs(Math.sin(i * 78.233) * 19341.23) % 1;
    const rad = 28 + (i % 5) * 14;
    const rg = g.createRadialGradient(x * S, y * S, 2, x * S, y * S, rad);
    rg.addColorStop(0, i % 2 === 0 ? 'rgba(255, 224, 185, 0.08)' : 'rgba(110, 38, 20, 0.07)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.fillRect(x * S - rad, y * S - rad, rad * 2, rad * 2);
  }
  // Ornate Talavera painted frieze near top of adobe wall
  g.fillStyle = '#1b4980';
  g.fillRect(0, 48, S, 22);
  g.fillStyle = '#1ec9b6';
  g.fillRect(0, 44, S, 4);
  g.fillRect(0, 70, S, 4);
  g.fillStyle = '#f5e8cc';
  for (let x = 16; x < S; x += 32) {
    g.beginPath(); g.arc(x, 59, 6.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f5b82e';
    g.beginPath(); g.arc(x, 59, 2.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f5e8cc';
  }
  return finishTex(c, 2, 1);
}

// 4. Coco-Style Twilight-Sunset Fiesta Sky Backdrop (deep coral-violet dusk -> golden horizon + silhouette village bell tower, palms, crescent moon & twinkling stars!)
function createFiestaSkyTex() {
  const W = 1024;
  const H = 512;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0.0, '#2c1e4a');
  sky.addColorStop(0.32, '#7d305c');
  sky.addColorStop(0.62, '#e06343');
  sky.addColorStop(0.84, '#ffae52');
  sky.addColorStop(1.0, '#ffe49e');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  // Warm sunset solar glow behind horizon
  const sun = g.createRadialGradient(W * 0.5, H * 0.85, 16, W * 0.5, H * 0.85, 290);
  sun.addColorStop(0, 'rgba(255, 250, 215, 0.92)');
  sun.addColorStop(0.5, 'rgba(255, 186, 92, 0.45)');
  sun.addColorStop(1, 'rgba(255, 140, 72, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, H);

  // Soft glowing twilight stars & golden crescent moon visible cleanly above the clay roof tiles!
  for (let i = 0; i < 42; i++) {
    const sx = ((Math.sin(i * 45.2) * 43758) % 1 + 1) % 1 * W;
    const sy = H * 0.42 + ((Math.sin(i * 91.7) * 19341) % 1 + 1) % 1 * (H * 0.28);
    g.fillStyle = `rgba(255, 246, 205, ${0.50 + (i % 4) * 0.14})`;
    g.beginPath(); g.arc(sx, sy, 1.8 + (i % 3) * 0.9, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#fff0b3';
  g.beginPath(); g.arc(W * 0.62, H * 0.56, 20, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#b4494f';
  g.beginPath(); g.arc(W * 0.62 + 8, H * 0.56 - 4, 17, 0, Math.PI * 2); g.fill();

  // Warm purple-terracotta distant Sierra hills & Mexican village bell tower silhouette!
  g.fillStyle = '#63293f';
  g.beginPath();
  g.moveTo(0, H);
  g.lineTo(0, H * 0.72);
  g.quadraticCurveTo(W * 0.18, H * 0.60, W * 0.36, H * 0.70);
  g.quadraticCurveTo(W * 0.56, H * 0.56, W * 0.74, H * 0.68);
  g.quadraticCurveTo(W * 0.88, H * 0.62, W, H * 0.72);
  g.lineTo(W, H);
  g.closePath();
  g.fill();

  // Distant charming fiesta village dome & bell tower on left-center horizon
  g.fillStyle = '#4a1d32';
  g.fillRect(W * 0.33, H * 0.54, 42, 120);
  g.beginPath(); g.arc(W * 0.33 + 21, H * 0.54, 21, Math.PI, 0); g.fill();
  g.fillRect(W * 0.62, H * 0.58, 56, 110);
  g.beginPath(); g.arc(W * 0.62 + 28, H * 0.58, 28, Math.PI, 0); g.fill();

  return finishTex(c, 1, 1);
}

// 5. Woven Mexican Serape Fiesta Floor Rug Texture (eliminates empty foreground floor!)
function createSerapeRugTex() {
  const W = 512;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const stripes = [
    [0, 26, '#e6396b'], [26, 14, '#ffe047'], [40, 22, '#1ec9b6'], [62, 12, '#381814'],
    [74, 34, '#ff7b29'], [108, 40, '#f5e8cc'], [148, 34, '#ff7b29'],
    [182, 12, '#381814'], [194, 22, '#1ec9b6'], [216, 14, '#ffe047'], [230, 26, '#e6396b'],
  ];
  for (const [y, h, col] of stripes) {
    g.fillStyle = col;
    g.fillRect(24, y, W - 48, h);
  }
  // Woven center geometric diamond pattern
  for (let x = 44; x < W - 44; x += 48) {
    g.fillStyle = '#1b4980';
    g.beginPath();
    g.moveTo(x, 112); g.lineTo(x + 18, 128); g.lineTo(x, 144); g.lineTo(x - 18, 128);
    g.closePath();
    g.fill();
    g.fillStyle = '#e6396b';
    g.beginPath();
    g.moveTo(x, 120); g.lineTo(x + 9, 128); g.lineTo(x, 136); g.lineTo(x - 9, 128);
    g.closePath();
    g.fill();
  }
  // Cream knotted yarn fringe along both ends!
  g.fillStyle = '#f5e8cc';
  for (let y = 4; y < H; y += 10) {
    g.fillRect(0, y, 24, 5);
    g.fillRect(W - 24, y, 24, 5);
  }
  return finishTex(c, 1, 1);
}

// 6. Layered Scalloped Paper-Mâché Tissue Fringe Texture
function createPinataFringeTex(palette) {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const bandH = S / palette.length;
  palette.forEach((col, idx) => {
    const y = idx * bandH;
    g.fillStyle = col;
    g.fillRect(0, y, S, bandH + 2);
    g.fillStyle = 'rgba(0, 0, 0, 0.16)';
    g.fillRect(0, y + bandH - 4, S, 4);
    g.strokeStyle = 'rgba(255, 255, 255, 0.30)';
    g.lineWidth = 2;
    for (let x = 0; x < S; x += 14) {
      g.beginPath();
      g.moveTo(x, y + bandH * 0.45);
      g.lineTo(x, y + bandH);
      g.stroke();
    }
  });
  return finishTex(c, 2, 2);
}

// 7. Swirled Rainbow Lollipop Texture
function createLollipopTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#fff9ee';
  g.fillRect(0, 0, S, S);
  const cols = ['#ff3868', '#ffae2b', '#1ec9b6', '#7a52ff'];
  for (let arm = 0; arm < 4; arm++) {
    g.strokeStyle = cols[arm];
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.beginPath();
    const off = (arm / 4) * Math.PI * 2;
    for (let t = 0; t < 11.5; t += 0.16) {
      const r = t * 10.5;
      const x = 128 + Math.cos(t + off) * r;
      const y = 128 + Math.sin(t + off) * r;
      if (t === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  return finishTex(c, 1, 1);
}

// 8. Woven Striped Fiesta Poncho Texture
function createPonchoTex(baseCol, stripeA, stripeB) {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = baseCol;
  g.fillRect(0, 0, S, S);
  for (let y = 24; y < S; y += 56) {
    g.fillStyle = stripeA;
    g.fillRect(0, y, S, 14);
    g.fillStyle = stripeB;
    g.fillRect(0, y + 18, S, 8);
    g.fillStyle = '#fff4d6';
    for (let x = 8; x < S; x += 24) {
      g.beginPath();
      g.moveTo(x, y + 2); g.lineTo(x + 6, y + 7); g.lineTo(x, y + 12); g.lineTo(x - 6, y + 7);
      g.closePath();
      g.fill();
    }
  }
  return finishTex(c, 2, 1);
}

// 9. Carved Fiesta Sign Plaque ("PIÑATA POP!")
function createFiestaSignTex() {
  const W = 512;
  const H = 128;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#381612';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#f5c956';
  g.lineWidth = 8;
  g.strokeRect(8, 8, W - 16, H - 16);
  g.strokeStyle = '#1ec9b6';
  g.lineWidth = 4;
  g.strokeRect(18, 18, W - 36, H - 36);

  g.fillStyle = '#ffe885';
  g.font = '900 54px "Arial Rounded MT Bold", "Arial Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('PIÑATA POP!', W * 0.5, H * 0.53);

  for (const dx of [44, W - 44]) {
    g.fillStyle = '#ff4785';
    g.beginPath(); g.arc(dx, H * 0.5, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffe885';
    g.beginPath(); g.arc(dx, H * 0.5, 5, 0, Math.PI * 2); g.fill();
  }
  return finishTex(c, 1, 1);
}

// 10. Sunset Courtyard Archway Glow
function createSunsetArchTex() {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#ff884c');
  grad.addColorStop(0.45, '#ffc46b');
  grad.addColorStop(1.0, '#ffefc0');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  const sun = g.createRadialGradient(128, 155, 10, 128, 155, 92);
  sun.addColorStop(0, 'rgba(255, 253, 232, 0.94)');
  sun.addColorStop(1, 'rgba(255, 210, 120, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, H);
  return finishTex(c, 1, 1);
}

// 11. Papel Picado Cutout Banner Flag Texture
function createPapelPicadoTex(bgCol) {
  const S = 128;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = bgCol;
  g.fillRect(0, 0, S, S - 16);
  for (let x = 12; x < S; x += 24) {
    g.beginPath(); g.arc(x, S - 16, 12, 0, Math.PI); g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); g.arc(64, 54, 16, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.beginPath(); g.arc(64 + Math.cos(a) * 24, 54 + Math.sin(a) * 24, 8, 0, Math.PI * 2); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function createRadialGlow(c0, c1, c2) {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, c0);
  grad.addColorStop(0.5, c1);
  grad.addColorStop(1, c2);
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  return finishTex(c, 1, 1);
}

// 12. Sunlit Fiesta Courtyard HDR Environment Map
export function createFiestaEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const W = 512;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#ffe3b3');
  grad.addColorStop(0.45, '#f7b66b');
  grad.addColorStop(0.62, '#a34f2c');
  grad.addColorStop(1.0, '#3a1a12');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  const sun = g.createRadialGradient(W * 0.52, H * 0.20, 8, W * 0.52, H * 0.20, 110);
  sun.addColorStop(0, 'rgba(255, 252, 232, 1.0)');
  sun.addColorStop(0.5, 'rgba(255, 214, 132, 0.72)');
  sun.addColorStop(1, 'rgba(255, 214, 132, 0.0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, H);

  const skyRim = g.createRadialGradient(W * 0.16, H * 0.30, 8, W * 0.16, H * 0.30, 80);
  skyRim.addColorStop(0, 'rgba(130, 235, 235, 0.80)');
  skyRim.addColorStop(1, 'rgba(130, 235, 235, 0.0)');
  g.fillStyle = skyRim;
  g.fillRect(0, 0, W, H);

  const eq = new THREE.CanvasTexture(c);
  eq.mapping = THREE.EquirectangularReflectionMapping;
  eq.colorSpace = THREE.SRGBColorSpace;
  const rt = pmrem.fromEquirectangular(eq);
  eq.dispose();
  pmrem.dispose();
  return rt.texture;
}

export function createFiestaTextures() {
  return {
    patio: createPatioTex(),
    outerTile: createOuterTileTex(),
    adobe: createAdobeTex(),
    fiestaSky: createFiestaSkyTex(),
    serapeRug: createSerapeRugTex(),
    fringeBurro: createPinataFringeTex(['#ff3870', '#ff9d2e', '#ffe047', '#26d482', '#1ec9e8', '#8c52ff']),
    fringeRex: createPinataFringeTex(['#1ec9b6', '#2ee08c', '#ffe047', '#ff7a2e', '#1ec9b6', '#2498d6']),
    fringeGold: createPinataFringeTex(['#ffe878', '#f5b82e', '#fff2a6', '#ff9d2e', '#ffe878', '#f2a922']),
    lollipop: createLollipopTex(),
    ponchoCapy: createPonchoTex('#e6396b', '#ffe047', '#1ec9b6'),
    ponchoPico: createPonchoTex('#2673e6', '#ff9d2e', '#ffe047'),
    ponchoLuna: createPonchoTex('#8c52ff', '#ff64a8', '#ffe047'),
    ponchoChico: createPonchoTex('#16a88a', '#ffe047', '#ff5470'),
    signPlaque: createFiestaSignTex(),
    sunsetArch: createSunsetArchTex(),
    papelFlags: [
      createPapelPicadoTex('#ff3870'),
      createPapelPicadoTex('#1ec9b6'),
      createPapelPicadoTex('#ffae2b'),
      createPapelPicadoTex('#8c52ff'),
      createPapelPicadoTex('#2ed47a'),
    ],
    shadow: createRadialGlow('rgba(46, 16, 10, 0.56)', 'rgba(46, 16, 10, 0.24)', 'rgba(46, 16, 10, 0)'),
    goldHalo: createRadialGlow('rgba(255, 240, 140, 0.92)', 'rgba(255, 196, 56, 0.42)', 'rgba(255, 180, 30, 0)'),
    bulbGlow: createRadialGlow('rgba(255, 232, 130, 0.85)', 'rgba(255, 172, 54, 0.30)', 'rgba(255, 140, 20, 0)'),
  };
}
