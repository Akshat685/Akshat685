import * as THREE from 'three';
import {
  PALETTES,
  bellWindow,
  createBrushedRoughness,
  createFeltTexture,
  createRoundedBox,
  createStudioEnvironment,
  createWoodTexture,
  drawMonogram,
  loadTexture,
  smoothstep,
} from './shared.js';

/** Build the ultrawide monitor screen CanvasTexture updated smoothly every frame. */
function createMonitorCanvas(theme) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const isDark = theme === 'dark';
  const bootLines = [
    { prefix: '$ ', text: 'akshat init --workspace', color: isDark ? '#f0f4fa' : '#0f172a' },
    { prefix: '[ok] ', text: 'loaded citecrawl rag index', color: isDark ? '#5fd1a5' : '#0a6a4f' },
    { prefix: '[ok] ', text: 'connected node + graphql api', color: isDark ? '#5fd1a5' : '#0a6a4f' },
    { prefix: '[ok] ', text: 'compiled react + three.js scene', color: isDark ? '#69aeff' : '#1252a8' },
    { prefix: '→ ', text: 'studio ready · 60fps', color: isDark ? '#4fd4e8' : '#0a6679' },
  ];
  const codeLines = [
    [
      ['const ', '#69aeff'], ['workspace', '#f0f4fa'], [' = ', '#8a9bb2'], ['createStudio', '#4fd4e8'], ['({', '#8a9bb2'],
    ],
    [
      ['  engineer: ', '#a4b3c6'], ['"Akshat Shettigar"', '#5fd1a5'], [',', '#8a9bb2'],
    ],
    [
      ['  frontend: ', '#a4b3c6'], ['["React", "Next.js", "TS"]', '#5fd1a5'], [',', '#8a9bb2'],
    ],
    [
      ['  backend:  ', '#a4b3c6'], ['["Node.js", "GraphQL"]', '#5fd1a5'], [',', '#8a9bb2'],
    ],
    [
      ['  ai:       ', '#a4b3c6'], ['"RAG · Embeddings · LLMs"', '#ebb47a'], [',', '#8a9bb2'],
    ],
    [
      ['  render:   ', '#a4b3c6'], ['"Three.js · WebGL2"', '#4fd4e8'],
    ],
    [
      ['});', '#8a9bb2'],
    ],
  ];

  function draw(t) {
    // 16s seamless cycle: 0-2 idle glow -> 2-4 terminal boot -> 4-6 code types -> 6-14.4 active workspace -> 14.4-16 crossfade back
    const bg = isDark ? '#0a0f17' : '#111824';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 420);

    // Subtle top chrome bar
    ctx.fillStyle = '#131b27';
    ctx.fillRect(0, 0, 1024, 44);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(1024, 44); ctx.stroke();

    // Window lights (restrained titanium/blue/cyan)
    [['#4b5c73', 28], ['#69aeff', 50], ['#4fd4e8', 72]].forEach(([c, x]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 22, 6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.font = '500 18px "Consolas", monospace';
    ctx.fillStyle = '#9db0c7';
    ctx.fillText('akshat-studio — workspace.ts', 108, 28);

    // Right status indicator inside monitor
    ctx.fillStyle = '#5fd1a5';
    ctx.beginPath(); ctx.arc(926, 22, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b9c8db';
    ctx.font = '500 16px "Consolas", monospace';
    ctx.fillText('LIVE', 940, 28);

    // Subtle architectural grid lines
    ctx.strokeStyle = 'rgba(105,174,255,0.045)';
    for (let x = 0; x < 1024; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, 420); ctx.stroke();
    }

    // Divide: Left pane (Code / Boot), Right pane (System Graph Preview)
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.moveTo(672, 44); ctx.lineTo(672, 420); ctx.stroke();

    // Determine pane phase (smooth loop blend 14.5-16.0 -> back to t=0)
    const fadeOut = 1 - smoothstep(14.5, 15.8, t);
    const bootMix = smoothstep(1.6, 2.2, t) * (1 - smoothstep(3.8, 4.3, t));
    const codeMix = smoothstep(3.9, 4.4, t) * fadeOut;
    const idleMix = Math.max(0, 1 - bootMix - codeMix);

    // Idle minimalist studio clock/brand (also exact state at t=0 & t=16!)
    if (idleMix > 0.01) {
      ctx.save();
      ctx.globalAlpha = idleMix;
      drawMonogram(ctx, 336, 204, 118, '#e8eff9', '#69aeff');
      ctx.font = '500 20px "Consolas", monospace';
      ctx.fillStyle = '#69aeff';
      ctx.textAlign = 'center';
      ctx.fillText('STANDBY // OBSIDIAN EDITION', 336, 304);
      ctx.textAlign = 'left';
      ctx.restore();
    }

    // Terminal startup sequence (2–4s)
    if (bootMix > 0.01) {
      ctx.save();
      ctx.globalAlpha = bootMix;
      ctx.font = '500 23px "Consolas", monospace';
      bootLines.forEach((line, i) => {
        const reveal = smoothstep(1.75 + i * 0.34, 2.0 + i * 0.34, t);
        if (reveal <= 0) return;
        const shown = line.text.slice(0, Math.ceil(line.text.length * reveal));
        const y = 112 + i * 52;
        ctx.fillStyle = line.color;
        ctx.fillText(line.prefix + shown, 38, y);
      });
      ctx.restore();
    }

    // Code typing sequence (4–6s -> hold -> fade back for seamless loop)
    if (codeMix > 0.01) {
      ctx.save();
      ctx.globalAlpha = codeMix;
      const typeProg = smoothstep(4.1, 6.2, t);
      const totalChars = codeLines.reduce((n, segs) => n + segs.reduce((m, [s]) => m + s.length, 0), 0);
      let budget = Math.ceil(totalChars * typeProg);
      ctx.font = '500 24px "Consolas", monospace';
      let caretX = 88, caretY = 108;

      codeLines.forEach((segs, row) => {
        const y = 108 + row * 40;
        ctx.fillStyle = '#4f6078';
        ctx.fillText(String(row + 1), 36, y);
        let x = 84;
        segs.forEach(([txt, col]) => {
          if (budget <= 0) return;
          const chunk = txt.slice(0, budget);
          budget -= chunk.length;
          ctx.fillStyle = col;
          ctx.fillText(chunk, x, y);
          x += ctx.measureText(chunk).width;
          caretX = x + 3;
          caretY = y;
        });
      });

      // Subtle blinking caret
      if (Math.sin(t * Math.PI * 2) > -0.25) {
        ctx.fillStyle = '#69aeff';
        ctx.fillRect(caretX, caretY - 21, 3, 27);
      }
      ctx.restore();
    }

    // Right pane: Live minimalist telemetry bars & curve (always C1 periodic!)
    const pulse = 0.5 + 0.5 * Math.sin((t / 16) * Math.PI * 4);
    ctx.font = '600 16px "Consolas", monospace';
    ctx.fillStyle = '#9db0c7';
    ctx.fillText('PIPELINE', 704, 86);

    const bars = [
      ['UI', '#69aeff', 0.86 + Math.sin(t * Math.PI * 2 / 8) * 0.06],
      ['API', '#4fd4e8', 0.72 + Math.cos(t * Math.PI * 2 / 8) * 0.07],
      ['RAG', '#5fd1a5', 0.64 + Math.sin((t + 2) * Math.PI * 2 / 8) * 0.08],
      ['3D', '#9eb0f8', 0.78 + Math.cos((t + 1) * Math.PI * 2 / 8) * 0.05],
    ];
    bars.forEach(([lbl, col, ratio], i) => {
      const y = 126 + i * 50;
      ctx.fillStyle = '#b4c4d8';
      ctx.font = '600 17px "Consolas", monospace';
      ctx.fillText(lbl, 704, y);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(758, y - 14, 226, 12);
      ctx.fillStyle = col;
      ctx.fillRect(758, y - 14, Math.round(226 * ratio), 12);
    });

    // Bottom clean wave trace inside right pane
    ctx.strokeStyle = '#4fd4e8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = 704 + (i / 40) * 280;
      const py = 358 + Math.sin(i * 0.36 - (t / 16) * Math.PI * 6) * (12 + pulse * 5);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

/** Secondary MacBook Pro screen canvas texture. */
function createLaptopScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c121c';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#141d2b';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#69aeff';
  ctx.fillRect(28, 62, 160, 8);
  ctx.fillStyle = '#253244';
  ctx.fillRect(28, 86, 200, 120);
  ctx.fillStyle = '#192435';
  ctx.fillRect(248, 86, 236, 120);
  // Mini chart inside laptop
  const heights = [36, 54, 42, 72, 60, 88, 76];
  heights.forEach((h, i) => {
    ctx.fillStyle = i > 4 ? '#4fd4e8' : '#69aeff';
    ctx.fillRect(272 + i * 28, 190 - h, 16, h);
  });
  ctx.fillStyle = '#5fd1a5';
  ctx.fillRect(28, 228, 120, 8);
  ctx.fillStyle = '#334257';
  ctx.fillRect(28, 248, 456, 8);
  ctx.fillRect(28, 268, 340, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Book spine canvas texture for realistic hardcover books. */
function createBookSpineTexture(title, bgHex, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 18, 96);
  ctx.fillRect(494, 0, 18, 96);
  ctx.font = '600 28px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#e8effa';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 44, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Tech node frosted chip label texture. */
function createChipTexture(label, sub, accentHex, isDark) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isDark ? 'rgba(18,26,38,0.96)' : 'rgba(232,238,247,0.98)';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 220, 220);
  ctx.fillStyle = accentHex;
  ctx.font = '700 58px "Consolas", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 112);
  ctx.fillStyle = isDark ? '#c8d6e8' : '#0e1726';
  ctx.font = '700 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText(sub, 128, 176);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function buildHeroWorkspace(renderer, theme = 'dark', options = {}) {
  const p = PALETTES[theme];
  const isDark = theme === 'dark';
  const offsetX = options.offsetX ?? 1.55; // shift right in hero banner so left third carries crisp typography

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(p.bg);
  scene.environment = createStudioEnvironment(renderer, theme);
  scene.fog = new THREE.Fog(p.bg, 18, 38);

  // Camera: refined architectural isometric perspective framing full plinth + desk + accessories cleanly
  const aspect = options.aspect ?? (900 / 420);
  const camera = new THREE.PerspectiveCamera(26, aspect, 0.1, 100);
  const baseCamPos = new THREE.Vector3(8.5, 6.1, 11.4);
  const baseTarget = new THREE.Vector3(-offsetX * 0.56, 0.42, -0.05);
  camera.position.copy(baseCamPos);
  camera.lookAt(baseTarget);

  // Studio Three-Point + Warm Practical Lighting
  const hemi = new THREE.HemisphereLight(isDark ? 0xaec8f0 : 0xffffff, isDark ? 0x0b1019 : 0xc9d3e0, p.fillIntensity);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(isDark ? 0xeef4ff : 0xffffff, p.keyIntensity);
  keyLight.position.set(-5.5, 11.5, 7.5);
  keyLight.castShadow = true;
  const shadowRes = options.shadowSize ?? 1024;
  keyLight.shadow.mapSize.set(shadowRes, shadowRes);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 28;
  keyLight.shadow.camera.left = -6.5;
  keyLight.shadow.camera.right = 7.5;
  keyLight.shadow.camera.top = 6.5;
  keyLight.shadow.camera.bottom = -5.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 4;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(isDark ? 0x6cb8ff : 0xa3c9ff, p.rimIntensity);
  rimLight.position.set(7.5, 5.2, -6.5);
  scene.add(rimLight);

  const backCyan = new THREE.DirectionalLight(isDark ? 0x4fd4e8 : 0xbdebf5, isDark ? 0.9 : 0.45);
  backCyan.position.set(-5, 3, -7);
  scene.add(backCyan);

  // Ground shadow catcher plane (blends seamlessly into background color)
  const floorGeo = new THREE.PlaneGeometry(42, 42);
  const floorMat = new THREE.ShadowMaterial({ opacity: p.shadowOpacity, color: isDark ? 0x020408 : 0x20314b });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.62;
  floor.receiveShadow = true;
  scene.add(floor);

  // Shared PBR Materials
  const brushedMap = createBrushedRoughness();
  const matWood = new THREE.MeshStandardMaterial({
    map: createWoodTexture(theme),
    roughness: 0.62,
    metalness: 0.08,
  });
  const matTitanium = new THREE.MeshStandardMaterial({
    color: p.titanium,
    metalness: 0.88,
    roughness: 0.25,
    roughnessMap: brushedMap,
  });
  const matAluminum = new THREE.MeshStandardMaterial({
    color: p.aluminum,
    metalness: 0.85,
    roughness: 0.28,
    roughnessMap: brushedMap,
  });
  const matObsidian = new THREE.MeshStandardMaterial({
    color: p.obsidian,
    metalness: 0.45,
    roughness: 0.42,
  });
  const matMatteDark = new THREE.MeshStandardMaterial({
    color: p.deskLeg,
    metalness: 0.35,
    roughness: 0.56,
  });
  const matFelt = new THREE.MeshStandardMaterial({
    map: createFeltTexture(theme),
    roughness: 0.94,
    metalness: 0.02,
  });
  const matCeramic = new THREE.MeshPhysicalMaterial({
    color: p.ceramic,
    roughness: 0.32,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
  });
  const matFrostedGlass = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0xa5c8f0 : 0xffffff,
    roughness: 0.16,
    metalness: 0.05,
    transparent: true,
    opacity: isDark ? 0.22 : 0.46,
    clearcoat: 1.0,
    reflectivity: 0.9,
  });

  // Main Root Group (for smooth settle & gentle breathing)
  const rig = new THREE.Group();
  rig.position.set(offsetX * 0.28, 0, 0);
  scene.add(rig);

  // Subtle floating studio plinth slab below desk
  const plinth = new THREE.Mesh(
    createRoundedBox(6.8, 0.22, 4.15, 0.26, 0.04, 5),
    new THREE.MeshStandardMaterial({
      color: isDark ? 0x10151f : 0xe9eef5,
      roughness: 0.58,
      metalness: 0.22,
    })
  );
  plinth.position.y = -1.48;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  rig.add(plinth);

  // Crisp subtle illuminated perimeter inlay on plinth
  const inlayGeo = createRoundedBox(6.82, 0.022, 4.17, 0.26, 0.005, 3);
  const inlayMat = new THREE.MeshStandardMaterial({
    color: p.accent,
    emissive: p.accent,
    emissiveIntensity: isDark ? 0.65 : 0.25,
    roughness: 0.3,
  });
  const inlay = new THREE.Mesh(inlayGeo, inlayMat);
  inlay.position.y = -1.41;
  rig.add(inlay);

  // ── DESK ────────────────────────────────────────────────────────────────
  const desk = new THREE.Group();
  desk.name = 'desk';
  rig.add(desk);

  const tabletop = new THREE.Mesh(createRoundedBox(5.6, 0.16, 2.72, 0.12, 0.024, 5), matWood);
  tabletop.position.y = 0.0;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  desk.add(tabletop);

  // Machined titanium edge trim along desk underside
  const deskTrim = new THREE.Mesh(createRoundedBox(5.54, 0.04, 2.66, 0.11, 0.01, 4), matTitanium);
  deskTrim.position.y = -0.095;
  desk.add(deskTrim);

  // Dual standing-desk legs + feet + rear crossbar
  [-2.35, 2.35].forEach((lx) => {
    const col = new THREE.Mesh(createRoundedBox(0.16, 1.24, 0.2, 0.03, 0.012, 3), matMatteDark);
    col.position.set(lx, -0.72, 0);
    col.castShadow = true; col.receiveShadow = true;
    desk.add(col);
    const foot = new THREE.Mesh(createRoundedBox(0.24, 0.08, 1.85, 0.04, 0.015, 3), matMatteDark);
    foot.position.set(lx, -1.34, 0.05);
    foot.castShadow = true; foot.receiveShadow = true;
    desk.add(foot);
  });
  const crossbar = new THREE.Mesh(createRoundedBox(4.62, 0.08, 0.1, 0.02, 0.008, 2), matTitanium);
  crossbar.position.set(0, -0.52, -0.25);
  desk.add(crossbar);

  // Acoustic felt desk mat
  const matMesh = new THREE.Mesh(createRoundedBox(3.15, 0.022, 1.38, 0.06, 0.006, 3), matFelt);
  matMesh.position.set(0.05, 0.09, 0.36);
  matMesh.receiveShadow = true;
  desk.add(matMesh);

  // ── 34" CURVED ULTRAWIDE MONITOR ─────────────────────────────────────────
  const monitorGroup = new THREE.Group();
  monitorGroup.name = 'monitor';
  rig.add(monitorGroup);

  // Articulated arm base & pillar
  const armClamp = new THREE.Mesh(createRoundedBox(0.32, 0.14, 0.32, 0.04, 0.012, 3), matObsidian);
  armClamp.position.set(0.05, 0.14, -1.08);
  armClamp.castShadow = true;
  monitorGroup.add(armClamp);

  const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 1.56, 20), matAluminum);
  armPost.position.set(0.05, 0.9, -1.08);
  armPost.castShadow = true;
  monitorGroup.add(armPost);

  const armJoint = new THREE.Mesh(createRoundedBox(0.18, 0.1, 0.42, 0.03, 0.01, 2), matTitanium);
  armJoint.position.set(0.05, 1.46, -0.86);
  monitorGroup.add(armJoint);

  // Curved Monitor Panel (gentle cylinder arc)
  const monScreen = createMonitorCanvas(theme);
  const monWidth = 3.08, monHeight = 1.24, curveRadius = 7.4;
  const thetaLen = monWidth / curveRadius;

  const monBackGeo = new THREE.CylinderGeometry(curveRadius + 0.055, curveRadius + 0.055, monHeight + 0.09, 40, 1, true, -thetaLen / 2, thetaLen);
  const monBody = new THREE.Mesh(monBackGeo, new THREE.MeshStandardMaterial({
    color: p.obsidian, metalness: 0.72, roughness: 0.28, side: THREE.DoubleSide,
  }));
  // Position curved monitor centered facing viewer (+Z)
  const monPivot = new THREE.Group();
  monPivot.position.set(0.05, 1.48, -0.64);
  monPivot.rotation.y = Math.PI; // flip cylinder front toward +Z
  monPivot.rotation.x = 0.045;
  monitorGroup.add(monPivot);

  const bodyFrame = new THREE.Mesh(createRoundedBox(monWidth + 0.12, monHeight + 0.12, 0.09, 0.06, 0.018, 4), matObsidian);
  bodyFrame.position.set(0.05, 1.48, -0.68);
  bodyFrame.rotation.x = -0.05;
  bodyFrame.castShadow = true;
  monitorGroup.add(bodyFrame);

  // Metallic outer chin bezel
  const chin = new THREE.Mesh(createRoundedBox(monWidth + 0.11, 0.055, 0.095, 0.02, 0.008, 3), matTitanium);
  chin.position.set(0.05, 0.85, -0.64);
  monitorGroup.add(chin);

  // Actual crisp display plane (matte anti-glare finish so code stays razor sharp!)
  const screenMat = new THREE.MeshStandardMaterial({
    map: monScreen.tex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: monScreen.tex,
    emissiveIntensity: isDark ? 0.96 : 0.85,
    roughness: 0.78,
    metalness: 0.02,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(monWidth - 0.02, monHeight - 0.04), screenMat);
  screenMesh.position.set(0.05, 1.485, -0.625);
  screenMesh.rotation.x = -0.05;
  monitorGroup.add(screenMesh);

  // Subtle ambient bias bounce light from monitor onto keyboard/mat (placed forward, no screen hotspot)
  const screenBounce = new THREE.PointLight(p.accent, isDark ? 0.72 : 0.25, 3.6, 2);
  screenBounce.position.set(0.05, 0.95, 0.42);
  monitorGroup.add(screenBounce);

  // ── 75% CNC MECHANICAL KEYBOARD ─────────────────────────────────────────
  const kbGroup = new THREE.Group();
  kbGroup.name = 'keyboard';
  kbGroup.position.set(-0.08, 0.135, 0.42);
  kbGroup.rotation.x = 0.095;
  rig.add(kbGroup);

  const kbCase = new THREE.Mesh(createRoundedBox(1.52, 0.068, 0.58, 0.045, 0.012, 3), matTitanium);
  kbCase.castShadow = true; kbCase.receiveShadow = true;
  kbGroup.add(kbCase);

  const kbWell = new THREE.Mesh(createRoundedBox(1.42, 0.032, 0.49, 0.025, 0.004, 2), matObsidian);
  kbWell.position.y = 0.025;
  kbGroup.add(kbWell);

  const keyMeshes = [];
  const keyRows = [14, 14, 13, 12, 8];
  const keyGeo = createRoundedBox(0.078, 0.038, 0.074, 0.014, 0.006, 2);
  keyRows.forEach((cols, r) => {
    const rowSpan = 1.32;
    const stepX = rowSpan / cols;
    const z = -0.18 + r * 0.09;
    for (let c = 0; c < cols; c++) {
      const isSpace = r === 4 && c === 3;
      const isAccent = (r === 0 && c === 0) || (r === 2 && c === cols - 1);
      const km = new THREE.MeshStandardMaterial({
        color: isAccent ? p.accent : (c % 2 === 0 ? p.keycap : p.keycapAlt),
        emissive: isAccent ? p.accent : p.cyan,
        emissiveIntensity: isAccent ? 0.35 : 0.04,
        roughness: 0.45,
        metalness: 0.1,
      });
      const key = new THREE.Mesh(keyGeo, km);
      if (isSpace) key.scale.set(4.1, 1, 1);
      else if (c === 0 || c === cols - 1) key.scale.set(1.18, 1, 1);
      key.position.set(-rowSpan / 2 + stepX * (c + 0.5), 0.052, z);
      key.castShadow = true;
      kbGroup.add(key);
      keyMeshes.push({ mesh: key, mat: km, row: r, col: c, isAccent });
    }
  });

  // ── SCULPTED WIRELESS MOUSE ─────────────────────────────────────────────
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(1.1, 0.125, 0.48);
  rig.add(mouseGroup);
  const mouseBody = new THREE.Mesh(
    createRoundedBox(0.24, 0.095, 0.4, 0.11, 0.032, 5),
    new THREE.MeshStandardMaterial({ color: p.obsidian, roughness: 0.36, metalness: 0.25 })
  );
  mouseBody.castShadow = true;
  mouseGroup.add(mouseBody);
  const scrollWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.025, 16),
    matTitanium
  );
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0, 0.046, -0.085);
  mouseGroup.add(scrollWheel);

  // ── MACBOOK PRO ON ALUMINUM RISER ───────────────────────────────────────
  const laptop = new THREE.Group();
  laptop.name = 'laptop';
  laptop.position.set(-1.92, 0.08, 0.08);
  laptop.rotation.y = 0.42;
  rig.add(laptop);

  // Angled riser stand
  const riserBase = new THREE.Mesh(createRoundedBox(0.95, 0.04, 0.72, 0.04, 0.008, 3), matAluminum);
  riserBase.position.y = 0.02;
  riserBase.castShadow = true; riserBase.receiveShadow = true;
  laptop.add(riserBase);
  const riserStem = new THREE.Mesh(createRoundedBox(0.16, 0.36, 0.08, 0.02, 0.008, 2), matAluminum);
  riserStem.position.set(0, 0.2, -0.14);
  riserStem.rotation.x = 0.25;
  laptop.add(riserStem);

  const lBase = new THREE.Mesh(createRoundedBox(1.22, 0.048, 0.86, 0.045, 0.01, 3), matObsidian);
  lBase.position.set(0, 0.34, 0.04);
  lBase.rotation.x = 0.14;
  lBase.castShadow = true; lBase.receiveShadow = true;
  laptop.add(lBase);
  const lKb = new THREE.Mesh(createRoundedBox(1.04, 0.015, 0.42, 0.02, 0.002, 2), new THREE.MeshStandardMaterial({ color: 0x070a0f, roughness: 0.65 }));
  lKb.position.set(0, 0.382, -0.09);
  lKb.rotation.x = 0.14;
  laptop.add(lKb);

  const lLidGroup = new THREE.Group();
  lLidGroup.position.set(0, 0.32, -0.37);
  lLidGroup.rotation.x = -0.34;
  laptop.add(lLidGroup);
  const lLid = new THREE.Mesh(createRoundedBox(1.22, 0.82, 0.036, 0.045, 0.009, 3), matObsidian);
  lLid.position.y = 0.42;
  lLid.castShadow = true;
  lLidGroup.add(lLid);
  const lScreenTex = createLaptopScreenTexture();
  const lScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.72),
    new THREE.MeshStandardMaterial({ map: lScreenTex, emissive: 0xffffff, emissiveMap: lScreenTex, emissiveIntensity: 0.72, roughness: 0.18 })
  );
  lScreen.position.set(0, 0.425, 0.022);
  lLidGroup.add(lScreen);

  // ── STUDIO OVER-EAR HEADPHONES ON STAND (clearly framed front-left!) ────
  const hpGroup = new THREE.Group();
  hpGroup.name = 'headphones';
  hpGroup.position.set(-2.35, 0.08, 0.78);
  hpGroup.rotation.y = 0.62;
  rig.add(hpGroup);

  const hpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.035, 32), matTitanium);
  hpBase.position.y = 0.018; hpBase.castShadow = true;
  hpGroup.add(hpBase);
  const hpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.96, 16), matAluminum);
  hpStem.position.y = 0.5; hpStem.castShadow = true;
  hpGroup.add(hpStem);
  const hpHook = new THREE.Mesh(createRoundedBox(0.09, 0.03, 0.24, 0.015, 0.005, 2), matTitanium);
  hpHook.position.set(0, 0.98, 0.02);
  hpGroup.add(hpHook);

  const bandArc = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 14, 32, Math.PI), matObsidian);
  bandArc.position.set(0, 0.74, 0.05);
  bandArc.castShadow = true;
  hpGroup.add(bandArc);
  [-0.25, 0.25].forEach((side) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 24), matTitanium);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(side, 0.62, 0.05);
    cup.castShadow = true;
    hpGroup.add(cup);
    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.032, 12, 24), matObsidian);
    cushion.rotation.y = Math.PI / 2;
    cushion.position.set(side * 0.85, 0.62, 0.05);
    hpGroup.add(cushion);
  });

  // ── HARDCOVER ENGINEERING BOOKS ─────────────────────────────────────────
  const books = new THREE.Group();
  books.position.set(1.96, 0.08, -0.58);
  books.rotation.y = -0.22;
  rig.add(books);
  const bookSpecs = [
    ['CLEAN ARCH', 0.96, 0.13, 0.68, '#1d293a', '#69aeff', 0.0],
    ['DESIGN SYS', 0.88, 0.11, 0.62, '#14262e', '#4fd4e8', 0.08],
    ['AI SYSTEMS', 0.82, 0.11, 0.58, '#232030', '#9eb0f8', -0.05],
  ];
  let bookY = 0;
  bookSpecs.forEach(([title, w, h, d, col, acc, rot], i) => {
    const spineTex = createBookSpineTexture(title, col, acc);
    const coverMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.62, metalness: 0.1 });
    const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.55 });
    const book = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [coverMat, coverMat, coverMat, coverMat, spineMat, coverMat]);
    book.position.set(i * 0.02, bookY + h / 2, i * 0.02);
    book.rotation.y = rot;
    book.castShadow = true; book.receiveShadow = true;
    books.add(book);
    // Subtle light page block inset
    const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.024, d - 0.02), new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.9 }));
    pages.position.set(i * 0.02 + 0.024, bookY + h / 2, i * 0.02 - 0.01);
    pages.rotation.y = rot;
    books.add(pages);
    bookY += h;
  });

  // ── COFFEE CUP + SAUCER + ANIMATED VOLUMETRIC STEAM ─────────────────────
  const mugGroup = new THREE.Group();
  mugGroup.name = 'coffee';
  mugGroup.position.set(1.92, 0.08, 0.56);
  rig.add(mugGroup);

  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.026, 32), matCeramic);
  saucer.position.y = 0.014; saucer.receiveShadow = true; saucer.castShadow = true;
  mugGroup.add(saucer);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.25, 32), matCeramic);
  mug.position.y = 0.15; mug.castShadow = true;
  mugGroup.add(mug);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 12, 24, Math.PI), matCeramic);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.135, 0.155, 0);
  mugGroup.add(handle);
  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.124, 28),
    new THREE.MeshStandardMaterial({ color: 0x261710, roughness: 0.14, metalness: 0.1 })
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.276;
  mugGroup.add(coffee);

  // Soft looping steam wisps (real rising translucent curls!)
  const steamGroup = new THREE.Group();
  steamGroup.position.y = 0.3;
  mugGroup.add(steamGroup);
  const steamParticles = [];
  const steamGeo = new THREE.SphereGeometry(0.048, 12, 10);
  for (let i = 0; i < 14; i++) {
    const sm = new THREE.MeshBasicMaterial({
      color: isDark ? 0xdde8f8 : 0x7b8ea8,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(steamGeo, sm);
    steamGroup.add(puff);
    steamParticles.push({ mesh: puff, mat: sm, phase: i / 14 });
  }

  // ── INDOOR ARCHITECTURAL PLANT ──────────────────────────────────────────
  const plantGroup = new THREE.Group();
  plantGroup.position.set(2.38, 0.08, -0.02);
  rig.add(plantGroup);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.34, 28), matCeramic);
  pot.position.y = 0.17; pot.castShadow = true; pot.receiveShadow = true;
  plantGroup.add(pot);
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 12, 28), matTitanium);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.335;
  plantGroup.add(potRim);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshStandardMaterial({ color: 0x1b1917, roughness: 0.98 }));
  soil.rotation.x = -Math.PI / 2; soil.position.y = 0.325;
  plantGroup.add(soil);

  // Sculpted organic curved foliage leaves
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.11, 0.1, 0.14, 0.28, 0, 0.42);
  leafShape.bezierCurveTo(-0.14, 0.28, -0.11, 0.1, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 12);
  const leafMatA = new THREE.MeshStandardMaterial({ color: p.leaf, roughness: 0.48, side: THREE.DoubleSide });
  const leafMatB = new THREE.MeshStandardMaterial({ color: p.leafLight, roughness: 0.44, side: THREE.DoubleSide });
  const plantLeaves = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    const stemH = 0.26 + (i % 3) * 0.14;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * 0.04, 0.32, Math.sin(a) * 0.04);
    pivot.rotation.y = -a;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, stemH, 8), leafMatA);
    stem.position.set(0.08, stemH / 2, 0);
    stem.rotation.z = -0.32;
    pivot.add(stem);
    const leaf = new THREE.Mesh(leafGeo, i % 2 ? leafMatA : leafMatB);
    leaf.position.set(0.14 + (i % 2) * 0.04, stemH * 0.92, 0);
    leaf.rotation.x = 0.95 + (i % 3) * 0.15;
    leaf.rotation.z = -0.3;
    leaf.scale.setScalar(0.68 + (i % 3) * 0.18);
    leaf.castShadow = true;
    pivot.add(leaf);
    plantGroup.add(pivot);
    plantLeaves.push({ pivot, baseRotZ: pivot.rotation.z, idx: i });
  }

  // ── CANTILEVERED WARM ARCHITECTURAL DESK LAMP (mechanically exact joints!) ─
  const lamp = new THREE.Group();
  lamp.position.set(2.26, 0.08, -0.96);
  lamp.rotation.y = -0.68;
  rig.add(lamp);
  const addStrut = (a, b, r, mat) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat);
    cyl.position.copy(a).add(b).multiplyScalar(0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    cyl.castShadow = true;
    lamp.add(cyl);
  };
  const jBase = new THREE.Vector3(0, 0.05, 0);
  const jElbow = new THREE.Vector3(0, 1.05, -0.22);
  const jHead = new THREE.Vector3(-0.34, 1.48, 0.34);

  const lBaseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.055, 32), matObsidian);
  lBaseDisc.position.y = 0.028; lBaseDisc.castShadow = true;
  lamp.add(lBaseDisc);
  addStrut(jBase, jElbow, 0.022, matTitanium);
  addStrut(jElbow, jHead, 0.019, matTitanium);
  [jBase, jElbow, jHead].forEach((pt) => {
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), matObsidian);
    joint.position.copy(pt);
    lamp.add(joint);
  });
  const lHood = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.19, 28, 1, false), matObsidian);
  lHood.position.set(jHead.x, jHead.y - 0.09, jHead.z + 0.04);
  lHood.rotation.z = 0.14; lHood.rotation.x = 0.1; lHood.castShadow = true;
  lamp.add(lHood);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), new THREE.MeshBasicMaterial({ color: 0xffdeb8 }));
  bulb.rotation.x = Math.PI / 2; bulb.position.set(jHead.x, jHead.y - 0.185, jHead.z + 0.04);
  lamp.add(bulb);
  const warmLight = new THREE.PointLight(p.warm, p.lampIntensity, 5.2, 2);
  warmLight.position.set(jHead.x, jHead.y - 0.26, jHead.z + 0.04);
  lamp.add(warmLight);

  // ── FRAMED GLASS PORTRAIT MONOLITH (Real portrait of Akshat!) ───────────
  const portraitTex = await loadTexture(isDark ? '/assets/portrait-dark.png' : '/assets/portrait-light.png');
  const frameGroup = new THREE.Group();
  frameGroup.name = 'portrait';
  frameGroup.position.set(-1.38, 0.08, -0.84);
  frameGroup.rotation.y = 0.28;
  rig.add(frameGroup);

  const pFrame = new THREE.Mesh(createRoundedBox(0.56, 0.68, 0.048, 0.04, 0.01, 3), matTitanium);
  pFrame.position.y = 0.36; pFrame.rotation.x = -0.14; pFrame.castShadow = true;
  frameGroup.add(pFrame);
  const pFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.47, 0.57),
    new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.22, metalness: 0.04 })
  );
  pFace.position.set(0, 0.365, 0.028); pFace.rotation.x = -0.14;
  frameGroup.add(pFace);

  // ── FLOATING PRECISION TECHNOLOGY NODES (6–9s focus, subtle always!) ────
  const techNodes = [];
  const nodeSpecs = [
    { label: '</>', sub: 'React', pos: new THREE.Vector3(-1.95, 2.38, -0.55), color: p.accentHex, hex: p.accent },
    { label: '{ }', sub: 'Node.js', pos: new THREE.Vector3(1.92, 2.48, -0.68), color: p.cyanHex, hex: p.cyan },
    { label: 'AI', sub: 'RAG', pos: new THREE.Vector3(0.28, 2.74, -0.92), color: p.emeraldHex, hex: p.emerald },
  ];
  const nodeGroup = new THREE.Group();
  rig.add(nodeGroup);
  nodeSpecs.forEach((spec, idx) => {
    const holder = new THREE.Group();
    holder.position.copy(spec.pos);
    const chipGeo = createRoundedBox(0.54, 0.54, 0.07, 0.09, 0.014, 3);
    chipGeo.rotateX(Math.PI / 2);
    const chip = new THREE.Mesh(chipGeo, matFrostedGlass);
    chip.castShadow = true;
    holder.add(chip);
    const tex = createChipTexture(spec.label, spec.sub, spec.color, isDark);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.46),
      new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: isDark ? 0.42 : 0.25, roughness: 0.22 })
    );
    face.position.z = 0.04;
    holder.add(face);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.011, 10, 48),
      new THREE.MeshStandardMaterial({ color: spec.hex, emissive: spec.hex, emissiveIntensity: isDark ? 0.55 : 0.2, roughness: 0.3 })
    );
    ring.rotation.x = 0.45 + idx * 0.3;
    holder.add(ring);
    nodeGroup.add(holder);
    techNodes.push({ holder, ring, basePos: spec.pos.clone(), idx });
  });

  // ── INTERACTIVE HIT TARGETS EXPORTED FOR PORTFOLIO ──────────────────────
  const interactables = { monitor: monitorGroup, keyboard: kbGroup, laptop, headphones: hpGroup, coffee: mugGroup, portrait: frameGroup };

  // ── EXACT 16-SECOND SEAMLESS CHOREOGRAPHY ───────────────────────────────
  function update(timeSec, extraOrbit = { x: 0, y: 0, zoom: 0 }) {
    const T = 16.0;
    const t = ((timeSec % T) + T) % T;
    const phase = (t / T) * Math.PI * 2;

    // 0–2s: Workspace gentle settle (C1 bell: identical at t=0 and t=16!)
    const settleY = -0.14 * bellWindow(0.0, 2.2, t);
    rig.position.y = settleY + Math.sin(phase) * 0.032;

    // 2–6s: Monitor terminal boot & live typing
    monScreen.draw(t);

    // Subtle mechanical keyboard backlight wave synchronized with typing (4–6.5s)
    const typingEnergy = bellWindow(3.8, 7.0, t);
    keyMeshes.forEach(({ mat, row, col, isAccent }) => {
      if (isAccent) {
        mat.emissiveIntensity = (isDark ? 0.35 : 0.16) + 0.35 * typingEnergy;
      } else {
        const wave = 0.5 + 0.5 * Math.sin(col * 0.7 + row * 0.45 - t * 6.0);
        mat.emissiveIntensity = isDark ? (0.03 + wave * 0.28 * typingEnergy) : (wave * 0.12 * typingEnergy);
      }
    });

    // Coffee volumetric steam continuous periodic loop (every particle wraps smoothly 0 -> 1!)
    steamParticles.forEach(({ mesh, mat, phase: pOff }) => {
      const life = ((pOff + (t / 8.0)) % 1.0);
      const y = life * 0.62;
      const sway = Math.sin(life * Math.PI * 2.5 + pOff * 12) * 0.065 * life;
      mesh.position.set(sway, y, Math.cos(life * Math.PI * 2 + pOff * 8) * 0.03 * life);
      mesh.scale.setScalar(0.55 + life * 1.15);
      mat.opacity = Math.sin(life * Math.PI) * (isDark ? 0.24 : 0.22);
    });

    // Gentle indoor plant breath
    plantLeaves.forEach(({ pivot, baseRotZ, idx }) => {
      pivot.rotation.z = baseRotZ + Math.sin(phase + idx * 0.7) * 0.025;
    });

    // 6–9s: Floating technology nodes graceful orbit lift
    const nodeBoost = bellWindow(5.8, 9.8, t);
    techNodes.forEach(({ holder, ring, basePos, idx }) => {
      const angle = phase + idx * (Math.PI * 2 / 3);
      holder.position.set(
        basePos.x + Math.cos(angle) * (0.09 + 0.12 * nodeBoost),
        basePos.y + Math.sin(phase * 2 + idx * 1.9) * 0.08 + 0.14 * nodeBoost,
        basePos.z + Math.sin(angle) * (0.06 + 0.08 * nodeBoost),
      );
      holder.rotation.y = Math.sin(phase + idx) * 0.22;
      ring.rotation.z = phase * (idx % 2 === 0 ? 1 : -1);
    });

    // 9–12s -> 12–16s: Silky-smooth cinematic micro-orbit returning cleanly to exact t=0
    const orbit = bellWindow(8.8, 15.8, t);
    const orbitAngle = Math.sin(orbit * Math.PI) * 0.22;
    const camYaw = orbitAngle + extraOrbit.x * 0.42;
    const camPitch = Math.sin(phase) * 0.04 + 0.12 * orbit + extraOrbit.y * 0.22;
    const radius = baseCamPos.length() - 0.55 * orbit - extraOrbit.zoom;
    const baseAz = Math.atan2(baseCamPos.x, baseCamPos.z);
    const baseEl = Math.asin(baseCamPos.y / baseCamPos.length());

    camera.position.set(
      Math.sin(baseAz + camYaw) * Math.cos(baseEl + camPitch) * radius,
      Math.sin(baseEl + camPitch) * radius,
      Math.cos(baseAz + camYaw) * Math.cos(baseEl + camPitch) * radius,
    );
    camera.lookAt(baseTarget);
  }

  function dispose() {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  update(0);
  return { scene, camera, update, interactables, dispose, baseCamPos, baseTarget };
}
