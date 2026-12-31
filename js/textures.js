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

  // Warm sun-baked terracotta tile grid base
  g.fillStyle = '#cf7144';
  g.fillRect(0, 0, S, S);

  const tile = 64;
  for (let y = 0; y < S; y += tile) {
    for (let x = 0; x < S; x += tile) {
      const alt = ((x / tile + y / tile) % 2 === 0);
      g.fillStyle = alt ? '#d67b4b' : '#c66a3e';
      g.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      // Warm sunlit bevel highlight
      g.fillStyle = 'rgba(255, 224, 178, 0.14)';
      g.fillRect(x + 3, y + 3, tile - 6, 4);
      // Grout shadow
      g.strokeStyle = 'rgba(84, 34, 18, 0.42)';
      g.lineWidth = 3;
      g.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);
    }
  }

  // Ornate Circular Talavera Ceramic Mosaic Medallion at Patio Center!
  const cx = S * 0.5;
  const cy = S * 0.5;

  // Outer Cobalt & Cream Border Ring
  g.fillStyle = '#f5e8cc';
  g.beginPath(); g.arc(cx, cy, 445, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1b4980';
  g.lineWidth = 22;
  g.beginPath(); g.arc(cx, cy, 434, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#1cb8a8';
  g.lineWidth = 10;
  g.beginPath(); g.arc(cx, cy, 410, 0, Math.PI * 2); g.stroke();

  // Warm Sandy Terracotta Inner Court (gives vibrant candies & characters 10/10 contrast!)
  const courtGrad = g.createRadialGradient(cx, cy, 40, cx, cy, 396);
  courtGrad.addColorStop(0, '#f2cfa0');
  courtGrad.addColorStop(0.58, '#e3ae74');
  courtGrad.addColorStop(1, '#d38c52');
  g.fillStyle = courtGrad;
  g.beginPath(); g.arc(cx, cy, 396, 0, Math.PI * 2); g.fill();

  // Painted Scalloped Talavera Petals around the Outer Perimeter Ring
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const px = cx + Math.cos(a) * 412;
    const py = cy + Math.sin(a) * 412;
    g.fillStyle = i % 2 === 0 ? '#e6396b' : '#f5b82e';
    g.beginPath(); g.arc(px, py, 10, 0, Math.PI * 2); g.fill();
  }

  // Subtle Radial Sunburst Tile Lines
  g.strokeStyle = 'rgba(130, 62, 26, 0.16)';
  g.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140);
    g.lineTo(cx + Math.cos(a) * 394, cy + Math.sin(a) * 394);
    g.stroke();
  }

  // Central Hand-Painted Talavera Sun Star Medallion (frames the hanging Piñata shadow!)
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

// 2. Warm Outer Courtyard Terracotta Tile Texture
function createOuterTileTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#a84f2d';
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 64) {
    for (let x = 0; x < S; x += 64) {
      g.fillStyle = ((x + y) / 64) % 2 === 0 ? '#b65b36' : '#a14c2b';
      g.fillRect(x + 2, y + 2, 60, 60);
      g.strokeStyle = 'rgba(56, 20, 12, 0.45)';
      g.lineWidth = 3;
      g.strokeRect(x + 1.5, y + 1.5, 61, 61);
    }
  }
  return finishTex(c, 6, 6);
}

// 3. High-Res Sunlit Hand-Troweled Warm Adobe Plaster Wall Texture (Zero Blocky Pixels!)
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
  // Soft organic plaster trowel clouds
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
  // Subtle Talavera painted frieze border near top of wall
  g.fillStyle = '#1b4980';
  g.fillRect(0, 52, S, 18);
  g.fillStyle = '#f5e8cc';
  for (let x = 16; x < S; x += 32) {
    g.beginPath(); g.arc(x, 61, 6, 0, Math.PI * 2); g.fill();
  }
  return finishTex(c, 2, 1);
}

// 4. Layered Scalloped Paper-Mâché Tissue Fringe Texture (authentic hand-cut Piñata paper strips!)
function createPinataFringeTex(palette) {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const bandH = S / palette.length;
  palette.forEach((col, idx) => {
    const y = idx * bandH;
    g.fillStyle = col;
    g.fillRect(0, y, S, bandH + 2);
    // Scalloped paper fringe cuts + subtle underside shadow!
    g.fillStyle = 'rgba(0, 0, 0, 0.16)';
    g.fillRect(0, y + bandH - 4, S, 4);
    g.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    g.lineWidth = 2;
    for (let x = 0; x < S; x += 14) {
      g.beginPath();
      g.moveTo(x, y + bandH * 0.48);
      g.lineTo(x, y + bandH);
      g.stroke();
    }
  });
  return finishTex(c, 2, 2);
}

// 5. Swirled Rainbow Lollipop Texture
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

// 6. Woven Striped Fiesta Poncho Texture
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
    // Cute woven diamond trim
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

// 7. Carved Fiesta Sign Plaque ("PIÑATA POP!")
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

// 8. Sunset Fiesta Sky Gradient for Adobe Archway Cutouts
function createSunsetArchTex() {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#ff8e53');
  grad.addColorStop(0.45, '#ffc66e');
  grad.addColorStop(1.0, '#fff0c4');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // Warm golden sunset sun peeking through the arches
  const sun = g.createRadialGradient(128, 155, 10, 128, 155, 92);
  sun.addColorStop(0, 'rgba(255, 253, 232, 0.96)');
  sun.addColorStop(1, 'rgba(255, 210, 120, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, H);
  return finishTex(c, 1, 1);
}

// 9. Papel Picado Cutout Banner Flag Texture (vibrant perforated folk-art paper!)
function createPapelPicadoTex(bgCol) {
  const S = 128;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = bgCol;
  g.fillRect(0, 0, S, S - 16);
  // Scalloped bottom fringe
  for (let x = 12; x < S; x += 24) {
    g.beginPath(); g.arc(x, S - 16, 12, 0, Math.PI); g.fill();
  }
  // Cutout flower hole in center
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

// 10. Sunlit Golden-Hour Fiesta Courtyard HDR Environment Map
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
