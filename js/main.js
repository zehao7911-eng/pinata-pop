import * as THREE from '../vendor/three.module.min.js';
import { createFiestaEnvMap, createFiestaTextures } from './textures.js';
import { PLAYER_ROSTER, createFiestaModels } from './models.js';
import { createFiestaCourtyard, ARENA_RADIUS, ROPE_ANCHOR_Y, ROPE_ANCHOR_Z } from './courtyard.js';
import { FiestaPostFX } from './postfx.js';
import { FiestaAudio } from './audio.js';

// ==================== DOM REFS ====================
const shell = document.getElementById('game-shell');
const glCanvas = document.getElementById('gl-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');

const scorePillEl = document.getElementById('score-pill');
const playerScoreEl = document.getElementById('player-score');
const playerRankEl = document.getElementById('player-rank');
const frenzyFillEl = document.getElementById('frenzy-fill');
const timerPillEl = document.getElementById('timer-pill');
const phaseTagEl = document.getElementById('phase-tag');
const timerValEl = document.getElementById('timer-value');

const muteBtn = document.getElementById('mute-btn');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

const bottomBannerEl = document.getElementById('bottom-banner');
const bannerIcoEl = document.getElementById('banner-ico');
const bannerTextEl = document.getElementById('banner-text');

const resultPanelEl = document.getElementById('result-panel');
const resPlaceEl = document.getElementById('res-place');
const resKickerEl = document.getElementById('res-kicker');
const resHeadlineEl = document.getElementById('res-headline');
const podiumListEl = document.getElementById('podium-list');
const btnReplay = document.getElementById('btn-replay');

// ==================== RENDERER & GOLDEN-HOUR SUNLIT LIGHTING ====================
const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3a1812);
scene.environment = createFiestaEnvMap(renderer);
scene.environmentIntensity = 0.64;

const camera = new THREE.PerspectiveCamera(50, 9 / 16, 0.25, 95);
const postFX = new FiestaPostFX(renderer, 390, 844);
const fx = { fever: 0, hit: 0 };

const hemiLight = new THREE.HemisphereLight(0xffe6bd, 0x5c2c1c, 0.80);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffe4b5, 1.58);
sunLight.position.set(6.5, 18.5, 7.2);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 42;
sunLight.shadow.camera.left = -9.5;
sunLight.shadow.camera.right = 9.5;
sunLight.shadow.camera.top = 10.5;
sunLight.shadow.camera.bottom = -10.5;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const rimLight = new THREE.PointLight(0xffb44c, 1.65, 14, 1.5);
rimLight.position.set(-4.5, 3.6, -4.5);
scene.add(rimLight);

const tex = createFiestaTextures();
const models = createFiestaModels(tex);
const courtyard = createFiestaCourtyard(scene, tex, models);
const audio = new FiestaAudio();

// ==================== GAME ENTITIES ====================
const ROUND_TIME = 45.0;
const ROPE_LEN = 6.90;

const players = [];
let human = null;

function initPlayers() {
  PLAYER_ROSTER.forEach((spec, idx) => {
    const visual = models.buildPlayer(spec);
    scene.add(visual.root);
    const p = {
      spec,
      visual,
      x: spec.startPos[0],
      z: ROPE_ANCHOR_Z + spec.startPos[1],
      vx: 0,
      vz: 0,
      facing: spec.facing,
      score: 0,
      collected: 0,
      smashes: 0,
      swingTimer: 0,
      swingCd: 0,
      dizzyTimer: 0,
      happyTimer: 0,
      dustTimer: 0,
      aiThink: 0.25 + idx * 0.22,
      aiTargetX: spec.startPos[0],
      aiTargetZ: ROPE_ANCHOR_Z + spec.startPos[1],
      aiWantPinata: idx % 2 === 1,
    };
    p.visual.root.position.set(p.x, 0, p.z);
    p.visual.root.rotation.y = p.facing;
    players.push(p);
    if (spec.isPlayer) human = p;
  });
}
initPlayers();

const treatsGroup = new THREE.Group();
scene.add(treatsGroup);
let treats = [];

const pinataRoot = new THREE.Group();
scene.add(pinataRoot);

const TIER_ORDER = ['burro', 'rex', 'star'];
const pinata = {
  tier: 'burro',
  tierIdx: 0,
  visual: null,
  hp: 4,
  maxHp: 4,
  px: 0,
  pz: 0,
  vx: 0,
  vz: 0,
  y: ROPE_ANCHOR_Y - ROPE_LEN,
  dropY: 0,
  spinY: 0,
  hitSquash: 0,
  respawnTimer: 0,
  lastHitter: null,
  bowlCd: 0,
};

const state = {
  phase: 'ready', // 'ready' | 'playing' | 'finale'
  timeLeft: ROUND_TIME,
  finaleTimer: 0,
  fever: false,
  frenzyMeter: 0,
  frenzyTimer: 0,
  combo: 0,
  comboTimer: 0,
  displayedScore: 0,
  scorePopTimer: 0,
  hitStop: 0,
  hitFlash: 0,
  speedLines: 0,
  shake: 0,
  bannerTimer: 0,
  shatterCount: 0,
  winner: null,
};

const pointer = {
  down: false,
  id: null,
  activeTarget: false,
  tx: 0,
  tz: ROPE_ANCHOR_Z + 2.75,
  wantsPinata: false,
};

const popups2D = [];
const tapRipples2D = [];
const confetti2D = [];

// ==================== PIÑATA SPAWNER & 3D TREAT FOUNTAIN ====================
function mountPinata(tierIdx, dropFromPergola = true) {
  if (pinata.visual && pinata.visual.group.parent) {
    pinataRoot.remove(pinata.visual.group);
  }
  const idx = Math.min(TIER_ORDER.length - 1, tierIdx);
  pinata.tierIdx = idx;
  pinata.tier = TIER_ORDER[idx];
  pinata.visual = models.buildPinata(pinata.tier);
  pinataRoot.add(pinata.visual.group);

  pinata.maxHp = pinata.tier === 'burro' ? 5 : 6;
  pinata.hp = pinata.maxHp;
  pinata.px = 0;
  pinata.pz = 0;
  pinata.vx = (Math.random() - 0.5) * 1.4;
  pinata.vz = (Math.random() - 0.5) * 1.4;
  pinata.dropY = dropFromPergola ? 4.2 : 0;
  pinata.hitSquash = 0.65;
  pinata.respawnTimer = 0;
  pinata.lastHitter = null;
  pinata.bowlCd = 0;
}

function spawnTreat(kind, x, y, z, vx, vy, vz, ownerImmunity = null) {
  const t = models.buildTreat(kind);
  const item = {
    ...t,
    x,
    y: Math.max(0.28, y),
    z,
    vx,
    vy,
    vz,
    battedBy: null,
    immuneTo: ownerImmunity,
    immuneTimer: ownerImmunity ? 0.55 : 0,
    age: 0,
    life: kind === 'cactus' ? 9.5 : 13.5,
    removed: false,
    spin: (Math.random() - 0.5) * 7,
  };
  item.group.position.set(item.x, item.y, item.z);
  treatsGroup.add(item.group);
  treats.push(item);
  return item;
}

function burstPinataTreats(x, y, z, count, isShatter) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const spd = (isShatter ? 2.4 : 1.7) + Math.random() * (isShatter ? 3.2 : 2.2);
    const vy = (isShatter ? 4.8 : 3.4) + Math.random() * 3.0;
    let kind = 'candy';
    const r = Math.random();
    if (pinata.tier === 'star') {
      if (r < 0.34) kind = 'star';
      else if (r < 0.62) kind = 'lollipop';
    } else if (pinata.tier === 'rex') {
      if (isShatter && i === 0) kind = 'cactus';
      else if (!isShatter && r < 0.14) kind = 'cactus';
      else if (r < 0.30) kind = 'lollipop';
      else if (r < 0.46) kind = 'star';
    } else {
      if (isShatter && i < 3) kind = 'lollipop';
      else if (r < 0.20) kind = 'star';
      else if (r < 0.34) kind = 'lollipop';
    }
    spawnTreat(kind, x, y, z, Math.cos(a) * spd, vy, Math.sin(a) * spd);
  }
}

function spillBasketCandies(victim, count, attacker) {
  const losePts = Math.min(victim.score, count * 35);
  victim.score = Math.max(0, victim.score - losePts);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    spawnTreat('candy', victim.x, 0.95, victim.z, Math.cos(a) * 2.8, 4.2 + Math.random() * 1.4, Math.sin(a) * 2.8, victim);
  }
  updateBasketVisual(victim);
  if (attacker && attacker.spec.isPlayer) {
    state.scorePopTimer = 0.15;
  }
}

function updateBasketVisual(p) {
  const shown = Math.min(p.visual.basketCandies.length, Math.ceil(p.collected / 2));
  p.visual.basketCandies.forEach((m, i) => { m.visible = i < shown; });
}

// ==================== INPUT (1-THUMB EFFORTLESS TAP-SMASH + DRAG-SCOOP!) ====================
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _rayPt = new THREE.Vector3();

function spawnTapRipple(clientX, clientY, col = '#ffe885') {
  const rect = glCanvas.getBoundingClientRect();
  tapRipples2D.push({ x: clientX - rect.left, y: clientY - rect.top, col, life: 0, maxLife: 0.30 });
}

function screenToArena(clientX, clientY) {
  const rect = glCanvas.getBoundingClientRect();
  ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  if (!raycaster.ray.intersectPlane(groundPlane, _rayPt)) return null;
  let lx = _rayPt.x;
  let lz = _rayPt.z - ROPE_ANCHOR_Z;
  const maxR = ARENA_RADIUS - 0.45;
  const r = Math.hypot(lx, lz);
  if (r > maxR) {
    lx = (lx / r) * maxR;
    lz = (lz / r) * maxR;
  }
  return { x: lx, z: lz + ROPE_ANCHOR_Z };
}

function isNearPinataScreen(clientX, clientY, groundPt) {
  if (pinata.respawnTimer > 0) return false;
  const rect = glCanvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const pp = projectToScreen(pinata.px, pinata.y, ROPE_ANCHOR_Z + pinata.pz);
  if (Math.hypot(sx - pp.x, sy - pp.y) < 72) return true;
  if (groundPt && Math.hypot(groundPt.x - pinata.px, groundPt.z - (ROPE_ANCHOR_Z + pinata.pz)) < 1.55) return true;
  return false;
}

function startIfReady() {
  audio.ensure();
  audio.startMusic();
  if (state.phase === 'ready') {
    state.phase = 'playing';
  }
}

glCanvas.addEventListener('pointerdown', (e) => {
  if (state.phase === 'finale') return;
  startIfReady();
  const pt = screenToArena(e.clientX, e.clientY);
  if (!pt) return;
  const hitPinata = isNearPinataScreen(e.clientX, e.clientY, pt);
  spawnTapRipple(e.clientX, e.clientY, hitPinata ? '#ff4785' : '#ffe885');

  pointer.down = true;
  pointer.id = e.pointerId;
  pointer.activeTarget = true;
  pointer.wantsPinata = hitPinata;
  pointer.tx = hitPinata ? pinata.px : pt.x;
  pointer.tz = hitPinata ? ROPE_ANCHOR_Z + pinata.pz : pt.z;
  try { glCanvas.setPointerCapture(e.pointerId); } catch (_) {}

  // Instant responsive bat swing if already within sweet-spot strike range!
  if (hitPinata && human.dizzyTimer <= 0 && human.swingCd <= 0) {
    const dist = Math.hypot(human.x - pinata.px, human.z - (ROPE_ANCHOR_Z + pinata.pz));
    if (dist <= 2.25) {
      triggerBatSwing(human);
    }
  }
});

glCanvas.addEventListener('pointermove', (e) => {
  if (!pointer.down || e.pointerId !== pointer.id || state.phase === 'finale') return;
  const pt = screenToArena(e.clientX, e.clientY);
  if (!pt) return;
  pointer.activeTarget = true;
  pointer.wantsPinata = isNearPinataScreen(e.clientX, e.clientY, pt);
  pointer.tx = pt.x;
  pointer.tz = pt.z;
});

function releasePointer(e) {
  if (pointer.down && e.pointerId === pointer.id) {
    pointer.down = false;
    pointer.id = null;
  }
}
glCanvas.addEventListener('pointerup', releasePointer);
glCanvas.addEventListener('pointercancel', releasePointer);

window.addEventListener('keydown', (e) => {
  if (e.key === ' ' && !e.repeat) {
    e.preventDefault();
    if (state.phase === 'finale') return;
    startIfReady();
    if (human.dizzyTimer > 0) return;
    // Smart keyboard action: dash & smash Piñata if available, else scoop best treat!
    if (pinata.respawnTimer <= 0) {
      pointer.activeTarget = true;
      pointer.wantsPinata = true;
      pointer.tx = pinata.px;
      pointer.tz = ROPE_ANCHOR_Z + pinata.pz;
      if (Math.hypot(human.x - pinata.px, human.z - (ROPE_ANCHOR_Z + pinata.pz)) <= 2.25 && human.swingCd <= 0) {
        triggerBatSwing(human);
      }
    }
  }
});

muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.ensure();
  const muted = audio.toggleMute();
  iconSoundOn.toggleAttribute('hidden', muted);
  iconSoundOff.toggleAttribute('hidden', !muted);
});

btnReplay.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.ensure();
  resetGame();
});

// ==================== BAT SWING, COUNTER-SMASH, CACTUS BATTING & PIÑATA SHATTER! ====================
function triggerBatSwing(p) {
  if (p.swingCd > 0 || p.dizzyTimer > 0 || state.phase !== 'playing') return;
  const isFrenzy = p.spec.isPlayer && state.frenzyTimer > 0;
  p.swingTimer = 0.24;
  p.swingCd = isFrenzy ? 0.30 : 0.42;
  if (p.spec.isPlayer) audio.batSwing();

  // 1. Check if batting a nearby Prickly Cactus Bomb at a rival!
  for (const t of treats) {
    if (t.removed || !t.isHazard) continue;
    const d = Math.hypot(t.x - p.x, t.z - p.z);
    if (d < 1.35) {
      // Launch cactus bomb straight at nearest rival!
      let target = null;
      let bestD = 99;
      for (const o of players) {
        if (o === p) continue;
        const od = Math.hypot(o.x - t.x, o.z - t.z);
        if (od < bestD) { bestD = od; target = o; }
      }
      if (target) {
        const dx = target.x - t.x;
        const dz = target.z - t.z;
        const l = Math.hypot(dx, dz) || 1;
        t.vx = (dx / l) * 9.5;
        t.vz = (dz / l) * 9.5;
        t.vy = 3.2;
        t.battedBy = p;
        t.immuneTo = p;
        t.immuneTimer = 0.8;
        courtyard.spawnPaperBurst(t.x, 0.5, t.z, 10, false);
        audio.pinataWhack(false);
        if (p.spec.isPlayer) {
          spawnPopup(new THREE.Vector3(t.x, 1.5, t.z), 'CACTUS SMASH!!', '#32d66c', true);
        }
        return;
      }
    }
  }

  // 2. Check Piñata Sweet-Spot Strike!
  if (pinata.respawnTimer > 0 || !pinata.visual) return;
  const pWorldZ = ROPE_ANCHOR_Z + pinata.pz;
  const dx = pinata.px - p.x;
  const dz = pWorldZ - p.z;
  const dist = Math.hypot(dx, dz);
  if (dist > 2.25) return;

  // Face the Piñata cleanly
  p.facing = Math.atan2(dx, dz);
  p.smashes++;

  const speed = Math.hypot(pinata.vx, pinata.vz);
  const isCounter = speed > 2.8 && pinata.lastHitter && pinata.lastHitter !== p;
  const nx = dist > 0.01 ? dx / dist : Math.sin(p.facing);
  const nz = dist > 0.01 ? dz / dist : Math.cos(p.facing);
  const impulse = (isCounter ? 11.8 : isFrenzy ? 10.6 : 8.6);
  pinata.vx = nx * impulse;
  pinata.vz = nz * impulse;
  pinata.spinY += (Math.random() < 0.5 ? 1 : -1) * (isCounter ? 16 : 10);
  pinata.hitSquash = 1.0;
  pinata.lastHitter = p;
  pinata.hp -= (isCounter || isFrenzy) ? 2 : 1;

  // Direct Smash Score + Frenzy Meter Charge (generous so Golden Bat Frenzy shines 1-2x per round!)
  let smashPts = isCounter ? 160 : 70;
  if (pinata.tier === 'star') smashPts = Math.round(smashPts * 1.35);
  if (isFrenzy) smashPts = Math.round(smashPts * 1.4);
  if (state.fever) smashPts *= 2;
  p.score += smashPts;
  p.happyTimer = 0.45;

  const fxX = pinata.px;
  const fxY = pinata.y;
  const fxZ = pWorldZ;

  if (p.spec.isPlayer) {
    state.scorePopTimer = 0.16;
    state.combo++;
    state.comboTimer = 3.6;
    if (state.frenzyTimer <= 0) {
      state.frenzyMeter = Math.min(100, state.frenzyMeter + (isCounter ? 42 : 28));
      checkFrenzyActivation();
    }
  }

  if (pinata.hp <= 0) {
    // MEGA PIÑATA SHATTER EXPLOSION!!
    state.shatterCount++;
    const bonus = (pinata.tier === 'star' ? 280 : pinata.tier === 'rex' ? 200 : 150) * (state.fever ? 2 : 1);
    p.score += bonus;
    audio.pinataShatter();
    courtyard.spawnPaperBurst(fxX, fxY, fxZ, 34, true);
    burstPinataTreats(fxX, fxY, fxZ, pinata.tier === 'star' ? 22 : 18, true);
    spawnConfetti(36);
    state.hitStop = 0.08;
    state.hitFlash = 0.72;
    state.speedLines = 0.62;
    state.shake = 0.58;

    const label = pinata.tier === 'star'
      ? 'ROYAL GOLDEN STAR SHATTERED!!'
      : pinata.tier === 'rex'
        ? 'PARTY T-REX SHATTERED!!'
        : 'RAINBOW PIÑATA SHATTERED!!';
    showBottomBanner('🎉', label, 2.3);
    spawnPopup(new THREE.Vector3(fxX, fxY + 0.6, fxZ), p.spec.isPlayer ? `SHATTER!! +${smashPts + bonus}` : `${p.spec.name} POPPED IT!!`, '#ffe885', true);

    if (pinata.visual && pinata.visual.group.parent) pinataRoot.remove(pinata.visual.group);
    pinata.visual = null;
    pinata.respawnTimer = 1.65;
  } else {
    // Crisp Crack & Candy Spray!
    audio.pinataWhack(isCounter);
    courtyard.spawnPaperBurst(fxX, fxY, fxZ, isCounter ? 22 : 14, isCounter);
    burstPinataTreats(fxX, fxY, fxZ, isCounter ? 6 : 4, false);
    state.hitStop = isCounter ? 0.055 : p.spec.isPlayer ? 0.028 : 0;
    state.hitFlash = isCounter ? 0.55 : p.spec.isPlayer ? 0.25 : 0;
    if (isCounter) state.speedLines = 0.45;
    state.shake = Math.max(state.shake, isCounter ? 0.42 : 0.22);

    if (p.spec.isPlayer) {
      spawnPopup(
        new THREE.Vector3(fxX, fxY + 0.4, fxZ),
        isCounter ? `COUNTER SMASH!! +${smashPts}` : `CRACK!! +${smashPts}`,
        isCounter ? '#ff4785' : '#ffe885',
        isCounter
      );
    }
  }
}

function checkFrenzyActivation() {
  if (state.frenzyTimer <= 0 && state.frenzyMeter >= 100) {
    state.frenzyMeter = 0;
    state.frenzyTimer = 5.6;
    state.hitFlash = 0.68;
    state.speedLines = 0.55;
    audio.frenzyStart();
    courtyard.spawnPaperBurst(human.x, 1.2, human.z, 22, true);
    showBottomBanner('✨', 'GOLDEN BAT FRENZY!!', 2.3);
  }
}

// ==================== HUD, FINALE & RESET ====================
function showBottomBanner(ico, text, dur = 2.0) {
  bannerIcoEl.textContent = ico;
  bannerTextEl.textContent = text;
  bottomBannerEl.classList.remove('hidden');
  state.bannerTimer = dur;
}

function spawnPopup(worldPos, text, color = '#ffe885', big = false) {
  const p = worldPos.clone().project(camera);
  if (p.z > 1) return;
  const sx = (p.x * 0.5 + 0.5) * viewW;
  const sy = (-p.y * 0.5 + 0.5) * viewH;
  for (const prev of popups2D) prev.y -= 36;
  if (popups2D.length >= 2) popups2D.shift();
  popups2D.push({
    x: Math.max(92, Math.min(viewW - 92, sx)),
    y: Math.max(132, Math.min(viewH - 122, sy - 16)),
    text,
    color,
    big,
    life: 0,
    maxLife: big ? 0.96 : 0.72,
  });
}

function spawnConfetti(count = 72) {
  const cols = ['#ff3870', '#ffe885', '#1ec9b6', '#ff9d2e', '#8c52ff', '#fffaf0'];
  for (let i = 0; i < count; i++) {
    confetti2D.push({
      x: Math.random() * viewW,
      y: -14 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 72,
      vy: 92 + Math.random() * 155,
      w: 7 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      ang: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 10,
      col: cols[i % cols.length],
    });
  }
}

function getSortedPlayers() {
  return [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.spec.isPlayer ? -1 : 1;
  });
}

function updateHUD(dt = 0) {
  const sorted = getSortedPlayers();
  const rank = sorted.indexOf(human) + 1;

  if (state.phase === 'playing' && dt > 0) {
    const diff = human.score - state.displayedScore;
    if (Math.abs(diff) <= 3) state.displayedScore = human.score;
    else state.displayedScore += Math.sign(diff) * Math.max(3, Math.ceil(Math.abs(diff) * Math.min(1, dt * 18)));
  } else {
    state.displayedScore = human.score;
  }

  playerScoreEl.textContent = `${state.displayedScore}`;
  playerRankEl.textContent = `#${rank}`;
  scorePillEl.classList.toggle('pop', state.scorePopTimer > 0);

  const fPct = state.frenzyTimer > 0 ? (state.frenzyTimer / 5.6) * 100 : state.frenzyMeter;
  frenzyFillEl.style.width = `${Math.max(0, Math.min(100, fPct)).toFixed(1)}%`;

  const secs = Math.max(0, Math.ceil(state.timeLeft));
  timerValEl.textContent = `00:${String(secs).padStart(2, '0')}`;
  phaseTagEl.textContent = state.fever ? '2× FEVER' : 'FIESTA';
  timerPillEl.classList.toggle('urgent', state.phase === 'playing' && state.timeLeft <= 12.0);
}

function triggerFinale() {
  if (state.phase === 'finale') return;
  state.phase = 'finale';
  state.timeLeft = 0;
  state.finaleTimer = 0;
  state.displayedScore = human.score;
  audio.setFever(false);

  // Cleanly hide hanging Piñata & rope so the Crowned Champion owns center stage!
  if (pinata.visual && pinata.visual.group.parent) pinataRoot.remove(pinata.visual.group);
  pinata.visual = null;
  courtyard.updateRopeAndShadow(new THREE.Vector3(), 0, 0, false, false);

  const sorted = getSortedPlayers();
  state.winner = sorted[0];
  const playerWon = state.winner === human;
  for (const p of players) p.visual.crown.visible = (p === state.winner);

  audio.finaleFanfare(playerWon);
  spawnConfetti(88);
  showBottomBanner('👑', playerWon ? 'YOU ARE THE FIESTA CHAMPION!!' : `${state.winner.spec.name} RULES THE FIESTA!`, 2.6);

  const myPlace = sorted.indexOf(human) + 1;
  resPlaceEl.textContent = ['1ST', '2ND', '3RD', '4TH'][myPlace - 1] || '4TH';
  resKickerEl.textContent = playerWon ? 'FIESTA CHAMPION!' : 'CANDY SHOWDOWN!';
  resHeadlineEl.textContent = playerWon
    ? 'CAPY RULES THE PATIO!'
    : `${state.winner.spec.name} TAKES THE CROWN!`;

  podiumListEl.innerHTML = sorted
    .map((p, i) => `
      <div class="standing-row ${p.spec.isPlayer ? 'is-me' : ''}">
        <span class="standing-left">
          <span>#${i + 1}</span>
          <span class="standing-dot" style="background:${p.spec.hex}"></span>
          <span>${p.spec.name}${p.spec.isPlayer ? ' (YOU)' : ''} · ${p.collected} 🍬</span>
        </span>
        <span class="standing-pts">${p.score}</span>
      </div>
    `)
    .join('');

  updateHUD(0);
}

function resetGame() {
  for (const t of treats) if (t.group.parent) treatsGroup.remove(t.group);
  treats = [];

  players.forEach((p, idx) => {
    p.x = p.spec.startPos[0];
    p.z = ROPE_ANCHOR_Z + p.spec.startPos[1];
    p.vx = 0;
    p.vz = 0;
    p.facing = p.spec.facing;
    p.score = 0;
    p.collected = 0;
    p.smashes = 0;
    p.swingTimer = 0;
    p.swingCd = 0;
    p.dizzyTimer = 0;
    p.happyTimer = 0;
    p.aiThink = 0.25 + idx * 0.22;
    p.visual.root.position.set(p.x, 0, p.z);
    p.visual.root.rotation.y = p.facing;
    p.visual.root.scale.setScalar(1);
    p.visual.crown.visible = false;
    p.visual.dizzyRing.visible = false;
    p.visual.happyMouth.visible = false;
    p.visual.batMesh.material = p.visual.batMat;
    p.visual.batPivot.visible = true;
    p.visual.frenzyAura.visible = false;
    updateBasketVisual(p);
  });

  mountPinata(0, false);

  // Scatter 4 inviting starter candies around the sunlit Talavera mosaic so Frame 1 bursts with color!
  const starterSpots = [[-1.65, 1.35, 'candy'], [1.65, 1.35, 'lollipop'], [-1.75, -1.45, 'star'], [1.75, -1.45, 'candy']];
  for (const [sx, sz, kind] of starterSpots) {
    spawnTreat(kind, sx, 0.34, ROPE_ANCHOR_Z + sz, 0, 0, 0);
  }

  state.phase = 'ready';
  state.timeLeft = ROUND_TIME;
  state.finaleTimer = 0;
  state.fever = false;
  state.frenzyMeter = 0;
  state.frenzyTimer = 0;
  state.combo = 0;
  state.comboTimer = 0;
  state.displayedScore = 0;
  state.scorePopTimer = 0;
  state.hitStop = 0;
  state.hitFlash = 0;
  state.speedLines = 0;
  state.shake = 0;
  state.bannerTimer = 0;
  state.shatterCount = 0;
  state.winner = null;

  pointer.down = false;
  pointer.id = null;
  pointer.activeTarget = false;
  pointer.wantsPinata = false;

  audio.setFever(false);
  popups2D.length = 0;
  tapRipples2D.length = 0;
  confetti2D.length = 0;
  bottomBannerEl.classList.add('hidden');
  resultPanelEl.classList.add('hidden');
  scorePillEl.classList.remove('pop');

  frenzyFillEl.style.transition = 'none';
  frenzyFillEl.style.width = '0%';
  void frenzyFillEl.offsetWidth;
  frenzyFillEl.style.transition = '';

  camera.position.set(0, 11.4, 12.6);
  camera.lookAt(0, 0.72, -0.45);
  updateHUD(0);
}

// ==================== 60FPS PHYSICS & PARTY SIMULATION ====================
function stepSimulation(dt, elapsed) {
  if (state.phase === 'playing') {
    state.timeLeft -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }
    if (state.frenzyTimer > 0) {
      state.frenzyTimer = Math.max(0, state.frenzyTimer - dt);
      human.visual.batMesh.material = human.visual.batGoldMat;
      human.visual.frenzyAura.visible = true;
      human.visual.frenzyAura.rotation.z = elapsed * 5.0;
    } else {
      human.visual.batMesh.material = human.visual.batMat;
      human.visual.frenzyAura.visible = false;
    }

    // Final 12s: ROYAL GOLDEN STAR PIÑATA & 2× FIESTA FEVER!!
    if (!state.fever && state.timeLeft <= 12.0) {
      state.fever = true;
      state.speedLines = 0.55;
      audio.setFever(true);
      showBottomBanner('⭐', '2× FIESTA FEVER · GOLDEN STAR PIÑATA!!', 2.5);
      if (pinata.tier !== 'star') {
        mountPinata(2, true);
      }
    }

    if (state.timeLeft <= 0) {
      triggerFinale();
      return;
    }
  }

  // 1. Update 3D Swinging Pendulum Piñata Physics!
  if (state.phase !== 'finale') {
    if (pinata.respawnTimer > 0) {
      pinata.respawnTimer -= dt;
      courtyard.updateRopeAndShadow(new THREE.Vector3(), 0, elapsed, false, false);
      if (pinata.respawnTimer <= 0) {
        const nextTier = state.fever ? 2 : Math.min(2, pinata.tierIdx + 1);
        mountPinata(nextTier, true);
        const dropName = pinata.tier === 'star' ? 'ROYAL GOLDEN STAR DROPPED IN!!' : 'PARTY T-REX PIÑATA DROPPED IN!!';
        showBottomBanner('🎊', dropName, 2.0);
        audio.frenzyStart();
      }
    } else if (pinata.visual) {
      // Gentle idle breeze in ready phase, true damped 3D pendulum during play!
      if (state.phase === 'ready') {
        pinata.px = Math.sin(elapsed * 1.8) * 0.42;
        pinata.pz = Math.cos(elapsed * 1.3) * 0.22;
        pinata.spinY = Math.sin(elapsed * 0.9) * 0.35;
      } else {
        const k = 22.0 / ROPE_LEN;
        pinata.vx -= k * pinata.px * dt;
        pinata.vz -= k * pinata.pz * dt;
        const damp = Math.exp(-0.92 * dt);
        pinata.vx *= damp;
        pinata.vz *= damp;
        pinata.px += pinata.vx * dt;
        pinata.pz += pinata.vz * dt;
        const r = Math.hypot(pinata.px, pinata.pz);
        if (r > 3.10) {
          const s = 3.10 / r;
          pinata.px *= s;
          pinata.pz *= s;
          pinata.vx *= -0.55;
          pinata.vz *= -0.55;
        }
        pinata.spinY += (pinata.vx * 0.9 - pinata.spinY * 1.8) * dt;
      }

      pinata.dropY = Math.max(0, pinata.dropY - dt * 11.5);
      const rSq = pinata.px * pinata.px + pinata.pz * pinata.pz;
      pinata.y = ROPE_ANCHOR_Y - Math.sqrt(Math.max(4.0, ROPE_LEN * ROPE_LEN - rSq)) + pinata.dropY;

      const pg = pinata.visual.group;
      pg.position.set(pinata.px, pinata.y, ROPE_ANCHOR_Z + pinata.pz);
      pg.rotation.set(pinata.pz * 0.22, pinata.spinY, -pinata.px * 0.22);

      // Crack glow seams & excited tremble when near shatter!
      pinata.visual.crackRing.visible = pinata.hp <= 2;
      pinata.visual.crackRing2.visible = pinata.hp <= 1;
      if (pinata.hitSquash > 0.01) {
        pinata.hitSquash = Math.max(0, pinata.hitSquash - dt * 5.0);
        const sq = Math.sin(pinata.hitSquash * Math.PI) * 0.30;
        pg.scale.set(1 + sq, 1 - sq * 0.65, 1 + sq);
      } else if (pinata.hp === 1) {
        const vib = 1 + Math.sin(elapsed * 32) * 0.04;
        pg.scale.set(vib, 2 - vib, vib);
      } else {
        pg.scale.set(1, 1, 1);
      }

      const speed = Math.hypot(pinata.vx, pinata.vz);
      const counterWin = speed > 2.8 && pinata.lastHitter && !pinata.lastHitter.spec.isPlayer;
      courtyard.updateRopeAndShadow(pg.position, pinata.visual.topOffsetY, elapsed, counterWin, true);

      // PIÑATA BOWLING!! Fast-swinging Piñata physically bonks rival diners in its path!
      if (pinata.bowlCd > 0) pinata.bowlCd -= dt;
      if (state.phase === 'playing' && speed > 4.2 && pinata.bowlCd <= 0 && pinata.lastHitter) {
        for (const p of players) {
          if (p === pinata.lastHitter || p.dizzyTimer > 0) continue;
          const d = Math.hypot(p.x - pinata.px, p.z - (ROPE_ANCHOR_Z + pinata.pz));
          if (d < 1.15) {
            pinata.bowlCd = 0.55;
            p.dizzyTimer = 1.45;
            p.vx = pinata.vx * 0.85;
            p.vz = pinata.vz * 0.85;
            spillBasketCandies(p, 3, pinata.lastHitter);
            audio.bonkRival();
            courtyard.spawnPaperBurst(p.x, 1.1, p.z, 14, false);
            if (pinata.lastHitter.spec.isPlayer) {
              human.score += 120;
              state.scorePopTimer = 0.16;
              state.hitStop = 0.04;
              state.shake = 0.36;
              showBottomBanner('🎳', `PIÑATA BOWLED ${p.spec.name}!! +120`, 1.9);
              spawnPopup(new THREE.Vector3(p.x, 1.9, p.z), 'PIÑATA BOWL!! +120', '#1ec9b6', true);
            }
            break;
          }
        }
      }
    }
  }

  // 2. Update Bouncing 3D Candies, Giant Lollipops, Golden Stars & Prickly Cactus Bombs!
  for (let i = treats.length - 1; i >= 0; i--) {
    const t = treats[i];
    if (t.removed) {
      if (t.group.parent) treatsGroup.remove(t.group);
      treats.splice(i, 1);
      continue;
    }
    t.age += dt;
    if (t.immuneTimer > 0) t.immuneTimer -= dt;
    if (t.age >= t.life) {
      t.removed = true;
      if (t.group.parent) treatsGroup.remove(t.group);
      treats.splice(i, 1);
      continue;
    }

    // Gravity + Bouncy Terracotta Patio Restitution + Curb Wall Bounce!
    const restY = t.kind === 'lollipop' ? 0.28 : 0.22;
    if (t.y > restY || t.vy !== 0) {
      t.vy -= 17.5 * dt;
      t.y += t.vy * dt;
      if (t.y <= restY) {
        t.y = restY;
        if (Math.abs(t.vy) > 1.4) {
          t.vy = -t.vy * 0.48;
          t.vx *= 0.80;
          t.vz *= 0.80;
        } else {
          t.vy = 0;
        }
      }
    }
    t.x += t.vx * dt;
    t.z += t.vz * dt;
    const damp = Math.exp((t.y > restY + 0.05 ? -0.45 : -3.8) * dt);
    t.vx *= damp;
    t.vz *= damp;

    // Strict Arena Curb Wall Containment (ZERO candy clipping through curb!)
    const lx = t.x;
    const lz = t.z - ROPE_ANCHOR_Z;
    const r = Math.hypot(lx, lz);
    const maxR = ARENA_RADIUS - t.radius - 0.08;
    if (r > maxR && r > 0.001) {
      const nx = lx / r;
      const nz = lz / r;
      t.x = nx * maxR;
      t.z = ROPE_ANCHOR_Z + nz * maxR;
      const dot = t.vx * nx + t.vz * nz;
      if (dot > 0) {
        t.vx -= 1.65 * dot * nx;
        t.vz -= 1.65 * dot * nz;
      }
    }

    t.group.position.set(t.x, t.y + (t.vy === 0 ? Math.sin(elapsed * 5 + t.spin) * 0.04 : 0), t.z);
    t.group.rotation.y += dt * (t.kind === 'star' ? 3.4 : 1.8);

    // Pickup / Hazard Collision Check (with Golden Bat Frenzy Magnetic Vacuum!)
    if (state.phase === 'playing') {
      for (const p of players) {
        if (p.dizzyTimer > 0) continue;
        if (t.immuneTimer > 0 && t.immuneTo === p) continue;
        const d = Math.hypot(p.x - t.x, p.z - t.z);

        // Magnetic Vacuum Pull during Golden Bat Frenzy!
        if (!t.isHazard && p.spec.isPlayer && state.frenzyTimer > 0 && d < 2.4 && d > 0.72) {
          t.x += ((p.x - t.x) / d) * 11 * dt;
          t.z += ((p.z - t.z) / d) * 11 * dt;
        }

        if (d < 0.78 + t.radius * 0.45) {
          t.removed = true;
          if (t.group.parent) treatsGroup.remove(t.group);
          if (t.isHazard) {
            p.dizzyTimer = 1.45;
            spillBasketCandies(p, 2, t.battedBy);
            audio.cactusBoom();
            courtyard.spawnPaperBurst(t.x, 0.7, t.z, 16, false);
            if (p.spec.isPlayer) {
              state.combo = 0;
              state.shake = 0.38;
              showBottomBanner('🌵', 'OUCH! PRICKLY CACTUS BOMB!!', 1.8);
              spawnPopup(new THREE.Vector3(p.x, 1.8, p.z), 'OUCH!! -45', '#ff4785', true);
            } else if (t.battedBy && t.battedBy.spec.isPlayer) {
              human.score += 100;
              state.scorePopTimer = 0.16;
              showBottomBanner('🌵', `CACTUS PRANK ON ${p.spec.name}!! +100`, 1.9);
              spawnPopup(new THREE.Vector3(p.x, 1.8, p.z), 'PRANKED!! +100', '#32d66c', true);
            }
          } else {
            let pts = t.pts;
            if (p.spec.isPlayer && state.frenzyTimer > 0) pts = Math.round(pts * 1.5);
            if (state.fever) pts *= 2;
            p.score += pts;
            p.collected++;
            p.happyTimer = 0.32;
            updateBasketVisual(p);
            if (p.spec.isPlayer) {
              state.combo++;
              state.comboTimer = 3.2;
              state.scorePopTimer = 0.14;
              if (state.frenzyTimer <= 0) {
                state.frenzyMeter = Math.min(100, state.frenzyMeter + t.frenzyGain);
                checkFrenzyActivation();
              }
              audio.candyScoop(t.kind, state.combo);
              if (t.kind !== 'candy') {
                courtyard.spawnRing(t.x, t.z, t.kind === 'star' ? 0xffe875 : 0xff4785, 1.65, 0.08);
                spawnPopup(
                  new THREE.Vector3(t.x, 1.35, t.z),
                  t.kind === 'star' ? `+${pts} GOLD STAR!!` : `+${pts} LOLLIPOP!`,
                  t.kind === 'star' ? '#ffe885' : '#ff69b4',
                  true
                );
              }
            }
          }
          break;
        }
      }
    }
  }

  // 3. Update All 4 Fiesta Party Animals (Smooth Movement + Smart Competitive AI + Elastic Bump-Steals!)
  for (const p of players) {
    if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);
    if (p.swingCd > 0) p.swingCd = Math.max(0, p.swingCd - dt);
    if (p.dizzyTimer > 0) p.dizzyTimer = Math.max(0, p.dizzyTimer - dt);
    if (p.happyTimer > 0) p.happyTimer = Math.max(0, p.happyTimer - dt);

    let moveSpd = 0;

    if (state.phase === 'playing' && p.dizzyTimer <= 0) {
      let goalX = p.x;
      let goalZ = p.z;
      let hasGoal = false;

      if (p.spec.isPlayer) {
        if (pointer.activeTarget) {
          if (pointer.wantsPinata && pinata.respawnTimer <= 0) {
            pointer.tx = pinata.px;
            pointer.tz = ROPE_ANCHOR_Z + pinata.pz;
          }
          goalX = pointer.tx;
          goalZ = pointer.tz;
          hasGoal = true;
        }
      } else {
        // Competitive Party AI: balances rushing loose candies & whacking the Piñata!
        p.aiThink -= dt;
        if (p.aiThink <= 0) {
          p.aiThink = 0.24 + Math.random() * 0.24;
          let bestTreat = null;
          let bestVal = -1;
          for (const t of treats) {
            if (t.removed || t.isHazard) continue;
            if (t.immuneTimer > 0 && t.immuneTo === p) continue;
            const d = Math.hypot(t.x - p.x, t.z - p.z);
            const val = t.pts / (d + 1.1);
            if (val > bestVal) { bestVal = val; bestTreat = t; }
          }
          const shouldHitPinata = pinata.respawnTimer <= 0 && (!bestTreat || (bestVal < 26 && Math.random() < 0.58));
          if (shouldHitPinata) {
            p.aiWantPinata = true;
            p.aiTargetX = pinata.px;
            p.aiTargetZ = ROPE_ANCHOR_Z + pinata.pz;
          } else if (bestTreat) {
            p.aiWantPinata = false;
            p.aiTargetX = bestTreat.x;
            p.aiTargetZ = bestTreat.z;
          }
        }
        goalX = p.aiWantPinata && pinata.respawnTimer <= 0 ? pinata.px : p.aiTargetX;
        goalZ = p.aiWantPinata && pinata.respawnTimer <= 0 ? ROPE_ANCHOR_Z + pinata.pz : p.aiTargetZ;
        hasGoal = true;
      }

      if (hasGoal) {
        const dx = goalX - p.x;
        const dz = goalZ - p.z;
        const d = Math.hypot(dx, dz);
        const maxSpd = p.spec.isPlayer ? (state.frenzyTimer > 0 ? 7.4 : 6.2) : (state.fever ? 5.95 : 5.15);

        // Auto-swing when entering Piñata sweet-spot ring!
        if (pinata.respawnTimer <= 0) {
          const pd = Math.hypot(pinata.px - p.x, (ROPE_ANCHOR_Z + pinata.pz) - p.z);
          const wantHit = p.spec.isPlayer ? (pointer.wantsPinata || pd < 1.52) : p.aiWantPinata;
          if (wantHit && pd < 1.92 && p.swingCd <= 0) {
            triggerBatSwing(p);
            if (p.spec.isPlayer) pointer.wantsPinata = false;
          }
        }

        if (d > 0.22) {
          const spd = Math.min(maxSpd, d * 8.5);
          p.vx += ((dx / d) * spd - p.vx) * Math.min(1, 14 * dt);
          p.vz += ((dz / d) * spd - p.vz) * Math.min(1, 14 * dt);
          const wantYaw = Math.atan2(dx, dz);
          let diff = wantYaw - p.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          p.facing += diff * Math.min(1, 14 * dt);
        } else {
          p.vx *= Math.exp(-12 * dt);
          p.vz *= Math.exp(-12 * dt);
          if (p.spec.isPlayer && !pointer.down) pointer.activeTarget = false;
        }
      }
    } else {
      p.vx *= Math.exp(-6 * dt);
      p.vz *= Math.exp(-6 * dt);
    }

    if (state.phase !== 'finale') {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      // Strict Arena Curb Containment (ZERO character-through-curb clipping!)
      const lx = p.x;
      const lz = p.z - ROPE_ANCHOR_Z;
      const r = Math.hypot(lx, lz);
      const maxR = ARENA_RADIUS - 0.56;
      if (r > maxR && r > 0.001) {
        p.x = (lx / r) * maxR;
        p.z = ROPE_ANCHOR_Z + (lz / r) * maxR;
      }
      moveSpd = Math.hypot(p.vx, p.vz);
      if (moveSpd > 2.2) {
        p.dustTimer -= dt;
        if (p.dustTimer <= 0) {
          p.dustTimer = 0.14;
          courtyard.spawnDust(p.x, p.z);
        }
      }
    }
  }

  // 4. Pairwise Character Elastic Separation + Frenzy Bump-Steal (ZERO Character-Through-Character Clipping!)
  if (state.phase === 'playing') {
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        const a = players[i];
        const b = players[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        const minD = 1.12;
        if (d < minD) {
          const nx = d > 0.001 ? dx / d : 1;
          const nz = d > 0.001 ? dz / d : 0;
          const push = (minD - d) * 0.52;
          a.x -= nx * push;
          a.z -= nz * push;
          b.x += nx * push;
          b.z += nz * push;

          // Golden Bat Frenzy Bump-Bonk Steal!!
          if (state.frenzyTimer > 0 && (a.spec.isPlayer || b.spec.isPlayer)) {
            const rival = a.spec.isPlayer ? b : a;
            if (rival.dizzyTimer <= 0) {
              const s = a.spec.isPlayer ? 1 : -1;
              rival.vx = nx * s * 6.5;
              rival.vz = nz * s * 6.5;
              rival.dizzyTimer = 1.0;
              spillBasketCandies(rival, 2, human);
              audio.bonkRival();
              courtyard.spawnPaperBurst(rival.x, 1.0, rival.z, 10, false);
              spawnPopup(new THREE.Vector3(rival.x, 1.75, rival.z), 'BONK! STEAL!', '#ffe885', true);
            }
          }
        }
      }
    }
  }

  // 5. Update 3D Toy Character Animations, Bat Swings & Crowned Champion Stage!
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    const v = p.visual;
    v.dizzyRing.visible = p.dizzyTimer > 0;
    if (p.dizzyTimer > 0) v.dizzyRing.rotation.y += dt * 7.5;
    v.happyMouth.visible = p.happyTimer > 0 || (state.phase === 'finale' && p === state.winner);

    if (state.phase === 'finale') {
      if (p === state.winner) {
        v.batPivot.visible = false;
        v.root.position.lerp(new THREE.Vector3(0, 1.75, -1.15), Math.min(1, 4.5 * dt));
        v.root.rotation.y += (0 - v.root.rotation.y) * Math.min(1, 6 * dt);
        v.root.scale.lerp(new THREE.Vector3(1.42, 1.42, 1.42), Math.min(1, 4.5 * dt));
        v.rig.position.y = Math.abs(Math.sin(elapsed * 7.5)) * 0.42;
        v.head.rotation.z = Math.sin(elapsed * 7.5) * 0.14;
        v.pawL.rotation.z = -2.1 + Math.sin(elapsed * 14) * 0.45;
      } else {
        const ang = (i / 3) * Math.PI + 0.35;
        const fx = Math.cos(ang) * 3.15;
        const fz = ROPE_ANCHOR_Z + Math.sin(ang) * 2.1 - 0.8;
        v.root.position.lerp(new THREE.Vector3(fx, 0, fz), Math.min(1, 3.5 * dt));
        v.root.rotation.y += (Math.atan2(-fx, -fz) - v.root.rotation.y) * Math.min(1, 4 * dt);
        v.rig.position.y = Math.sin(elapsed * 3.2 + i) * 0.04;
      }
      continue;
    }

    v.root.position.set(p.x, 0, p.z);
    v.root.rotation.y = p.facing;

    const spd = Math.hypot(p.vx, p.vz);
    if (p.dizzyTimer > 0) {
      v.head.rotation.z = Math.sin(elapsed * 12) * 0.28;
      v.rig.position.y = 0;
      v.batPivot.rotation.set(0, 0, 0.5);
    } else if (p.swingTimer > 0) {
      // Crisp Front-Arc 3D Bat Uppercut Smash (completely outside torso — ZERO body/head clipping!)
      const u = 1 - p.swingTimer / 0.24;
      const swingArc = Math.sin(u * Math.PI);
      v.rig.position.y = swingArc * 0.42;
      v.batPivot.rotation.set(-0.35 - swingArc * 1.15, swingArc * 1.45, -0.25);
      v.head.rotation.z = -swingArc * 0.18;
    } else {
      const hop = spd > 0.35 ? Math.abs(Math.sin(elapsed * 14 + i)) * 0.16 : Math.sin(elapsed * 3.2 + i) * 0.03;
      v.rig.position.y = hop;
      v.footL.position.z = spd > 0.35 ? 0.06 + Math.sin(elapsed * 14 + i) * 0.16 : 0.06;
      v.footR.position.z = spd > 0.35 ? 0.06 - Math.sin(elapsed * 14 + i) * 0.16 : 0.06;
      v.head.rotation.z = spd > 0.35 ? Math.sin(elapsed * 14 + i) * 0.09 : 0;
      v.batPivot.rotation.set(0.10, -0.18, 0.14 + Math.sin(elapsed * 4 + i) * 0.06);
      v.pawL.rotation.z = -0.5 + (spd > 0.35 ? Math.sin(elapsed * 14 + i) * 0.35 : 0);
    }
  }
}

// ==================== RESPONSIVE CAMERA & 2D FEEDBACK OVERLAY ====================
let viewW = 390;
let viewH = 844;

function resize() {
  viewW = shell.clientWidth || window.innerWidth;
  viewH = shell.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setSize(viewW, viewH, false);
  const aspect = viewW / viewH;
  camera.aspect = aspect;
  const targetHalfTanX = 0.345;
  const vFovRad = 2 * Math.atan(targetHalfTanX / Math.max(0.42, aspect));
  camera.fov = Math.max(44, Math.min(70, THREE.MathUtils.radToDeg(vFovRad)));
  camera.updateProjectionMatrix();
  postFX.resize(Math.floor(viewW * dpr), Math.floor(viewH * dpr));

  fxCanvas.width = Math.floor(viewW * dpr);
  fxCanvas.height = Math.floor(viewH * dpr);
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function projectToScreen(x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  return { x: (v.x * 0.5 + 0.5) * viewW, y: (-v.y * 0.5 + 0.5) * viewH, z: v.z };
}

function drawOverlay2D(dt, elapsed) {
  fxCtx.clearRect(0, 0, viewW, viewH);

  // 0. Radial Golden Fiesta Speed-Lines Flash on Shatter / Counter-Smash / Frenzy!
  if (state.speedLines > 0.01) {
    fxCtx.save();
    fxCtx.globalAlpha = Math.min(0.60, state.speedLines * 1.1);
    const cx = viewW * 0.5;
    const cy = viewH * 0.48;
    const maxR = Math.hypot(viewW, viewH) * 0.62;
    fxCtx.strokeStyle = '#ffe878';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + elapsed * 2.5;
      const r1 = maxR * (0.58 + (i % 3) * 0.06);
      fxCtx.lineWidth = i % 2 === 0 ? 3.5 : 1.8;
      fxCtx.beginPath();
      fxCtx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      fxCtx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  // 0b. Crisp Touch Feedback Ripples
  for (let i = tapRipples2D.length - 1; i >= 0; i--) {
    const tr = tapRipples2D[i];
    tr.life += dt;
    if (tr.life >= tr.maxLife) { tapRipples2D.splice(i, 1); continue; }
    const u = tr.life / tr.maxLife;
    fxCtx.save();
    fxCtx.globalAlpha = (1 - u) * 0.85;
    fxCtx.strokeStyle = tr.col;
    fxCtx.lineWidth = 3 * (1 - u * 0.5);
    fxCtx.beginPath();
    fxCtx.arc(tr.x, tr.y, 10 + u * 34, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 1. Live Rival Floating Score Badges + Piñata Crack HP Dots!
  if (state.phase === 'playing') {
    const leader = getSortedPlayers()[0];
    for (const p of players) {
      if (p.spec.isPlayer) continue;
      const sp = projectToScreen(p.x, 1.98, p.z);
      const tag = `${p === leader && p.score > 0 ? '♛ ' : ''}${p.spec.name} ${p.score}`;
      fxCtx.save();
      fxCtx.font = '900 10.5px "Arial Rounded MT Bold", sans-serif';
      const tw = fxCtx.measureText(tag).width;
      const pw = tw + 14;
      const bx = Math.max(pw * 0.5 + 6, Math.min(viewW - pw * 0.5 - 6, sp.x));
      const by = Math.max(66, Math.min(viewH - 72, sp.y - 4));
      fxCtx.fillStyle = 'rgba(56, 24, 20, 0.86)';
      fxCtx.strokeStyle = p === leader && p.score > 0 ? '#ffe885' : p.spec.hex;
      fxCtx.lineWidth = 1.6;
      fxCtx.beginPath();
      fxCtx.roundRect(bx - pw * 0.5, by - 9, pw, 18, 9);
      fxCtx.fill();
      fxCtx.stroke();
      fxCtx.fillStyle = '#fffaf0';
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      fxCtx.fillText(tag, bx, by + 0.5);
      fxCtx.restore();
    }

    // Crisp Mini HP Pip Bar right above the Swinging Piñata so every player sees how close it is to SHATTERING!
    if (pinata.visual && pinata.respawnTimer <= 0) {
      const pp = projectToScreen(pinata.px, pinata.y + 1.25, ROPE_ANCHOR_Z + pinata.pz);
      const n = pinata.maxHp;
      const gap = 12;
      const startX = pp.x - ((n - 1) * gap) * 0.5;
      fxCtx.save();
      for (let i = 0; i < n; i++) {
        fxCtx.beginPath();
        fxCtx.arc(startX + i * gap, Math.max(78, pp.y), 4.5, 0, Math.PI * 2);
        fxCtx.fillStyle = i < pinata.hp ? (pinata.hp === 1 ? '#ff4785' : '#ffe885') : 'rgba(56, 24, 20, 0.65)';
        fxCtx.fill();
        fxCtx.strokeStyle = '#381814';
        fxCtx.lineWidth = 1.8;
        fxCtx.stroke();
      }
      fxCtx.restore();
    }
  }

  // 2. Open-and-Play Animated Gloved Hand Pointing Right at the Swinging Rainbow Piñata!
  if (state.phase === 'ready' && pinata.visual) {
    const pt = projectToScreen(pinata.px, pinata.y - 0.15, ROPE_ANCHOR_Z + pinata.pz);
    const bob = Math.abs(Math.sin(elapsed * 4.5));

    fxCtx.save();
    fxCtx.beginPath();
    fxCtx.arc(pt.x, pt.y, 20 + (1 - bob) * 16, 0, Math.PI * 2);
    fxCtx.strokeStyle = `rgba(255, 232, 133, ${0.40 + bob * 0.55})`;
    fxCtx.lineWidth = 3.2;
    fxCtx.stroke();

    fxCtx.translate(pt.x + 36, pt.y + 34 - bob * 9);
    fxCtx.scale(0.84, 0.84);
    fxCtx.rotate(-0.42);
    fxCtx.fillStyle = '#fffdf8';
    fxCtx.strokeStyle = '#381814';
    fxCtx.lineWidth = 2.6;
    fxCtx.beginPath();
    fxCtx.roundRect(-12, -4, 24, 22, 9);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.beginPath();
    fxCtx.roundRect(-5, -22, 10, 22, 5);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.fillStyle = '#e62e6b';
    fxCtx.beginPath();
    fxCtx.roundRect(-13, 15, 26, 9, 4);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.restore();

    const pillY = viewH - 34;
    const msg = 'TAP PIÑATA TO SMASH · DRAG TO SCOOP!';
    fxCtx.save();
    fxCtx.font = '900 13px "Arial Rounded MT Bold", "Arial Black", sans-serif';
    const tw = fxCtx.measureText(msg).width;
    const pw = Math.min(viewW - 20, tw + 26);
    fxCtx.fillStyle = 'rgba(56, 24, 20, 0.94)';
    fxCtx.strokeStyle = '#f5c956';
    fxCtx.lineWidth = 2.2;
    fxCtx.beginPath();
    fxCtx.roundRect(viewW * 0.5 - pw * 0.5, pillY - 16, pw, 32, 16);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.fillStyle = '#ffe885';
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillText(msg, viewW * 0.5, pillY + 0.5);
    fxCtx.restore();
  }

  // 3. Sleek Combo Pill on Bottom Edge
  if (state.phase === 'playing' && state.bannerTimer <= 0 && state.combo >= 4) {
    const pillY = viewH - 28;
    const txt = `CANDY STREAK ×${state.combo}`;
    fxCtx.save();
    fxCtx.font = '900 15px "Arial Rounded MT Bold", "Arial Black", sans-serif';
    const tw = fxCtx.measureText(txt).width;
    const pw = tw + 28;
    fxCtx.fillStyle = 'rgba(56, 24, 20, 0.94)';
    fxCtx.strokeStyle = '#f5c956';
    fxCtx.lineWidth = 2.2;
    fxCtx.beginPath();
    fxCtx.roundRect(viewW * 0.5 - pw * 0.5, pillY - 15, pw, 30, 15);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.fillStyle = '#ffe885';
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillText(txt, viewW * 0.5, pillY + 0.5);
    fxCtx.restore();
  }

  // 4. Stacked Non-Overlapping Floating Popups
  for (let i = popups2D.length - 1; i >= 0; i--) {
    const p = popups2D[i];
    p.life += dt;
    if (p.life >= p.maxLife) { popups2D.splice(i, 1); continue; }
    const u = p.life / p.maxLife;
    const alpha = u < 0.72 ? 1 : 1 - (u - 0.72) / 0.28;
    const sc = u < 0.16 ? 0.55 + (u / 0.16) * 0.62 : 1.17 - u * 0.17;

    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, alpha);
    fxCtx.font = p.big ? '900 20px "Arial Rounded MT Bold", "Arial Black", sans-serif' : '900 15px "Arial Rounded MT Bold", "Arial Black", sans-serif';
    const halfW = fxCtx.measureText(p.text).width * 0.5 * sc + 14;
    const clampedX = Math.max(halfW, Math.min(viewW - halfW, p.x));
    fxCtx.translate(clampedX, p.y - u * 44);
    fxCtx.scale(sc, sc);
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.lineWidth = p.big ? 5 : 4;
    fxCtx.strokeStyle = '#381814';
    fxCtx.strokeText(p.text, 0, 0);
    fxCtx.fillStyle = p.color;
    fxCtx.fillText(p.text, 0, 0);
    fxCtx.restore();
  }

  // 5. Celebration Fiesta Confetti
  for (let i = confetti2D.length - 1; i >= 0; i--) {
    const c = confetti2D[i];
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.ang += c.spin * dt;
    if (c.y > viewH + 20) {
      if (state.phase === 'finale') { c.y = -16; c.x = Math.random() * viewW; }
      else { confetti2D.splice(i, 1); continue; }
    }
    fxCtx.save();
    fxCtx.translate(c.x, c.y);
    fxCtx.rotate(c.ang);
    fxCtx.fillStyle = c.col;
    fxCtx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
    fxCtx.restore();
  }
}

// ==================== MAIN 60FPS LOOP ====================
let lastTs = performance.now();
let elapsed = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const wallDt = Math.min(0.25, Math.max(0.001, (now - lastTs) / 1000));
  const rawDt = Math.min(0.05, wallDt);
  lastTs = now;
  elapsed += rawDt;

  if (state.phase === 'playing') {
    const extraClock = Math.max(0, wallDt - rawDt);
    if (extraClock > 0) state.timeLeft = Math.max(0, state.timeLeft - extraClock);
  }

  if (state.bannerTimer > 0) {
    state.bannerTimer -= rawDt;
    if (state.bannerTimer <= 0) bottomBannerEl.classList.add('hidden');
  }
  if (state.scorePopTimer > 0) state.scorePopTimer = Math.max(0, state.scorePopTimer - rawDt);
  state.shake *= Math.exp(-11 * rawDt);
  state.hitFlash *= Math.exp(-9 * rawDt);
  state.speedLines *= Math.exp(-4.4 * rawDt);

  if (state.phase === 'finale') {
    state.finaleTimer += rawDt;
    if (state.finaleTimer >= 0.95 && resultPanelEl.classList.contains('hidden')) {
      resultPanelEl.classList.remove('hidden');
    }
  }

  if (state.hitStop > 0) {
    state.hitStop -= rawDt;
  } else {
    stepSimulation(rawDt, elapsed);
  }
  courtyard.update(rawDt, elapsed, state.fever || state.frenzyTimer > 0);

  const sx = state.shake > 0.01 ? (Math.random() - 0.5) * state.shake * 0.44 : 0;
  const sy = state.shake > 0.01 ? (Math.random() - 0.5) * state.shake * 0.34 : 0;
  const wantY = state.phase === 'finale' ? 10.6 : 11.4;
  const wantZ = state.phase === 'finale' ? 11.4 : 12.6;
  const wantLookZ = state.phase === 'finale' ? -0.95 : -0.45;
  camera.position.x += (sx - camera.position.x) * Math.min(1, 8 * rawDt);
  camera.position.y += (wantY + sy - camera.position.y) * Math.min(1, 5.0 * rawDt);
  camera.position.z += (wantZ - camera.position.z) * Math.min(1, 5.0 * rawDt);
  camera.lookAt(0, 0.72, wantLookZ);

  fx.fever += (((state.fever || state.frenzyTimer > 0) ? 1.0 : 0.0) - fx.fever) * Math.min(1, 5 * rawDt);
  fx.hit = state.hitFlash;

  updateHUD(rawDt);
  postFX.render(scene, camera, fx);
  drawOverlay2D(rawDt, elapsed);
}

window.__PINATA_STATE__ = () => ({
  phase: state.phase,
  timeLeft: Number(state.timeLeft.toFixed(1)),
  playerScore: human.score,
  playerCollected: human.collected,
  pinataTier: pinata.tier,
  pinataHp: pinata.hp,
  shatters: state.shatterCount,
  treatsOnFloor: treats.filter((t) => !t.removed).length,
  winner: state.winner ? state.winner.spec.name : null,
});

resetGame();
requestAnimationFrame(tick);
