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
    startPos: [1.55, -2.55],
    facing: -0.45,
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
    startPos: [-2.65, -0.55],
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
    startPos: [2.68, 0.45],
    facing: -Math.PI * 0.56,
  },
];

// Solid Outward-Normal LatheGeometry Woven Straw Fiesta Sombrero (bottom-to-top winding so crown dome is 100% solid!)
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
function makeStarGeo(outerR = 0.28, innerR = 0.13, depth = 0.09) {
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
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function createFiestaModels(tex) {
  const sombreroGeo = makeSombreroGeo();
  const starCoinGeo = makeStarGeo(0.29, 0.13, 0.085);

  const mEye = new THREE.MeshPhysicalMaterial({ color: 0x1a131c, roughness: 0.05, clearcoat: 1.0 });
  const mWhite = new THREE.MeshPhysicalMaterial({ color: 0xf8f3ea, roughness: 0.30, clearcoat: 0.30 });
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
  const mCrackGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.4, 0.5) });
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

  // ==================== 1. 3 SCULPTED MULTI-PART 3D PIÑATAS (BURRO, T-REX, ROYAL GOLDEN STAR!) ====================
  function buildPinata(tier) {
    const g = new THREE.Group();
    const isGold = tier === 'star';
    const mPaper = new THREE.MeshStandardMaterial({
      map: tier === 'burro' ? tex.fringeBurro : tier === 'rex' ? tex.fringeRex : tex.fringeGold,
      emissive: isGold ? 0xb87000 : 0x000000,
      emissiveIntensity: isGold ? 0.42 : 0,
      roughness: isGold ? 0.26 : 0.66,
      metalness: isGold ? 0.52 : 0.04,
    });

    // Top braided hanging ring (exact anchor where the pergola rope attaches!)
    const hangRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 8, 16), mGold);
    hangRing.position.y = tier === 'star' ? 1.12 : 1.05;
    g.add(hangRing);

    if (tier === 'burro') {
      // Iconic Rainbow Mexican Fiesta Donkey Piñata!
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.64, 12, 18), mPaper);
      torso.rotation.z = Math.PI * 0.5;
      torso.position.y = 0.06;
      torso.castShadow = true;
      g.add(torso);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.56, 14), mPaper);
      neck.position.set(0.44, 0.44, 0);
      neck.rotation.z = -0.35;
      neck.castShadow = true;
      g.add(neck);

      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.34, 10, 14), mPaper);
      head.rotation.z = Math.PI * 0.5 - 0.18;
      head.position.set(0.68, 0.72, 0);
      head.castShadow = true;
      g.add(head);

      // Tall joyful burro ears
      for (const sz of [-0.14, 0.14]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 10), mPaper);
        ear.position.set(0.54, 1.05, sz);
        ear.rotation.set(sz * 1.4, 0, 0.25);
        g.add(ear);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), mEye);
        eye.position.set(0.76, 0.80, sz * 1.48);
        g.add(eye);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), mWhite);
        glint.position.set(0.80, 0.82, sz * 1.56);
        g.add(glint);
      }

      // 4 Stubby fringed fiesta legs
      for (const [lx, lz] of [[-0.30, -0.22], [-0.30, 0.22], [0.28, -0.22], [0.28, 0.22]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.48, 10), mPaper);
        leg.position.set(lx, -0.44, lz);
        leg.castShadow = true;
        g.add(leg);
      }

      // Colorful tissue-paper mane & tail tassel
      for (let i = 0; i < 4; i++) {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 6), candyMats[i % candyMats.length]);
        tuft.position.set(0.32 + i * 0.08, 0.62 + i * 0.09, 0);
        tuft.rotation.z = 0.7;
        g.add(tuft);
      }
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.44, 8), candyMats[0]);
      tail.position.set(-0.78, -0.05, 0);
      tail.rotation.z = 0.95;
      g.add(tail);
    } else if (tier === 'rex') {
      // Chunky Turquoise Party T-Rex Piñata with Golden Dorsal Plates!
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), mPaper);
      body.scale.set(1.18, 1.05, 0.92);
      body.position.y = 0.06;
      body.castShadow = true;
      g.add(body);

      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.48), mPaper);
      snout.position.set(0.58, 0.56, 0);
      snout.rotation.z = -0.10;
      snout.castShadow = true;
      g.add(snout);

      for (const sz of [-0.25, 0.25]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), mEye);
        eye.position.set(0.56, 0.68, sz);
        g.add(eye);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), mWhite);
        glint.position.set(0.60, 0.70, sz * 1.08);
        g.add(glint);
      }

      // Golden jagged fiesta dorsal crest plates
      for (let i = 0; i < 5; i++) {
        const a = -0.3 + i * 0.42;
        const plate = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), candyMats[i % candyMats.length]);
        plate.position.set(0.32 - i * 0.26, 0.78 - i * 0.14, 0);
        plate.rotation.z = a;
        g.add(plate);
      }

      // Swishing Dino Tail + Stompy Feet
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 12), mPaper);
      tail.position.set(-0.78, -0.05, 0);
      tail.rotation.z = Math.PI * 0.5 + 0.22;
      tail.castShadow = true;
      g.add(tail);
      for (const sz of [-0.24, 0.24]) {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.44, 10), mPaper);
        foot.position.set(0.08, -0.50, sz);
        g.add(foot);
      }
    } else {
      // ROYAL 7-POINTED GOLDEN MEXICAN FIESTA STAR PIÑATA (HDR GLOWING FINALE JACKPOT!!)
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.54, 20, 16), mGoldGlow);
      core.castShadow = true;
      g.add(core);
      const dirs = [
        [0, 1, 0], [0, -1, 0], [1, 0.15, 0], [-1, 0.15, 0],
        [0, 0.15, 1], [0, 0.15, -1], [0.68, 0.68, 0.4], [-0.68, 0.68, -0.4],
      ];
      dirs.forEach(([dx, dy, dz], idx) => {
        const v = new THREE.Vector3(dx, dy, dz).normalize();
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.78, 12), idx % 2 === 0 ? mPaper : mGoldGlow);
        cone.position.copy(v).multiplyScalar(0.68);
        cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
        cone.castShadow = true;
        g.add(cone);
        // Fluttering colorful paper streamer tip on each star spike!
        const streamer = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), candyMats[idx % candyMats.length]);
        streamer.position.copy(v).multiplyScalar(1.12);
        streamer.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), v);
        g.add(streamer);
      });
    }

    // Glowing Inner Candy Crack Bands (hidden while intact, blaze bright HDR gold as Piñata nears SHATTER!)
    const crackRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.048, 8, 24), mCrackGlow);
    crackRing.rotation.x = Math.PI * 0.5;
    crackRing.visible = false;
    g.add(crackRing);

    const crackRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.042, 8, 24), mCrackGlow);
    crackRing2.rotation.z = 0.65;
    crackRing2.visible = false;
    g.add(crackRing2);

    return { group: g, crackRing, crackRing2, topOffsetY: tier === 'star' ? 1.12 : 1.05 };
  }

  // ==================== 2. 4 PIXAR-TOY FIESTA PARTY ANIMALS + SOMBREROS + CANDY BASKETS + FOAM BATS ====================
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

    // Golden Bat Frenzy Aura Ring around CAPY's feet (blazes bright gold during Frenzy!)
    const frenzyAura = new THREE.Mesh(
      new THREE.RingGeometry(0.66, 0.92, 28),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.38, 0.42), transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    frenzyAura.rotation.x = -Math.PI * 0.5;
    frenzyAura.position.y = 0.04;
    frenzyAura.visible = false;
    root.add(frenzyAura);

    const rig = new THREE.Group();
    root.add(rig);

    // Chubby Animated Feet
    const footL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mEar);
    footL.scale.set(1.0, 0.65, 1.35);
    footL.position.set(-0.22, 0.10, 0.06);
    rig.add(footL);
    const footR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mEar);
    footR.scale.set(1.0, 0.65, 1.35);
    footR.position.set(0.22, 0.10, 0.06);
    rig.add(footR);

    // Woven Fiesta Striped Poncho Cone-Mantle Torso!
    const poncho = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.56, 0.56, 20), mPoncho);
    poncho.position.y = 0.44;
    poncho.castShadow = true;
    rig.add(poncho);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 18), mGold);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.72;
    rig.add(collar);

    // Woven Candy Basket Strapped on the Back (visibly fills with colorful 3D candies as player scores!!)
    const basket = new THREE.Group();
    basket.position.set(0, 0.46, -0.46);
    const bCup = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.19, 0.34, 14), mBasket);
    bCup.castShadow = true;
    basket.add(bCup);
    const bRim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.032, 6, 14), mGold);
    bRim.rotation.x = Math.PI * 0.5;
    bRim.position.y = 0.17;
    basket.add(bRim);
    const basketCandies = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i < 4 ? 0.10 : 0.14;
      const cBall = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 6), candyMats[i % candyMats.length]);
      cBall.position.set(Math.cos(a) * r, 0.17 + Math.floor(i / 4) * 0.09, Math.sin(a) * r);
      cBall.visible = false;
      basket.add(cBall);
      basketCandies.push(cBall);
    }
    rig.add(basket);

    // Expressive Sculpted Animal Head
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

    // Species-Specific Cute Ears / Frills + Festive Headwear!
    if (spec.species === 'capy') {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mEar);
        ear.position.set(sx * 0.34, 0.30, -0.05);
        head.add(ear);
      }
      // Iconic Woven Fiesta Straw Sombrero with Colorful Pom-Poms on CAPY (YOU)!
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
      }
      // Colorful Marigold Flower Crown on LUNA Bunny!
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), candyMats[i % candyMats.length]);
        fl.position.set(Math.cos(a) * 0.36, 0.30, Math.sin(a) * 0.36);
        head.add(fl);
      }
    } else {
      // Adorable Pink Axolotl External Gill Frills on CHICO!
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

    // Chubby Paws
    const pawL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.20, 8, 10), mBody);
    pawL.position.set(-0.48, 0.52, 0.14);
    pawL.rotation.z = -0.5;
    rig.add(pawL);

    // Articulated Bat Arm & Striped Foam Fiesta Bat (cleanly pivoted OUTSIDE right shoulder — ZERO body/head clipping!)
    const batPivot = new THREE.Group();
    batPivot.position.set(0.50, 0.58, 0.14);
    rig.add(batPivot);

    const pawR = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.20, 8, 10), mBody);
    pawR.rotation.z = 0.65;
    batPivot.add(pawR);

    const batMat = new THREE.MeshPhysicalMaterial({ color: spec.batCol, roughness: 0.26, clearcoat: 0.72 });
    const batMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.055, 1.05, 12), batMat);
    batMesh.position.set(0.08, 0.52, 0.12);
    batMesh.rotation.x = 0.35;
    batMesh.castShadow = true;
    batPivot.add(batMesh);

    const batBand = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.095, 0.18, 12), mGold);
    batBand.position.set(0.08, 0.70, 0.18);
    batBand.rotation.x = 0.35;
    batPivot.add(batBand);

    // Orbiting 3D Cartoon Dizzy Stars (when bonked by Piñata or rival!)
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

    // Golden Victory Crown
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
      frenzyAura,
      basketCandies,
      happyMouth,
      dizzyRing,
      crown,
    };
  }

  // ==================== 3. BOUNCING 3D FIESTA TREATS & PRICKLY CACTUS BOMB ====================
  function buildTreat(kind) {
    const g = new THREE.Group();
    let radius = 0.34;
    let pts = 35;
    let frenzyGain = 8;
    let isHazard = false;

    if (kind === 'candy') {
      const mat = candyMats[Math.floor(Math.random() * candyMats.length)];
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 10), mat);
      core.scale.set(1.22, 0.88, 0.88);
      core.castShadow = true;
      g.add(core);
      for (const sx of [-1, 1]) {
        const foil = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 8), mat);
        foil.position.x = sx * 0.27;
        foil.rotation.z = sx * Math.PI * 0.5;
        g.add(foil);
      }
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 14), mWhite);
      stripe.rotation.y = Math.PI * 0.5;
      g.add(stripe);
      radius = 0.34;
      pts = 35;
      frenzyGain = 7;
    } else if (kind === 'lollipop') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.11, 20), mLollipopFace);
      disc.rotation.x = Math.PI * 0.5;
      disc.position.y = 0.32;
      disc.castShadow = true;
      g.add(disc);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 8), mStick);
      stick.position.y = 0.02;
      g.add(stick);
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.025, 6, 12), candyMats[0]);
      bow.position.y = 0.08;
      g.add(bow);
      radius = 0.42;
      pts = 110;
      frenzyGain = 16;
    } else if (kind === 'star') {
      const st = new THREE.Mesh(starCoinGeo, mGoldGlow);
      st.position.y = 0.22;
      st.castShadow = true;
      g.add(st);
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.15),
        new THREE.MeshBasicMaterial({ map: tex.goldHalo, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.rotation.x = -Math.PI * 0.5;
      halo.position.y = 0.03;
      g.add(halo);
      radius = 0.42;
      pts = 140;
      frenzyGain = 26;
    } else {
      // Mischievous Prickly-Pear Cactus Bomb (WHACK with your bat to launch at rivals, or avoid!)
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mCactus);
      orb.position.y = 0.28;
      orb.castShadow = true;
      g.add(orb);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.16, 5), mStraw);
        sp.position.set(Math.cos(a) * 0.29, 0.28 + (i % 2 === 0 ? 0.07 : -0.04), Math.sin(a) * 0.29);
        sp.rotation.z = -Math.cos(a) * 1.4;
        sp.rotation.x = Math.sin(a) * 1.4;
        g.add(sp);
      }
      const fuse = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), mFuseGlow);
      fuse.position.y = 0.62;
      g.add(fuse);
      radius = 0.38;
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
