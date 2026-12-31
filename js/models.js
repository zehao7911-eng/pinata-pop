import * as THREE from '../vendor/three.module.min.js';

export const PLAYER_ROSTER = [
  {
    id: 'you',
    name: 'CAPY',
    species: 'capy',
    isPlayer: true,
    bodyCol: 0xc28150,
    earCol: 0x6e4326,
    accentCol: 0xe6396b,
    batCol: 0xff3b73,
    hex: '#ff4785',
    ponchoKey: 'ponchoCapy',
    startPos: [-0.25, 2.85],
    facing: Math.PI,
  },
  {
    id: 'pico',
    name: 'PICO',
    species: 'corgi',
    isPlayer: false,
    bodyCol: 0xf2a046,
    earCol: 0xc96e22,
    accentCol: 0x2673e6,
    batCol: 0x2980ff,
    hex: '#f5a638',
    ponchoKey: 'ponchoPico',
    startPos: [1.65, -2.55],
    facing: -0.48,
  },
  {
    id: 'luna',
    name: 'LUNA',
    species: 'bunny',
    isPlayer: false,
    bodyCol: 0xf5ece0,
    earCol: 0xe8c7d4,
    accentCol: 0x8c52ff,
    batCol: 0x9b5de5,
    hex: '#a66eff',
    ponchoKey: 'ponchoLuna',
    startPos: [-2.68, -0.55],
    facing: Math.PI * 0.42,
  },
  {
    id: 'chico',
    name: 'CHICO',
    species: 'axolotl',
    isPlayer: false,
    bodyCol: 0xff94b8,
    earCol: 0xe83b7a,
    accentCol: 0x16a88a,
    batCol: 0x1ec9b6,
    hex: '#1ec9b6',
    ponchoKey: 'ponchoChico',
    startPos: [2.72, 0.48],
    facing: -Math.PI * 0.56,
  },
];

// Solid Outward-Normal LatheGeometry Woven Straw Fiesta Sombrero (100% solid crown dome!)
function makeSombreroGeo() {
  const pts = [
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.48, 0.02),
    new THREE.Vector2(0.62, 0.09),
    new THREE.Vector2(0.58, 0.13),
    new THREE.Vector2(0.45, 0.07),
    new THREE.Vector2(0.30, 0.08),
    new THREE.Vector2(0.26, 0.22),
    new THREE.Vector2(0.18, 0.34),
    new THREE.Vector2(0.08, 0.39),
    new THREE.Vector2(0.0, 0.40),
  ];
  const geo = new THREE.LatheGeometry(pts, 26);
  geo.computeVertexNormals();
  return geo;
}

// 5-Point Extruded Golden Fiesta Star Coin
function makeStarGeo(outerR = 0.34, innerR = 0.15, depth = 0.10) {
  const s = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.028,
    bevelThickness: 0.028,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function createFiestaModels(tex) {
  const sombreroGeo = makeSombreroGeo();
  const starCoinGeo = makeStarGeo(0.34, 0.15, 0.10);

  const mEye = new THREE.MeshPhysicalMaterial({ color: 0x1a131c, roughness: 0.05, clearcoat: 1.0 });
  const mWhite = new THREE.MeshPhysicalMaterial({ color: 0xf8f3ea, roughness: 0.30, clearcoat: 0.30 });
  const mPinkInner = new THREE.MeshStandardMaterial({ color: 0xf59eb0, roughness: 0.65 });
  const mBlush = new THREE.MeshStandardMaterial({ color: 0xff7b95, roughness: 0.70 });
  const mMouth = new THREE.MeshStandardMaterial({ color: 0xd64550, roughness: 0.40 });
  const mStraw = new THREE.MeshStandardMaterial({ color: 0xebca78, roughness: 0.72 });
  const mBasket = new THREE.MeshStandardMaterial({ color: 0xc28644, roughness: 0.68 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xffd24d, metalness: 0.78, roughness: 0.18 });
  const mGoldGlow = new THREE.MeshStandardMaterial({
    color: 0xffe875,
    emissive: 0xff9d00,
    emissiveIntensity: 0.96,
    metalness: 0.60,
    roughness: 0.16,
  });
  const mCrackGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.45, 0.50) });
  const mDizzyStar = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 1.38, 0.48) });
  const mCactus = new THREE.MeshPhysicalMaterial({ color: 0x2ea64c, roughness: 0.45, clearcoat: 0.22 });
  const mFuseGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 0.42, 0.18) });

  const candyPalette = [0xff3870, 0x1ec9b6, 0xffae2b, 0x8c52ff, 0x32d66c];
  const candyMats = candyPalette.map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.14, clearcoat: 0.96 }));
  const mLollipopFace = new THREE.MeshPhysicalMaterial({ map: tex.lollipop, roughness: 0.12, clearcoat: 1.0 });
  const mStick = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.45 });

  function plushMat(col) {
    return new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.56,
      sheen: 0.66,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.45),
      clearcoat: 0.08,
    });
  }

  // ==================== 1. 3 HERO SCULPTED MULTI-PART 3D PIÑATAS (25% CHUNKIER & MORE EXPRESSIVE!) ====================
  function buildPinata(tier) {
    const g = new THREE.Group();
    const isGold = tier === 'star';
    const mPaper = new THREE.MeshStandardMaterial({
      map: tier === 'burro' ? tex.fringeBurro : tier === 'rex' ? tex.fringeRex : tex.fringeGold,
      emissive: isGold ? 0xb87000 : 0x000000,
      emissiveIntensity: isGold ? 0.42 : 0,
      roughness: isGold ? 0.26 : 0.64,
      metalness: isGold ? 0.52 : 0.04,
    });

    const hangRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.040, 8, 16), mGold);
    hangRing.position.y = tier === 'star' ? 1.24 : 1.18;
    g.add(hangRing);

    if (tier === 'burro') {
      // Hero Rainbow Fiesta Burro Piñata + Embroidered Saddle Blanket + Glossy Hooves + Paper Ribbons!
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 0.72, 12, 18), mPaper);
      torso.rotation.z = Math.PI * 0.5;
      torso.position.y = 0.08;
      torso.castShadow = true;
      g.add(torso);

      // Decorative woven fiesta saddle blanket draped over back
      const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.46, 18, 1, true, -1.2, 2.4), new THREE.MeshStandardMaterial({ map: tex.serapeRug, side: THREE.DoubleSide, roughness: 0.6 }));
      saddle.rotation.z = Math.PI * 0.5;
      saddle.position.y = 0.10;
      g.add(saddle);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.62, 14), mPaper);
      neck.position.set(0.48, 0.48, 0);
      neck.rotation.z = -0.35;
      neck.castShadow = true;
      g.add(neck);

      // Colorful neck collar ruff
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.065, 8, 18), mGold);
      collar.position.set(0.44, 0.34, 0);
      collar.rotation.set(Math.PI * 0.5, 0, -0.35);
      g.add(collar);

      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.38, 10, 14), mPaper);
      head.rotation.z = Math.PI * 0.5 - 0.16;
      head.position.set(0.74, 0.80, 0);
      head.castShadow = true;
      g.add(head);

      // Cute pink snout tip
      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mPinkInner);
      muzzle.scale.set(0.75, 0.92, 1.05);
      muzzle.position.set(0.98, 0.76, 0);
      g.add(muzzle);

      for (const sz of [-0.15, 0.15]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.52, 10), mPaper);
        ear.position.set(0.58, 1.16, sz);
        ear.rotation.set(sz * 1.4, 0, 0.25);
        g.add(ear);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mEye);
        eye.position.set(0.82, 0.88, sz * 1.56);
        g.add(eye);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), mWhite);
        glint.position.set(0.86, 0.90, sz * 1.65);
        g.add(glint);
      }

      // 4 Fringed legs with cute dark hooves
      for (const [lx, lz] of [[-0.34, -0.24], [-0.34, 0.24], [0.32, -0.24], [0.32, 0.24]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.52, 10), mPaper);
        leg.position.set(lx, -0.46, lz);
        leg.castShadow = true;
        g.add(leg);
        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.12, 10), mEye);
        hoof.position.set(lx, -0.74, lz);
        g.add(hoof);
      }

      for (let i = 0; i < 4; i++) {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.28, 6), candyMats[i % candyMats.length]);
        tuft.position.set(0.36 + i * 0.09, 0.68 + i * 0.10, 0);
        tuft.rotation.z = 0.7;
        g.add(tuft);
      }
      // 3 Fluttering colorful paper ribbons streaming off the tail!
      for (let r = 0; r < 3; r++) {
        const rib = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.54, 6), candyMats[r]);
        rib.position.set(-0.90, -0.05 - r * 0.10, (r - 1) * 0.12);
        rib.rotation.z = 1.05 + r * 0.14;
        g.add(rib);
      }
    } else if (tier === 'rex') {
      // Hero Turquoise Party T-Rex Piñata + Red Fiesta Party Hat + Zigzag White Smile + Dorsal Plates!
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.64, 20, 16), mPaper);
      body.scale.set(1.22, 1.08, 0.94);
      body.position.y = 0.08;
      body.castShadow = true;
      g.add(body);

      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 0.54), mPaper);
      snout.position.set(0.66, 0.62, 0);
      snout.rotation.z = -0.08;
      snout.castShadow = true;
      g.add(snout);

      // Cute zigzag cartoon teeth grin!
      for (let i = -2; i <= 2; i++) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 4), mWhite);
        tooth.position.set(0.78 + i * 0.08, 0.36, i % 2 === 0 ? 0.25 : -0.25);
        tooth.rotation.x = Math.PI;
        g.add(tooth);
      }

      // Adorable Red Fiesta Party Hat with Golden Pom-Pom on T-Rex's head!
      const pHat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 12), candyMats[0]);
      pHat.position.set(0.54, 1.12, 0);
      pHat.rotation.z = -0.18;
      g.add(pHat);
      const pPom = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mGoldGlow);
      pPom.position.set(0.59, 1.38, 0);
      g.add(pPom);

      for (const sz of [-0.28, 0.28]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), mEye);
        eye.position.set(0.62, 0.76, sz);
        g.add(eye);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), mWhite);
        glint.position.set(0.66, 0.78, sz * 1.08);
        g.add(glint);
        // Tiny waving T-Rex arms!
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.20, 6, 8), mPaper);
        arm.position.set(0.56, 0.14, sz * 1.35);
        arm.rotation.z = -0.75;
        g.add(arm);
      }

      for (let i = 0; i < 5; i++) {
        const plate = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.30, 6), candyMats[i % candyMats.length]);
        plate.position.set(0.32 - i * 0.28, 0.86 - i * 0.14, 0);
        plate.rotation.z = -0.25 + i * 0.40;
        g.add(plate);
      }

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.96, 12), mPaper);
      tail.position.set(-0.88, -0.04, 0);
      tail.rotation.z = Math.PI * 0.5 + 0.20;
      tail.castShadow = true;
      g.add(tail);
      for (const sz of [-0.26, 0.26]) {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.48, 10), mPaper);
        foot.position.set(0.08, -0.56, sz);
        g.add(foot);
      }
    } else {
      // ROYAL 7-POINTED GOLDEN MEXICAN FIESTA STAR PIÑATA + MULTI-RIBBON STREAMERS + GLOWING HALO!
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), mGoldGlow);
      core.castShadow = true;
      g.add(core);
      const dirs = [
        [0, 1, 0], [0, -1, 0], [1, 0.15, 0], [-1, 0.15, 0],
        [0, 0.15, 1], [0, 0.15, -1], [0.68, 0.68, 0.4], [-0.68, 0.68, -0.4],
      ];
      dirs.forEach(([dx, dy, dz], idx) => {
        const v = new THREE.Vector3(dx, dy, dz).normalize();
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.88, 12), idx % 2 === 0 ? mPaper : mGoldGlow);
        cone.position.copy(v).multiplyScalar(0.76);
        cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
        cone.castShadow = true;
        g.add(cone);
        const streamer = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.44, 6), candyMats[idx % candyMats.length]);
        streamer.position.copy(v).multiplyScalar(1.26);
        streamer.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), v);
        g.add(streamer);
      });
    }

    const crackRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.052, 8, 24), mCrackGlow);
    crackRing.rotation.x = Math.PI * 0.5;
    crackRing.visible = false;
    g.add(crackRing);

    const crackRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.046, 8, 24), mCrackGlow);
    crackRing2.rotation.z = 0.65;
    crackRing2.visible = false;
    g.add(crackRing2);

    return { group: g, crackRing, crackRing2, topOffsetY: tier === 'star' ? 1.24 : 1.18 };
  }

  // ==================== 2. 4 PIXAR-TOY FIESTA PARTY ANIMALS + 3D CURVED BAT SLASH ARCS! ====================
  function buildPlayer(spec) {
    const root = new THREE.Group();
    const mBody = plushMat(spec.bodyCol);
    const mEar = plushMat(spec.earCol);
    const mPoncho = new THREE.MeshStandardMaterial({ map: tex[spec.ponchoKey], roughness: 0.62 });
    const mAcc = new THREE.MeshPhysicalMaterial({ color: spec.accentCol, roughness: 0.30, clearcoat: 0.45 });

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 1.55),
      new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.78, depthWrite: false })
    );
    sh.rotation.x = -Math.PI * 0.5;
    sh.position.y = 0.025;
    root.add(sh);

    const frenzyAura = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.94, 28),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.38, 0.42), transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    frenzyAura.rotation.x = -Math.PI * 0.5;
    frenzyAura.position.y = 0.04;
    frenzyAura.visible = false;
    root.add(frenzyAura);

    // Crisp 3D Curved Smash-Bros Bat Slash Ribbon Arc (flashes cleanly around character on every swing!)
    const slashMat = new THREE.MeshBasicMaterial({
      color: spec.isPlayer ? new THREE.Color(1.65, 1.32, 0.45) : new THREE.Color(spec.batCol),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slashArc = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.52, 20, 1, -0.4, Math.PI * 1.15), slashMat);
    slashArc.rotation.x = -Math.PI * 0.5;
    slashArc.position.set(0, 1.18, 0.38);
    slashArc.visible = false;
    root.add(slashArc);

    const rig = new THREE.Group();
    root.add(rig);

    const footL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mEar);
    footL.scale.set(1.0, 0.65, 1.35);
    footL.position.set(-0.22, 0.10, 0.06);
    rig.add(footL);
    const footR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mEar);
    footR.scale.set(1.0, 0.65, 1.35);
    footR.position.set(0.22, 0.10, 0.06);
    rig.add(footR);

    const poncho = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.56, 0.56, 20), mPoncho);
    poncho.position.y = 0.44;
    poncho.castShadow = true;
    rig.add(poncho);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 18), mGold);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.72;
    rig.add(collar);

    // Woven Fiesta Candy Basket Strapped on the Back (visibly fills with candies & a giant peeking lollipop!)
    const basket = new THREE.Group();
    basket.position.set(0, 0.48, -0.48);
    const bCup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.38, 14), mBasket);
    bCup.castShadow = true;
    basket.add(bCup);
    const bRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 6, 14), mGold);
    bRim.rotation.x = Math.PI * 0.5;
    bRim.position.y = 0.19;
    basket.add(bRim);
    const basketCandies = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i < 4 ? 0.11 : 0.15;
      const cBall = i === 8
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 14), mLollipopFace)
        : new THREE.Mesh(new THREE.SphereGeometry(0.092, 8, 6), candyMats[i % candyMats.length]);
      if (i === 8) {
        cBall.rotation.x = Math.PI * 0.5;
        cBall.position.set(0.08, 0.36, -0.02);
      } else {
        cBall.position.set(Math.cos(a) * r, 0.18 + Math.floor(i / 4) * 0.10, Math.sin(a) * r);
      }
      cBall.visible = false;
      basket.add(cBall);
      basketCandies.push(cBall);
    }
    rig.add(basket);

    const head = new THREE.Group();
    head.position.set(0, 1.02, 0.02);
    rig.add(head);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 16), mBody);
    headMesh.scale.set(1.08, 0.94, 1.02);
    headMesh.castShadow = true;
    head.add(headMesh);

    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), mEye);
      eye.position.set(sx * 0.17, 0.05, 0.42);
      head.add(eye);
      const g1 = new THREE.Mesh(new THREE.SphereGeometry(0.029, 8, 6), mWhite);
      g1.position.set(sx * 0.17 + 0.022, 0.082, 0.48);
      head.add(g1);
      const g2 = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 5), mWhite);
      g2.position.set(sx * 0.17 - 0.020, 0.032, 0.482);
      head.add(g2);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), mBlush);
      cheek.scale.set(1.25, 0.72, 0.42);
      cheek.position.set(sx * 0.30, -0.07, 0.34);
      head.add(cheek);
    }

    if (spec.species === 'capy') {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mEar);
        ear.position.set(sx * 0.34, 0.30, -0.05);
        head.add(ear);
      }
      const hat = new THREE.Group();
      hat.position.y = 0.34;
      hat.rotation.x = -0.08;
      const somb = new THREE.Mesh(sombreroGeo, mStraw);
      somb.castShadow = true;
      hat.add(somb);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.044, 8, 20), mAcc);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = 0.12;
      hat.add(band);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), candyMats[i % candyMats.length]);
        pom.position.set(Math.cos(a) * 0.58, 0.05, Math.sin(a) * 0.58);
        hat.add(pom);
      }
      head.add(hat);
    } else if (spec.species === 'corgi') {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 10), mEar);
        ear.position.set(sx * 0.30, 0.38, 0);
        ear.rotation.z = -sx * 0.28;
        head.add(ear);
        const iEar = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 8), mPinkInner);
        iEar.position.set(sx * 0.30, 0.36, 0.06);
        iEar.rotation.z = -sx * 0.28;
        head.add(iEar);
      }
      const miniHat = new THREE.Group();
      const mhMesh = new THREE.Mesh(sombreroGeo, mStraw);
      mhMesh.castShadow = true;
      miniHat.add(mhMesh);
      const mhBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 18), mAcc);
      mhBand.rotation.x = Math.PI * 0.5;
      mhBand.position.y = 0.12;
      miniHat.add(mhBand);
      miniHat.scale.setScalar(0.68);
      miniHat.position.set(0, 0.36, -0.02);
      head.add(miniHat);
    } else if (spec.species === 'bunny') {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.36, 8, 10), mBody);
        ear.position.set(sx * 0.20, 0.56, -0.02);
        ear.rotation.z = -sx * 0.16;
        head.add(ear);
        const iEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 6, 8), mPinkInner);
        iEar.position.set(sx * 0.20, 0.55, 0.055);
        iEar.rotation.z = -sx * 0.16;
        head.add(iEar);
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), candyMats[i % candyMats.length]);
        fl.position.set(Math.cos(a) * 0.36, 0.30, Math.sin(a) * 0.36);
        head.add(fl);
      }
    } else {
      for (const sx of [-1, 1]) {
        for (let k = -1; k <= 1; k++) {
          const gill = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 8), mEar);
          gill.position.set(sx * 0.48, 0.08 + k * 0.13, -0.02);
          gill.rotation.z = -sx * (1.2 + k * 0.26);
          head.add(gill);
        }
      }
      const miniHat = new THREE.Group();
      const mhMesh = new THREE.Mesh(sombreroGeo, mStraw);
      mhMesh.castShadow = true;
      miniHat.add(mhMesh);
      const mhBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 18), mAcc);
      mhBand.rotation.x = Math.PI * 0.5;
      mhBand.position.y = 0.12;
      miniHat.add(mhBand);
      miniHat.scale.setScalar(0.66);
      miniHat.position.set(0, 0.36, 0);
      head.add(miniHat);
    }

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), spec.species === 'capy' ? mEar : mWhite);
    snout.scale.set(1.22, 0.78, 0.78);
    snout.position.set(0, -0.07, 0.42);
    head.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), mEye);
    nose.position.set(0, -0.02, 0.51);
    head.add(nose);

    const happyMouth = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), mMouth);
    happyMouth.scale.set(1.15, 0.9, 0.5);
    happyMouth.position.set(0, -0.14, 0.46);
    happyMouth.visible = false;
    head.add(happyMouth);

    const pawL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.20, 8, 10), mBody);
    pawL.position.set(-0.48, 0.52, 0.14);
    pawL.rotation.z = -0.5;
    rig.add(pawL);

    const batPivot = new THREE.Group();
    batPivot.position.set(0.50, 0.58, 0.14);
    rig.add(batPivot);

    const pawR = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.20, 8, 10), mBody);
    pawR.rotation.z = 0.65;
    batPivot.add(pawR);

    const batMat = new THREE.MeshPhysicalMaterial({ color: spec.batCol, roughness: 0.26, clearcoat: 0.72 });
    const batMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.058, 1.12, 12), batMat);
    batMesh.position.set(0.08, 0.54, 0.12);
    batMesh.rotation.x = 0.35;
    batMesh.castShadow = true;
    batPivot.add(batMesh);

    const batBand = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.098, 0.18, 12), mGold);
    batBand.position.set(0.08, 0.74, 0.18);
    batBand.rotation.x = 0.35;
    batPivot.add(batBand);

    const dizzyRing = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mDizzyStar);
      st.position.set(Math.cos(a) * 0.50, 0, Math.sin(a) * 0.50);
      dizzyRing.add(st);
    }
    dizzyRing.position.y = 0.85;
    dizzyRing.visible = false;
    head.add(dizzyRing);

    const crown = new THREE.Group();
    const cBand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.18, 14), mGoldGlow);
    crown.add(cBand);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 8), mGoldGlow);
      sp.position.set(Math.cos(a) * 0.23, 0.18, Math.sin(a) * 0.23);
      crown.add(sp);
    }
    crown.position.y = spec.species === 'capy' ? 0.84 : 0.80;
    crown.visible = false;
    head.add(crown);

    return {
      root,
      rig,
      head,
      footL,
      footR,
      pawL,
      batPivot,
      batMesh,
      batMat,
      batGoldMat: mGoldGlow,
      slashArc,
      slashMat,
      frenzyAura,
      basket,
      basketCandies,
      happyMouth,
      dizzyRing,
      crown,
    };
  }

  // ==================== 3. CHUNKY GLOSSY 3D BOUNCING TREATS & PRICKLY CACTUS BOMB ====================
  function buildTreat(kind) {
    const g = new THREE.Group();
    let radius = 0.38;
    let pts = 25;
    let frenzyGain = 6;
    let isHazard = false;

    if (kind === 'candy') {
      const mat = candyMats[Math.floor(Math.random() * candyMats.length)];
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), mat);
      core.scale.set(1.24, 0.88, 0.88);
      core.castShadow = true;
      g.add(core);
      for (const sx of [-1, 1]) {
        const foil = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.26, 8), mat);
        foil.position.x = sx * 0.32;
        foil.rotation.z = sx * Math.PI * 0.5;
        g.add(foil);
      }
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.038, 6, 14), mWhite);
      stripe.rotation.y = Math.PI * 0.5;
      g.add(stripe);
      radius = 0.38;
      pts = 25;
      frenzyGain = 6;
    } else if (kind === 'lollipop') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.13, 22), mLollipopFace);
      disc.rotation.x = Math.PI * 0.5;
      disc.position.y = 0.38;
      disc.castShadow = true;
      g.add(disc);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.48, 8), mStick);
      stick.position.y = 0.04;
      g.add(stick);
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.028, 6, 12), candyMats[0]);
      bow.position.y = 0.10;
      g.add(bow);
      radius = 0.46;
      pts = 85;
      frenzyGain = 14;
    } else if (kind === 'star') {
      const st = new THREE.Mesh(starCoinGeo, mGoldGlow);
      st.position.y = 0.26;
      st.castShadow = true;
      g.add(st);
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.30, 1.30),
        new THREE.MeshBasicMaterial({ map: tex.goldHalo, transparent: true, opacity: 0.80, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.rotation.x = -Math.PI * 0.5;
      halo.position.y = 0.03;
      g.add(halo);
      radius = 0.46;
      pts = 120;
      frenzyGain = 22;
    } else {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), mCactus);
      orb.position.y = 0.32;
      orb.castShadow = true;
      g.add(orb);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 5), mStraw);
        sp.position.set(Math.cos(a) * 0.33, 0.32 + (i % 2 === 0 ? 0.08 : -0.04), Math.sin(a) * 0.33);
        sp.rotation.z = -Math.cos(a) * 1.4;
        sp.rotation.x = Math.sin(a) * 1.4;
        g.add(sp);
      }
      const fuse = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), mFuseGlow);
      fuse.position.y = 0.70;
      g.add(fuse);
      radius = 0.42;
      pts = -45;
      frenzyGain = 0;
      isHazard = true;
    }

    return { group: g, kind, radius, pts, frenzyGain, isHazard };
  }

  return {
    buildPinata,
    buildPlayer,
    buildTreat,
    candyMats,
    mats: { mWhite, mGold, mGoldGlow, mCactus, mStraw },
  };
}
