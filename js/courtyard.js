import * as THREE from '../vendor/three.module.min.js';

export const ARENA_RADIUS = 4.25;
export const ROPE_ANCHOR_Y = 8.95;
export const ROPE_ANCHOR_Z = -0.25;

// Sculpted Potted Blooming Saguaro Cactus
function makePottedCactus(mTerracotta, mCactus, mFlower) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.56, 16), mTerracotta);
  pot.position.y = 0.28;
  pot.castShadow = true;
  g.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 8, 16), mTerracotta);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 0.56;
  g.add(rim);

  const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.15, 8, 12), mCactus);
  trunk.position.y = 1.24;
  trunk.castShadow = true;
  g.add(trunk);

  for (const [sx, armY, armH] of [[-1, 1.10, 0.42], [1, 1.32, 0.34]]) {
    const elbow = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 6, 8), mCactus);
    elbow.rotation.z = Math.PI * 0.5;
    elbow.position.set(sx * 0.32, armY, 0);
    g.add(elbow);
    const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, armH, 6, 8), mCactus);
    tip.position.set(sx * 0.46, armY + armH * 0.55, 0);
    tip.castShadow = true;
    g.add(tip);
  }

  const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mFlower);
  bloom.scale.set(1.2, 0.72, 1.2);
  bloom.position.y = 1.98;
  g.add(bloom);
  return g;
}

// Sculpted Leaning Wooden Fiesta Acoustic Guitar
function makeFiestaGuitar(mWood, mWoodDark, mGold) {
  const g = new THREE.Group();
  const lowBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 18), mWood);
  lowBody.rotation.x = Math.PI * 0.5;
  lowBody.position.y = 0.42;
  lowBody.castShadow = true;
  g.add(lowBody);
  const upBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16), mWood);
  upBody.rotation.x = Math.PI * 0.5;
  upBody.position.y = 0.88;
  g.add(upBody);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), mWoodDark);
  hole.position.set(0, 0.68, 0.085);
  g.add(hole);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.08), mWoodDark);
  neck.position.set(0, 1.54, 0.02);
  g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.09), mGold);
  head.position.set(0, 2.06, 0.02);
  g.add(head);
  return g;
}

// Warm Glowing Mexican Farolito Paper Lantern + Soft Golden Ground Pool!
function makeFarolito(tex, mWoodDark) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.10, 0.50), mWoodDark);
  base.position.y = 0.05;
  g.add(base);
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.64, 0.42),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.18, 0.62) })
  );
  paper.position.y = 0.40;
  g.add(paper);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 4), mWoodDark);
  cap.rotation.y = Math.PI * 0.25;
  cap.position.y = 0.82;
  g.add(cap);
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({
      map: tex.bulbGlow,
      color: 0xffa638,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pool.rotation.x = -Math.PI * 0.5;
  pool.position.y = 0.02;
  g.add(pool);
  return g;
}

export function createFiestaCourtyard(scene, tex, models) {
  const root = new THREE.Group();
  scene.add(root);

  const mAdobe = new THREE.MeshStandardMaterial({ map: tex.adobe, roughness: 0.78 });
  const mTerracotta = new THREE.MeshStandardMaterial({ color: 0xc25432, roughness: 0.58 });
  const mClayTile = new THREE.MeshStandardMaterial({ color: 0xb03e22, roughness: 0.46 });
  const mWood = new THREE.MeshStandardMaterial({ color: 0x7c4322, roughness: 0.52 });
  const mWoodDark = new THREE.MeshStandardMaterial({ color: 0x3b1d12, roughness: 0.56 });
  const mCobalt = new THREE.MeshStandardMaterial({ color: 0x1c4c85, roughness: 0.34, metalness: 0.12 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xf5c956, metalness: 0.68, roughness: 0.24 });
  const mCactus = new THREE.MeshPhysicalMaterial({ color: 0x2d944a, roughness: 0.50, clearcoat: 0.15 });
  const mPinkBloom = new THREE.MeshStandardMaterial({ color: 0xff4785, roughness: 0.42 });
  const mMarigold = new THREE.MeshStandardMaterial({ color: 0xff9d1c, roughness: 0.48 });
  const mSunsetArch = new THREE.MeshBasicMaterial({ map: tex.sunsetArch, color: new THREE.Color(1.06, 0.96, 0.84) });
  const mSerape = new THREE.MeshStandardMaterial({ map: tex.serapeRug, roughness: 0.78 });

  // 1. EDGE-TO-EDGE COURTYARD FLOOR + CIRCULAR TALAVERA PATIO ARENA!
  const outerFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 34),
    new THREE.MeshStandardMaterial({ map: tex.outerTile, roughness: 0.60 })
  );
  outerFloor.rotation.x = -Math.PI * 0.5;
  outerFloor.position.set(0, -0.02, 0.5);
  outerFloor.receiveShadow = true;
  root.add(outerFloor);

  const patioDisc = new THREE.Mesh(
    new THREE.CircleGeometry(ARENA_RADIUS + 0.35, 56),
    new THREE.MeshStandardMaterial({ map: tex.patio, roughness: 0.54 })
  );
  patioDisc.rotation.x = -Math.PI * 0.5;
  patioDisc.position.set(0, 0.005, ROPE_ANCHOR_Z);
  patioDisc.receiveShadow = true;
  root.add(patioDisc);

  const curb = new THREE.Mesh(new THREE.TorusGeometry(ARENA_RADIUS + 0.38, 0.22, 14, 56), mTerracotta);
  curb.rotation.x = Math.PI * 0.5;
  curb.scale.set(1, 1, 0.72);
  curb.position.set(0, 0.10, ROPE_ANCHOR_Z);
  curb.castShadow = true;
  curb.receiveShadow = true;
  root.add(curb);

  const curbAccent = new THREE.Mesh(new THREE.TorusGeometry(ARENA_RADIUS + 0.38, 0.065, 8, 56), mCobalt);
  curbAccent.rotation.x = Math.PI * 0.5;
  curbAccent.position.set(0, 0.24, ROPE_ANCHOR_Z);
  root.add(curbAccent);

  // 2. COCO-STYLE TWILIGHT SUNSET SKY + ADOBE ARCHWAY WALL + 3D CLAY MISSION ROOF TILES + SIGNBOARD!
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 15),
    new THREE.MeshBasicMaterial({ map: tex.fiestaSky })
  );
  skyPlane.position.set(0, 9.2, -7.85);
  root.add(skyPlane);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(26, 5.8, 0.5), mAdobe);
  backWall.position.set(0, 2.9, -7.25);
  backWall.receiveShadow = true;
  root.add(backWall);

  const roofEave = new THREE.Mesh(new THREE.BoxGeometry(22, 0.24, 1.05), mWoodDark);
  roofEave.position.set(0, 5.85, -6.92);
  root.add(roofEave);
  for (let i = -14; i <= 14; i++) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.18, 10), mClayTile);
    barrel.rotation.x = Math.PI * 0.5 - 0.18;
    barrel.position.set(i * 0.48, 6.08, -6.88);
    barrel.castShadow = true;
    root.add(barrel);
  }

  const ledge = new THREE.Mesh(new THREE.BoxGeometry(18, 0.28, 0.66), mTerracotta);
  ledge.position.set(0, 4.18, -7.02);
  root.add(ledge);

  for (const ax of [-3.3, 0, 3.3]) {
    const archBack = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.65), mSunsetArch);
    archBack.position.set(ax, 1.48, -6.96);
    root.add(archBack);
    const archTop = new THREE.Mesh(new THREE.CircleGeometry(1.12, 22, 0, Math.PI), mSunsetArch);
    archTop.position.set(ax, 2.78, -6.96);
    root.add(archTop);
    const archFrame = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.13, 10, 22, Math.PI), mCobalt);
    archFrame.position.set(ax, 2.78, -6.92);
    root.add(archFrame);
    for (const px of [-1.16, 1.16]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.85, 0.24), mTerracotta);
      pil.position.set(ax + px, 1.42, -6.92);
      root.add(pil);
    }
  }

  const signPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(4.05, 1.02, 0.20),
    new THREE.MeshStandardMaterial({ map: tex.signPlaque, roughness: 0.30 })
  );
  signPlaque.position.set(0, 4.92, -6.78);
  root.add(signPlaque);

  const sconceMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.62, 1.32, 0.82) });
  for (const sx of [-2.65, 2.65]) {
    const sc = new THREE.Group();
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), sconceMat);
    bulb.scale.set(0.95, 1.25, 0.95);
    sc.add(bulb);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 10), mWoodDark);
    cap.position.y = 0.34;
    sc.add(cap);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex.bulbGlow, color: 0xffaa38, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.scale.setScalar(1.85);
    sc.add(halo);
    sc.position.set(sx, 4.92, -6.68);
    root.add(sc);
  }

  for (const px of [-5.1, 5.1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 9.2, 0.36), mWood);
    post.position.set(px, 4.6, -6.45);
    post.castShadow = true;
    root.add(post);
  }
  const pergolaBeam = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 0.38), mWood);
  pergolaBeam.position.set(0, ROPE_ANCHOR_Y + 0.16, ROPE_ANCHOR_Z);
  root.add(pergolaBeam);

  // Fluttering Rainbow Papel Picado Cutout Banner Flags
  const papelFlags = [];
  for (let i = -4; i <= 4; i++) {
    const u = i / 4;
    const fTex = tex.papelFlags[(i + 8) % tex.papelFlags.length];
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 0.88),
      new THREE.MeshStandardMaterial({ map: fTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.65 })
    );
    flag.position.set(u * 4.45, 3.55 - Math.cos(u * Math.PI * 0.5) * 0.24, -6.58);
    root.add(flag);
    papelFlags.push({ mesh: flag, ph: i * 0.72 });
  }

  // Twinkling Warm Golden HDR Edison Fiesta String Bulbs
  const edisonBulbs = [];
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.44, 0.85) });
  for (let i = -7; i <= 7; i++) {
    const u = i / 7;
    const bx = u * 5.1;
    const by = 4.14 - Math.cos(u * Math.PI * 0.8) * 0.16;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), bulbMat);
    b.position.set(bx, by, -6.48);
    root.add(b);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex.bulbGlow, color: 0xffaa38, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.scale.setScalar(1.30);
    b.add(halo);
    edisonBulbs.push({ mesh: b, ph: i * 0.55 });
  }

  // 3. COZY FOREGROUND & CORNER SHADOWBOX DIORAMA PROPS (Eliminates Empty Bottom Tile Desert!)
  // Back blooming cacti & leaning acoustic guitar
  const cactusL = makePottedCactus(mTerracotta, mCactus, mPinkBloom);
  cactusL.position.set(-4.05, 0, -4.65);
  cactusL.rotation.y = 0.42;
  root.add(cactusL);

  const cactusR = makePottedCactus(mTerracotta, mCactus, mPinkBloom);
  cactusR.position.set(4.10, 0, -4.55);
  cactusR.scale.setScalar(0.88);
  cactusR.rotation.y = -0.55;
  root.add(cactusR);

  const guitar = makeFiestaGuitar(mWood, mWoodDark, mGold);
  guitar.position.set(-2.95, 0, -5.85);
  guitar.rotation.set(-0.22, 0.42, 0.16);
  root.add(guitar);

  // Foreground Woven Mexican Serape Fiesta Rug framing the lower patio entrance!
  const frontRug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.85), mSerape);
  frontRug.rotation.x = -Math.PI * 0.5;
  frontRug.position.set(0, 0.015, 5.55);
  frontRug.receiveShadow = true;
  root.add(frontRug);

  // Glowing Farolito Paper Lanterns + Low Adobe Balustrade Pillars flanking Foreground Walkway!
  for (const sx of [-1, 1]) {
    const faro = makeFarolito(tex, mWoodDark);
    faro.position.set(sx * 3.15, 0, 5.25);
    root.add(faro);

    // Painted Fiesta Wooden Candy Crate / Marigold Display cleanly framed on both 360x640 & 390x844!
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.52, 0.68), mWood);
    crate.position.set(sx * 3.16, 0.26, 6.22);
    crate.rotation.y = sx * -0.26;
    crate.castShadow = true;
    root.add(crate);
    const crateBand = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.12, 0.72), mCobalt);
    crateBand.position.set(sx * 3.16, 0.41, 6.22);
    crateBand.rotation.y = sx * -0.26;
    root.add(crateBand);
  }

  // Painted Marigold Planter Pots + Scattered Golden Marigold Petals along the Front Walkway!
  for (const [mx, mz] of [[-3.72, 3.88], [3.72, 3.88], [3.15, -5.75]]) {
    const pGroup = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.46, 14), mCobalt);
    pot.position.y = 0.23;
    pot.castShadow = true;
    pGroup.add(pot);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), k % 2 === 0 ? mMarigold : mPinkBloom);
      fl.position.set(Math.cos(a) * 0.20, 0.56 + (k % 2) * 0.06, Math.sin(a) * 0.20);
      pGroup.add(fl);
    }
    pGroup.position.set(mx, 0, mz);
    root.add(pGroup);
  }

  // Scattered Warm Marigold Petals framing the front walkway
  for (let i = 0; i < 20; i++) {
    const pet = new THREE.Mesh(new THREE.CircleGeometry(0.08 + (i % 3) * 0.03, 7), i % 3 === 0 ? mPinkBloom : mMarigold);
    pet.rotation.x = -Math.PI * 0.5;
    const px = ((i / 19) * 2 - 1) * 3.2 + Math.sin(i * 3.1) * 0.35;
    const pz = 4.65 + (i % 4) * 0.48;
    pet.position.set(px, 0.022, pz);
    root.add(pet);
  }

  // Floating Golden Sunset Fireflies / Ambient Warm Dust Motes drifting lazily across the courtyard!
  const motes = [];
  const moteMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 1.38, 0.55) });
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), moteMat);
    root.add(m);
    motes.push({
      mesh: m,
      ang: (i / 14) * Math.PI * 2,
      rad: 2.2 + (i % 4) * 0.9,
      baseY: 1.6 + (i % 3) * 1.1,
      spd: 0.22 + (i % 3) * 0.08,
    });
  }

  // 4. DYNAMIC BRAIDED HANGING ROPE + LIVE SHADOW + HIGH-CONTRAST SWEET-SPOT TIMING RING!
  const ropeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, 1.0, 8),
    new THREE.MeshStandardMaterial({ color: 0xe8c47a, roughness: 0.72 })
  );
  root.add(ropeMesh);

  const pinataShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.2),
    new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.74, depthWrite: false })
  );
  pinataShadow.rotation.x = -Math.PI * 0.5;
  pinataShadow.position.set(0, 0.025, ROPE_ANCHOR_Z);
  root.add(pinataShadow);

  const sweetGroup = new THREE.Group();
  const sweetOuter = new THREE.Mesh(
    new THREE.RingGeometry(1.18, 1.46, 36),
    new THREE.MeshBasicMaterial({ color: 0x3b1612, transparent: true, opacity: 0.74, side: THREE.DoubleSide, depthWrite: false })
  );
  sweetOuter.rotation.x = -Math.PI * 0.5;
  sweetGroup.add(sweetOuter);

  const sweetMat = new THREE.MeshBasicMaterial({
    color: 0xffcc29,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sweetInner = new THREE.Mesh(new THREE.RingGeometry(1.24, 1.40, 36), sweetMat);
  sweetInner.rotation.x = -Math.PI * 0.5;
  sweetInner.position.y = 0.004;
  sweetGroup.add(sweetInner);
  sweetGroup.position.set(0, 0.032, ROPE_ANCHOR_Z);
  root.add(sweetGroup);

  // Dynamic Ground Destination Chevron Ring under player's drag finger!
  const destRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.42, 22),
    new THREE.MeshBasicMaterial({ color: 0x1ec9b6, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  destRing.rotation.x = -Math.PI * 0.5;
  destRing.position.y = 0.036;
  destRing.visible = false;
  root.add(destRing);

  const _ropeTop = new THREE.Vector3(0, ROPE_ANCHOR_Y, ROPE_ANCHOR_Z);
  const _up = new THREE.Vector3(0, 1, 0);

  function updateRopeAndShadow(pinataWorldPos, topOffsetY, elapsed, perfectWindow = false, visible = true) {
    ropeMesh.visible = visible;
    pinataShadow.visible = visible;
    sweetGroup.visible = visible;
    if (!visible) return;

    const attachPt = new THREE.Vector3(pinataWorldPos.x, pinataWorldPos.y + topOffsetY, pinataWorldPos.z);
    const diff = _ropeTop.clone().sub(attachPt);
    const len = Math.max(0.2, diff.length());
    ropeMesh.position.copy(attachPt).add(diff.clone().multiplyScalar(0.5));
    ropeMesh.scale.set(1, len, 1);
    ropeMesh.quaternion.setFromUnitVectors(_up, diff.normalize());

    pinataShadow.position.set(pinataWorldPos.x, 0.025, pinataWorldPos.z);
    const hFactor = Math.max(0.58, 1.18 - (pinataWorldPos.y - 1.5) * 0.14);
    pinataShadow.scale.setScalar(hFactor);

    sweetGroup.position.set(pinataWorldPos.x, 0.032, pinataWorldPos.z);
    const pulse = 1.0 + Math.sin(elapsed * (perfectWindow ? 18 : 6)) * (perfectWindow ? 0.09 : 0.05);
    sweetGroup.scale.setScalar(pulse);
    sweetMat.color.setHex(perfectWindow ? 0xff3b73 : 0xffcc29);
  }

  function setMoveDest(active, x, z, elapsed) {
    destRing.visible = active;
    if (active) {
      destRing.position.set(x, 0.036, z);
      destRing.scale.setScalar(0.9 + Math.sin(elapsed * 12) * 0.14);
    }
  }

  // 5. DYNAMIC 3D PARTICLE POOLS
  const scrapGeo = new THREE.PlaneGeometry(0.20, 0.15);
  const starGeo = new THREE.OctahedronGeometry(0.11, 0);
  const dustGeo = new THREE.SphereGeometry(0.10, 8, 6);
  const scrapMats = [0xff3870, 0xffae2b, 0xffe875, 0x1ec9b6, 0x8c52ff, 0x32d66c].map(
    (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })
  );
  const goldSparkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.70, 1.42, 0.50) });
  const dustMat = new THREE.MeshBasicMaterial({ color: 0xf7dfc0, transparent: true, opacity: 0.65 });

  const particles = [];
  for (let i = 0; i < 120; i++) {
    const m = new THREE.Mesh(scrapGeo, scrapMats[0]);
    m.visible = false;
    root.add(m);
    particles.push({ mesh: m, active: false, life: 0, maxLife: 0.5, vx: 0, vy: 0, vz: 0, s0: 1, spin: 0, grav: 14 });
  }

  const ringPool = [];
  const ringGeo = new THREE.PlaneGeometry(2.2, 2.2);
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: tex.goldHalo,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(ringGeo, mat);
    m.rotation.x = -Math.PI * 0.5;
    m.visible = false;
    root.add(m);
    ringPool.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.42, maxScale: 2.2 });
  }

  function spawnPaperBurst(x, y, z, count = 16, big = false) {
    let n = 0;
    for (const p of particles) {
      if (p.active) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = (big ? 0.65 : 0.44) + Math.random() * 0.28;
      p.mesh.geometry = n % 3 === 0 ? starGeo : scrapGeo;
      p.mesh.material = n % 3 === 0 ? goldSparkMat : scrapMats[Math.floor(Math.random() * scrapMats.length)];
      p.mesh.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const spd = (big ? 2.8 : 1.6) + Math.random() * (big ? 4.4 : 2.8);
      p.vx = Math.cos(a) * spd;
      p.vz = Math.sin(a) * spd;
      p.vy = (big ? 3.8 : 2.2) + Math.random() * 3.4;
      p.grav = big ? 11 : 13;
      p.s0 = (big ? 1.15 : 0.85) + Math.random() * 0.45;
      p.spin = (Math.random() - 0.5) * 16;
      p.mesh.scale.setScalar(p.s0);
      p.mesh.visible = true;
      if (++n >= count) break;
    }
    spawnRing(x, z, big ? 0xffe875 : 0xff548a, big ? 3.4 : 1.9, Math.max(0.05, y * 0.2));
  }

  function spawnDust(x, z) {
    for (const p of particles) {
      if (p.active) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.28;
      p.mesh.geometry = dustGeo;
      p.mesh.material = dustMat;
      p.mesh.position.set(x + (Math.random() - 0.5) * 0.25, 0.10, z + (Math.random() - 0.5) * 0.25);
      p.vx = (Math.random() - 0.5) * 0.6;
      p.vz = (Math.random() - 0.5) * 0.6;
      p.vy = 0.8 + Math.random() * 0.5;
      p.grav = 1.5;
      p.s0 = 0.75 + Math.random() * 0.35;
      p.spin = 0;
      p.mesh.scale.setScalar(p.s0);
      p.mesh.visible = true;
      break;
    }
  }

  function spawnRing(x, z, col = 0xffe875, maxScale = 2.0, y = 0.05) {
    for (const r of ringPool) {
      if (r.active) continue;
      r.active = true;
      r.life = 0;
      r.maxLife = 0.38;
      r.maxScale = maxScale;
      r.mat.color.setHex(col);
      r.mat.opacity = 0.94;
      r.mesh.position.set(x, y, z);
      r.mesh.scale.setScalar(0.32);
      r.mesh.visible = true;
      break;
    }
  }

  function update(dt, elapsed, feverMode = false) {
    for (const f of papelFlags) {
      f.mesh.rotation.x = Math.sin(elapsed * (feverMode ? 7.5 : 3.2) + f.ph) * 0.20;
    }
    for (const b of edisonBulbs) {
      b.mesh.scale.setScalar(0.88 + Math.sin(elapsed * (feverMode ? 12 : 4.2) + b.ph) * 0.18);
    }
    for (const m of motes) {
      m.ang += m.spd * dt;
      m.mesh.position.set(
        Math.cos(m.ang) * m.rad,
        m.baseY + Math.sin(elapsed * 2.2 + m.ang * 3) * 0.35,
        ROPE_ANCHOR_Z + Math.sin(m.ang) * m.rad
      );
      m.mesh.scale.setScalar(0.75 + Math.sin(elapsed * 4.5 + m.ang * 4) * 0.30);
    }

    for (const p of particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) { p.active = false; p.mesh.visible = false; continue; }
      const u = p.life / p.maxLife;
      p.vy -= p.grav * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      if (p.spin) {
        p.mesh.rotation.x += p.spin * dt;
        p.mesh.rotation.y += p.spin * 0.7 * dt;
      }
      p.mesh.scale.setScalar(p.s0 * (1 - u * u));
    }

    for (const r of ringPool) {
      if (!r.active) continue;
      r.life += dt;
      if (r.life >= r.maxLife) { r.active = false; r.mesh.visible = false; continue; }
      const u = r.life / r.maxLife;
      r.mesh.scale.setScalar(0.32 + u * r.maxScale);
      r.mat.opacity = 1 - u;
    }
  }

  return {
    root,
    updateRopeAndShadow,
    setMoveDest,
    spawnPaperBurst,
    spawnDust,
    spawnRing,
    update,
  };
}
