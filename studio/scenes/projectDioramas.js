import * as THREE from 'three';
import {
  PALETTES,
  bellWindow,
  createBrushedRoughness,
  createRoundedBox,
  createStudioEnvironment,
  smootherstep,
} from './shared.js';

const PROJECT_ACCENTS = {
  dark: {
    citecrawl: 0x69aeff,
    workforce: 0x4fd4e8,
    flowboard: 0x9eb0f8,
    gymfuel: 0x5fd1a5,
    converter: 0x7bc8e8,
    invytrack: 0xebb47a,
  },
  light: {
    citecrawl: 0x1252a8,
    workforce: 0x0a6679,
    flowboard: 0x3e4fb3,
    gymfuel: 0x0a6a4f,
    converter: 0x156384,
    invytrack: 0x8f4b16,
  },
};

function setupStage(renderer, theme, aspect = 1.9) {
  const p = PALETTES[theme];
  const isDark = theme === 'dark';
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(isDark ? 0x10151e : 0xf4f7fb);
  scene.environment = createStudioEnvironment(renderer, theme);
  scene.fog = new THREE.Fog(isDark ? 0x10151e : 0xf4f7fb, 11, 24);

  const camera = new THREE.PerspectiveCamera(28, aspect, 0.1, 50);
  camera.position.set(4.5, 3.05, 5.4);
  camera.lookAt(0, 0.15, 0);

  scene.add(new THREE.HemisphereLight(isDark ? 0xbdd5fa : 0xffffff, isDark ? 0x0b1018 : 0xcad3e0, isDark ? 0.95 : 1.55));
  const key = new THREE.DirectionalLight(isDark ? 0xeef4ff : 0xffffff, isDark ? 2.2 : 2.35);
  key.position.set(-4, 7.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 4;
  scene.add(key);

  const rim = new THREE.DirectionalLight(isDark ? 0x8cc0ff : 0xb2d0f7, isDark ? 1.8 : 0.8);
  rim.position.set(5, 3, -5);
  scene.add(rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.ShadowMaterial({ opacity: isDark ? 0.48 : 0.14, color: isDark ? 0x020408 : 0x1c2b40 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.95;
  floor.receiveShadow = true;
  scene.add(floor);

  return { scene, camera, p, isDark };
}

function labelTex(text, sub, bgHex, fgHex, accentHex) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = accentHex;
  ctx.fillRect(28, 34, 68, 10);
  ctx.fillStyle = fgHex;
  ctx.font = '700 48px "Consolas", monospace';
  ctx.fillText(text, 28, 120);
  ctx.globalAlpha = 0.7;
  ctx.font = '500 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(sub, 28, 162);
  ctx.globalAlpha = 0.35;
  ctx.fillRect(28, 204, 200, 8);
  ctx.fillRect(28, 226, 152, 8);
  ctx.fillRect(28, 248, 178, 8);
  ctx.fillRect(28, 270, 120, 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** 1. CiteCrawl — Glass webpage slabs scanned & linked via glowing citation filaments to an answer block. */
function buildCiteCrawl(renderer, theme) {
  const { scene, camera, p, isDark } = setupStage(renderer, theme);
  const acc = PROJECT_ACCENTS[theme].citecrawl;
  camera.position.set(4.1, 2.75, 5.4);
  camera.lookAt(0, 0.2, 0);

  const root = new THREE.Group();
  scene.add(root);

  const matTi = new THREE.MeshStandardMaterial({ color: p.titanium, metalness: 0.85, roughness: 0.25 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x1c2839 : 0xeaf1fa,
    roughness: 0.22,
    metalness: 0.12,
    clearcoat: 0.8,
  });
  const matAcc = new THREE.MeshStandardMaterial({
    color: acc, emissive: acc, emissiveIntensity: isDark ? 0.85 : 0.35, roughness: 0.25,
  });

  // Three staggered crawled webpage slabs
  const pages = [];
  [-1.55, -0.55, 0.45].forEach((x, i) => {
    const slab = new THREE.Group();
    slab.position.set(x, 0.15 + i * 0.12, -0.55 + i * 0.42);
    slab.rotation.y = 0.26;
    const body = new THREE.Mesh(createRoundedBox(0.95, 1.32, 0.06, 0.06, 0.012, 3), matGlass);
    body.castShadow = true; body.receiveShadow = true;
    slab.add(body);
    // Page header bar
    const hdr = new THREE.Mesh(createRoundedBox(0.76, 0.12, 0.08, 0.02, 0.004, 2), matTi);
    hdr.position.set(0, 0.46, 0.01);
    slab.add(hdr);
    // Text line chunks
    [0.2, 0.02, -0.16, -0.34].forEach((ly, j) => {
      const bar = new THREE.Mesh(
        createRoundedBox(0.72 - (j % 2) * 0.16, 0.06, 0.075, 0.015, 0.003, 2),
        j === i ? matAcc : matTi
      );
      bar.position.set(-(j % 2) * 0.08, ly, 0.01);
      slab.add(bar);
    });
    root.add(slab);
    pages.push(slab);
  });

  // Scanner light bar sweeping over slabs
  const scanner = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.56, 0.28), matAcc);
  scanner.position.set(-1.55, 0.25, 0);
  root.add(scanner);

  // Grounded Answer Monolith on right
  const answer = new THREE.Mesh(createRoundedBox(1.12, 1.05, 0.22, 0.1, 0.025, 4), matTi);
  answer.position.set(1.82, 0.15, 0.35);
  answer.rotation.y = -0.32;
  answer.castShadow = true;
  root.add(answer);
  const ansBadge = new THREE.Mesh(createRoundedBox(0.78, 0.16, 0.24, 0.04, 0.008, 2), matAcc);
  ansBadge.position.set(1.82, 0.42, 0.35);
  ansBadge.rotation.y = -0.32;
  root.add(ansBadge);

  // Curved citation filaments linking each crawled slab to the answer block
  const pulses = [];
  pages.forEach((pg, i) => {
    const start = pg.position.clone().add(new THREE.Vector3(0.42, 0.05 - i * 0.1, 0.08));
    const end = new THREE.Vector3(1.36, 0.35 - i * 0.22, 0.38);
    const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.55 + i * 0.12, 0.28));
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.014, 8, false), matAcc);
    root.add(tube);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), matAcc);
    root.add(bead);
    pulses.push({ curve, bead, offset: i / 3 });
  });

  function update(timeSec) {
    const T = 6.0;
    const t = ((timeSec % T) + T) % T;
    const ph = (t / T) * Math.PI * 2;
    pages.forEach((pg, i) => {
      pg.position.y = 0.15 + i * 0.12 + Math.sin(ph + i * 1.1) * 0.06;
    });
    scanner.position.x = -1.55 + (0.5 - 0.5 * Math.cos(ph)) * 2.0;
    pulses.forEach(({ curve, bead, offset }) => {
      const u = (t / T + offset) % 1.0;
      bead.position.copy(curve.getPoint(u));
    });
    root.rotation.y = Math.sin(ph) * 0.1;
  }
  update(0);
  return { scene, camera, update };
}

/** 2. Workforce Pulse — Architectural 3D bar stage + sweeping KPI trend ribbon. */
function buildWorkforce(renderer, theme) {
  const { scene, camera, p, isDark } = setupStage(renderer, theme);
  const acc = PROJECT_ACCENTS[theme].workforce;
  camera.position.set(4.5, 3.15, 5.2);
  camera.lookAt(0, 0.25, 0);

  const root = new THREE.Group();
  scene.add(root);

  const base = new THREE.Mesh(
    createRoundedBox(4.3, 0.14, 2.35, 0.18, 0.03, 4),
    new THREE.MeshStandardMaterial({ color: isDark ? 0x151c27 : 0xe4ebf3, roughness: 0.55, metalness: 0.2 })
  );
  base.position.y = -0.68;
  base.receiveShadow = true; base.castShadow = true;
  root.add(base);

  const matBarBase = new THREE.MeshStandardMaterial({ color: isDark ? 0x364963 : 0xc6d2e2, metalness: 0.42, roughness: 0.32 });
  const matAcc = new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: isDark ? 0.55 : 0.18, metalness: 0.6, roughness: 0.22 });
  const heights = [0.65, 1.08, 0.88, 1.48, 1.24, 1.85, 1.56, 2.1];
  const bars = [];
  heights.forEach((h, i) => {
    const x = -1.68 + i * 0.48;
    const bar = new THREE.Mesh(createRoundedBox(0.3, h, 0.3, 0.04, 0.014, 3), i >= 5 ? matAcc : matBarBase);
    bar.position.set(x, -0.61 + h / 2, -0.35);
    bar.castShadow = true; bar.receiveShadow = true;
    root.add(bar);
    bars.push({ bar, baseH: h, idx: i });
  });

  // Smooth glowing KPI trend curve floating in front of bars
  const curvePts = heights.map((h, i) => new THREE.Vector3(-1.68 + i * 0.48, -0.3 + h * 0.86, 0.38));
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const ribbon = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.042, 12, false), matAcc);
  ribbon.castShadow = true;
  root.add(ribbon);

  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), matAcc);
  root.add(bead);

  // Subtle horizontal datum rules
  [0.0, 0.6, 1.2].forEach((y) => {
    const rule = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: p.titanium, transparent: true, opacity: 0.22 }));
    rule.position.set(0, y, -0.78);
    root.add(rule);
  });

  function update(timeSec) {
    const T = 6.0;
    const t = ((timeSec % T) + T) % T;
    const ph = (t / T) * Math.PI * 2;
    bars.forEach(({ bar, baseH, idx }) => {
      const sy = 1 + Math.sin(ph + idx * 0.55) * 0.1;
      bar.scale.y = sy;
      bar.position.y = -0.61 + (baseH * sy) / 2;
    });
    bead.position.copy(curve.getPoint(t / T));
    root.rotation.y = Math.sin(ph) * 0.09;
  }
  update(0);
  return { scene, camera, update };
}

/** 3. Flowboard — True 3D isometric Kanban workspace with cards arcing cleanly between columns. */
function buildFlowboard(renderer, theme) {
  const { scene, camera, p, isDark } = setupStage(renderer, theme);
  const acc = PROJECT_ACCENTS[theme].flowboard;
  camera.position.set(0.4, 2.7, 6.2);
  camera.lookAt(0, 0.12, 0);

  const root = new THREE.Group();
  root.rotation.y = -0.24;
  scene.add(root);

  const matCol = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x1c2739 : 0xe9eef5,
    roughness: 0.28,
    metalness: 0.16,
    clearcoat: 0.6,
  });
  const matCard = new THREE.MeshStandardMaterial({ color: isDark ? 0x30415c : 0xffffff, roughness: 0.32, metalness: 0.12 });
  const matAcc = new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: isDark ? 0.6 : 0.2, roughness: 0.28 });
  const matDone = new THREE.MeshStandardMaterial({ color: p.emerald, emissive: p.emerald, emissiveIntensity: isDark ? 0.45 : 0.15, roughness: 0.28 });

  const colXs = [-1.52, 0, 1.52];
  colXs.forEach((cx, ci) => {
    const col = new THREE.Mesh(createRoundedBox(1.26, 2.15, 0.12, 0.1, 0.02, 4), matCol);
    col.position.set(cx, 0.08, 0);
    col.castShadow = true; col.receiveShadow = true;
    root.add(col);
    const hdr = new THREE.Mesh(createRoundedBox(0.95, 0.1, 0.16, 0.03, 0.008, 2), ci === 2 ? matDone : (ci === 1 ? matAcc : new THREE.MeshStandardMaterial({ color: p.titanium, roughness: 0.3 })));
    hdr.position.set(cx, 0.92, 0.02);
    root.add(hdr);

    // Static grounded cards in each column
    const count = ci === 0 ? 2 : ci === 1 ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const card = new THREE.Mesh(createRoundedBox(1.0, 0.38, 0.09, 0.05, 0.012, 3), matCard);
      card.position.set(cx, 0.46 - k * 0.5, 0.12);
      card.castShadow = true;
      root.add(card);
      const pill = new THREE.Mesh(createRoundedBox(0.42, 0.06, 0.11, 0.02, 0.003, 2), ci === 2 ? matDone : matAcc);
      pill.position.set(cx - 0.22, 0.53 - k * 0.5, 0.13);
      root.add(pill);
    }
  });

  // Hero active task card that physically lifts, arcs, and drops across columns!
  const mover = new THREE.Group();
  const moverCard = new THREE.Mesh(createRoundedBox(1.02, 0.4, 0.11, 0.055, 0.014, 3), matAcc);
  moverCard.castShadow = true;
  mover.add(moverCard);
  root.add(mover);

  function update(timeSec) {
    const T = 6.0;
    const t = ((timeSec % T) + T) % T;
    // Move col 0 -> col 1 -> col 2 -> smoothly loop back
    let x = -1.52, y = -0.54, z = 0.18, rz = 0;
    if (t < 2.2) {
      const u = smootherstep(0.2, 2.0, t);
      x = THREE.MathUtils.lerp(-1.52, 0, u);
      y = THREE.MathUtils.lerp(-0.54, -0.04, u);
      z = 0.18 + Math.sin(u * Math.PI) * 0.65;
      rz = Math.sin(u * Math.PI) * 0.12;
    } else if (t < 4.4) {
      const u = smootherstep(2.4, 4.2, t);
      x = THREE.MathUtils.lerp(0, 1.52, u);
      y = THREE.MathUtils.lerp(-0.04, -0.54, u);
      z = 0.18 + Math.sin(u * Math.PI) * 0.65;
      rz = -Math.sin(u * Math.PI) * 0.12;
    } else {
      const u = smootherstep(4.6, 5.8, t);
      x = THREE.MathUtils.lerp(1.52, -1.52, u);
      y = -0.54 + Math.sin(u * Math.PI) * 0.25;
      z = 0.18 + Math.sin(u * Math.PI) * 0.9;
      rz = Math.sin(u * Math.PI) * 0.08;
    }
    mover.position.set(x, y, z);
    mover.rotation.z = rz;
    root.rotation.y = -0.22 + Math.sin((t / T) * Math.PI * 2) * 0.1;
  }
  update(0);
  return { scene, camera, update };
}

/** 4. GymFuel — Rotating 3D lathed protein shaker + nutrition macro torus rings. */
function buildGymFuel(renderer, theme) {
  const { scene, camera, p, isDark } = setupStage(renderer, theme);
  const acc = PROJECT_ACCENTS[theme].gymfuel;
  camera.position.set(4.1, 2.55, 5.9);
  camera.lookAt(0, 0.25, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Pedestal disc
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.58, 0.18, 48),
    new THREE.MeshStandardMaterial({ color: isDark ? 0x151c27 : 0xe3eaf3, roughness: 0.48, metalness: 0.28 })
  );
  ped.position.y = -0.82;
  ped.receiveShadow = true; ped.castShadow = true;
  root.add(ped);

  const shaker = new THREE.Group();
  shaker.position.y = -0.73;
  root.add(shaker);

  // High-segment lathed bottle profile (tapered ergonomic grip!)
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.60, 0.12),
    new THREE.Vector2(0.57, 0.72),
    new THREE.Vector2(0.65, 1.48),
    new THREE.Vector2(0.68, 1.72),
    new THREE.Vector2(0.60, 1.78),
    new THREE.Vector2(0.0, 1.78),
  ];
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 64),
    new THREE.MeshPhysicalMaterial({
      color: isDark ? 0x344359 : 0x2c394c,
      roughness: 0.26,
      metalness: 0.48,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    })
  );
  body.castShadow = true; body.receiveShadow = true;
  shaker.add(body);

  // Brushed titanium mid collar ring
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.695, 0.695, 0.14, 64),
    new THREE.MeshStandardMaterial({ color: p.titanium, metalness: 0.92, roughness: 0.22, roughnessMap: createBrushedRoughness() })
  );
  collar.position.y = 1.66;
  shaker.add(collar);

  // Clean offset measurement sleeve band (zero z-fighting!)
  const bandCanvas = document.createElement('canvas');
  bandCanvas.width = 512; bandCanvas.height = 96;
  const bctx = bandCanvas.getContext('2d');
  bctx.fillStyle = isDark ? '#5fd1a5' : '#0a6a4f';
  bctx.fillRect(0, 0, 512, 96);
  bctx.fillStyle = 'rgba(13,17,23,0.78)';
  bctx.font = '700 32px "Consolas", monospace';
  bctx.textAlign = 'center'; bctx.textBaseline = 'middle';
  bctx.fillText('GYMFUEL  ·  700 ML', 256, 48);
  for (let i = 0; i < 12; i++) bctx.fillRect(i * 44 + 8, 8, 2, i % 2 === 0 ? 16 : 9);
  const bandTex = new THREE.CanvasTexture(bandCanvas);
  bandTex.colorSpace = THREE.SRGBColorSpace;
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.635, 0.608, 0.24, 64, 1, true),
    new THREE.MeshStandardMaterial({ map: bandTex, emissive: new THREE.Color(acc), emissiveMap: bandTex, emissiveIntensity: isDark ? 0.25 : 0.08, roughness: 0.28, side: THREE.FrontSide })
  );
  band.position.y = 1.05;
  shaker.add(band);

  // Recessed translucent dome lid
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.67, 0.26, 40),
    new THREE.MeshStandardMaterial({ color: p.obsidian, metalness: 0.4, roughness: 0.35 })
  );
  lid.position.y = 1.88;
  lid.castShadow = true;
  shaker.add(lid);

  // Flip spout cap
  const spout = new THREE.Mesh(createRoundedBox(0.24, 0.2, 0.32, 0.06, 0.02, 3), new THREE.MeshStandardMaterial({ color: acc, roughness: 0.3 }));
  spout.position.set(0.18, 2.06, 0.0);
  spout.rotation.z = -0.18;
  shaker.add(spout);

  // Carry loop handle
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.042, 14, 32, Math.PI * 1.15), new THREE.MeshStandardMaterial({ color: p.titanium, metalness: 0.88, roughness: 0.22 }));
  loop.position.set(-0.38, 1.98, 0);
  loop.rotation.z = 1.2;
  shaker.add(loop);

  // Orbiting subtle macro rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.026, 12, 64),
    new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: isDark ? 0.55 : 0.18, roughness: 0.3 })
  );
  ring1.position.y = 0.25;
  ring1.rotation.x = Math.PI / 2 - 0.24;
  root.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.015, 10, 64),
    new THREE.MeshStandardMaterial({ color: p.titanium, metalness: 0.85, roughness: 0.25, transparent: true, opacity: 0.65 })
  );
  ring2.position.y = 0.48;
  ring2.rotation.x = Math.PI / 2 + 0.28;
  root.add(ring2);

  function update(timeSec) {
    const T = 6.0;
    const t = ((timeSec % T) + T) % T;
    const ph = (t / T) * Math.PI * 2;
    shaker.rotation.y = ph;
    shaker.position.y = -0.73 + Math.sin(ph * 2) * 0.045;
    ring1.rotation.z = ph;
    ring2.rotation.z = -ph;
  }
  update(0);
  return { scene, camera, update };
}

/** 5. File Converter — Frosted DOCX slab sliding through an optical titanium iris into PDF/PNG/WEBP. */
function buildConverter(renderer, theme) {
  const { scene, camera, p, isDark } = setupStage(renderer, theme);
  const acc = PROJECT_ACCENTS[theme].converter;
  camera.position.set(1.2, 2.35, 6.0);
  camera.lookAt(0, 0.18, 0);

  const root = new THREE.Group();
  root.rotation.y = -0.18;
  scene.add(root);

  const bgCard = isDark ? '#182334' : '#ffffff';
  const fgCard = isDark ? '#f0f4fa' : '#0e1726';
  const accHex = isDark ? '#7bc8e8' : '#156384';

  const makeSheet = (label, sub, colorHex) => {
    const tex = labelTex(label, sub, bgCard, fgCard, colorHex);
    const grp = new THREE.Group();
    const slab = new THREE.Mesh(
      createRoundedBox(1.16, 1.48, 0.065, 0.08, 0.015, 3),
      new THREE.MeshStandardMaterial({ color: p.titanium, metalness: 0.72, roughness: 0.26 })
    );
    slab.castShadow = true;
    grp.add(slab);
    // Explicit front & back crisp decals so DOCX / PDF / WEBP read razor sharp!
    const decalMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: isDark ? 0.24 : 0.05,
      roughness: 0.32,
      metalness: 0.04,
    });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.38), decalMat);
    front.position.z = 0.036;
    grp.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.38), decalMat);
    back.position.z = -0.036;
    back.rotation.y = Math.PI;
    grp.add(back);
    return grp;
  };

  // Central machined optical transformation ring
  const irisGroup = new THREE.Group();
  irisGroup.position.set(0, 0.18, 0);
  root.add(irisGroup);
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.11, 20, 48),
    new THREE.MeshStandardMaterial({ color: p.titanium, metalness: 0.9, roughness: 0.22, roughnessMap: createBrushedRoughness() })
  );
  outerRing.rotation.y = Math.PI / 2;
  outerRing.castShadow = true;
  irisGroup.add(outerRing);
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.032, 14, 48),
    new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: isDark ? 0.95 : 0.35, roughness: 0.2 })
  );
  glowRing.rotation.y = Math.PI / 2;
  irisGroup.add(glowRing);

  const srcDoc = makeSheet('DOCX', 'source', '#9eb0f8');
  srcDoc.position.set(-1.75, 0.18, 0.05);
  srcDoc.rotation.y = 0.28;
  root.add(srcDoc);

  const outPdf = makeSheet('PDF', 'converted', accHex);
  outPdf.position.set(1.55, 0.18, 0.24);
  outPdf.rotation.y = -0.22;
  root.add(outPdf);

  const outWebp = makeSheet('WEBP', 'optimized', isDark ? '#5fd1a5' : '#0a6a4f');
  outWebp.position.set(1.92, 0.26, -0.35);
  outWebp.rotation.y = -0.32;
  root.add(outWebp);

  function update(timeSec) {
    const T = 6.0;
    const t = ((timeSec % T) + T) % T;
    const ph = (t / T) * Math.PI * 2;
    srcDoc.position.x = -1.78 + Math.sin(ph) * 0.24;
    srcDoc.position.y = 0.18 + Math.cos(ph) * 0.08;
    outPdf.position.x = 1.56 - Math.sin(ph) * 0.18;
    outPdf.position.y = 0.18 + Math.sin(ph) * 0.09;
    outWebp.position.y = 0.26 + Math.cos(ph + 1.0) * 0.09;
    irisGroup.rotation.x = ph;
    const pulse = bellWindow(1.5, 4.5, t);
    glowRing.material.emissiveIntensity = (isDark ? 0.65 : 0.25) + pulse * 0.7;
  }
  update(0);
  return { scene, camera, update };
}

/** 6. Invy Track — Architectural 3D pharmacy stock rack with organized medicine boxes & glass vials. */
function buildInvyTrack(renderer, theme) {
  const { scene, camera, p, isDark } = setupStage(renderer, theme);
  const acc = PROJECT_ACCENTS[theme].invytrack;
  camera.position.set(4.1, 2.55, 5.2);
  camera.lookAt(0, 0.25, 0);

  const root = new THREE.Group();
  scene.add(root);

  const matRack = new THREE.MeshStandardMaterial({ color: p.titanium, metalness: 0.85, roughness: 0.26, roughnessMap: createBrushedRoughness() });
  const matShelf = new THREE.MeshStandardMaterial({ color: isDark ? 0x1a222f : 0xe4ebf3, roughness: 0.45, metalness: 0.25 });
  const matBoxWhite = new THREE.MeshStandardMaterial({ color: isDark ? 0xd9e1ec : 0xffffff, roughness: 0.48, metalness: 0.05 });
  const matTeal = new THREE.MeshStandardMaterial({ color: p.emerald, roughness: 0.35, metalness: 0.15 });
  const matAmber = new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: isDark ? 0.22 : 0.08, roughness: 0.22, metalness: 0.1 });
  const matVialGlass = new THREE.MeshPhysicalMaterial({ color: isDark ? 0xd9a166 : 0xb56d2c, roughness: 0.12, metalness: 0.05, transmission: 0.45, transparent: true, opacity: 0.86 });

  // Vertical uprights
  [-1.78, 1.78].forEach((x) => {
    [-0.55, 0.55].forEach((z) => {
      const post = new THREE.Mesh(createRoundedBox(0.08, 2.32, 0.08, 0.02, 0.008, 2), matRack);
      post.position.set(x, 0.22, z);
      post.castShadow = true;
      root.add(post);
    });
  });

  const scanLed = [];
  // Two organized shelf tiers
  [-0.55, 0.38].forEach((sy, tier) => {
    const shelf = new THREE.Mesh(createRoundedBox(3.68, 0.09, 1.24, 0.04, 0.014, 3), matShelf);
    shelf.position.set(0, sy, 0);
    shelf.castShadow = true; shelf.receiveShadow = true;
    root.add(shelf);

    // Subtle batch LED status bar along front lip
    const strip = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.024, 0.025), matTeal.clone());
    strip.position.set(0, sy, 0.62);
    root.add(strip);
    scanLed.push(strip);

    if (tier === 0) {
      // Bottom shelf: neat pharmacy carton boxes
      for (let i = 0; i < 6; i++) {
        const bx = -1.32 + i * 0.53;
        const h = 0.52 + (i % 3) * 0.1;
        const box = new THREE.Mesh(createRoundedBox(0.4, h, 0.58, 0.03, 0.012, 2), i === 4 ? matAmber : matBoxWhite);
        box.position.set(bx, sy + 0.045 + h / 2, 0.04);
        box.castShadow = true; box.receiveShadow = true;
        root.add(box);
        const cap = new THREE.Mesh(createRoundedBox(0.405, 0.08, 0.585, 0.02, 0.005, 2), i === 4 ? matRack : matTeal);
        cap.position.set(bx, sy + 0.045 + h - 0.14, 0.04);
        root.add(cap);
      }
    } else {
      // Top shelf: translucent amber & teal prescription vials
      for (let i = 0; i < 7; i++) {
        const vx = -1.35 + i * 0.45;
        const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.48 + (i % 2) * 0.1, 24), i === 2 ? matTeal : matVialGlass);
        vial.position.set(vx, sy + 0.045 + (0.48 + (i % 2) * 0.1) / 2, 0.05);
        vial.castShadow = true;
        root.add(vial);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.085, 24), matRack);
        lid.position.set(vx, sy + 0.045 + 0.48 + (i % 2) * 0.1 + 0.035, 0.05);
        root.add(lid);
      }
    }
  });

  // Top roof bar
  const topBar = new THREE.Mesh(createRoundedBox(3.68, 0.07, 1.24, 0.04, 0.014, 3), matShelf);
  topBar.position.set(0, 1.35, 0);
  root.add(topBar);

  // Subtle vertical scan bar gliding left-to-right across batches
  const scanBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 1.9, 1.32),
    new THREE.MeshBasicMaterial({ color: acc, transparent: true, opacity: isDark ? 0.34 : 0.22 })
  );
  scanBeam.position.set(-1.5, 0.38, 0);
  root.add(scanBeam);

  function update(timeSec) {
    const T = 6.0;
    const t = ((timeSec % T) + T) % T;
    const ph = (t / T) * Math.PI * 2;
    scanBeam.position.x = Math.sin(ph) * 1.48;
    root.rotation.y = Math.sin(ph) * 0.1;
  }
  update(0);
  return { scene, camera, update };
}

export function buildProjectDiorama(renderer, id, theme = 'dark') {
  const builders = {
    citecrawl: buildCiteCrawl,
    workforce: buildWorkforce,
    flowboard: buildFlowboard,
    gymfuel: buildGymFuel,
    converter: buildConverter,
    invytrack: buildInvyTrack,
  };
  const out = builders[id](renderer, theme);
  return {
    ...out,
    dispose() {
      out.scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };
}
