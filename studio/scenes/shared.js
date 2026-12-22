import * as THREE from 'three';

export const PALETTES = {
  dark: {
    bg: 0x0d1117,
    bgHex: '#0d1117',
    floor: 0x090c12,
    surface: 0x111722,
    deskTop: 0x181d25,
    deskEdge: 0x3b4656,
    deskLeg: 0x1d2430,
    deskMat: 0x12161e,
    aluminum: 0x8f9dad,
    titanium: 0xc2ccd9,
    obsidian: 0x0b0e14,
    keycap: 0x1b222e,
    keycapAlt: 0x263142,
    accent: 0x69aeff,
    accentHex: '#69aeff',
    cyan: 0x4fd4e8,
    cyanHex: '#4fd4e8',
    emerald: 0x5fd1a5,
    emeraldHex: '#5fd1a5',
    warm: 0xf4c493,
    warmHex: '#f4c493',
    ceramic: 0x2a313d,
    leaf: 0x356958,
    leafLight: 0x4a8772,
    textHex: '#f0f4fa',
    mutedHex: '#a4b3c6',
    borderHex: '#263140',
    shadowOpacity: 0.55,
    keyIntensity: 2.35,
    fillIntensity: 0.85,
    rimIntensity: 2.1,
    lampIntensity: 2.8,
  },
  light: {
    bg: 0xffffff,
    bgHex: '#ffffff',
    floor: 0xf3f6fa,
    surface: 0xf6f8fb,
    deskTop: 0xdbe0e8,
    deskEdge: 0x9aa6b8,
    deskLeg: 0xb7c1cf,
    deskMat: 0xc7cfdb,
    aluminum: 0xbec7d4,
    titanium: 0x7b889c,
    obsidian: 0x222c3b,
    keycap: 0xf2f5f9,
    keycapAlt: 0xdde3ec,
    accent: 0x1b65c4,
    accentHex: '#1252a8',
    cyan: 0x128199,
    cyanHex: '#0a6679',
    emerald: 0x0d7c5c,
    emeraldHex: '#0a6a4f',
    warm: 0xf2c89c,
    warmHex: '#8f4b16',
    ceramic: 0xebeef2,
    leaf: 0x2f745c,
    leafLight: 0x4b9478,
    textHex: '#0e1726',
    mutedHex: '#42546a',
    borderHex: '#cfd8e5',
    shadowOpacity: 0.16,
    keyIntensity: 2.55,
    fillIntensity: 1.45,
    rimIntensity: 1.2,
    lampIntensity: 1.5,
  },
};

export function createStudioRenderer(canvas, width, height) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

/** Procedural softbox studio environment map — zero external HDRI needed. */
export function createStudioEnvironment(renderer, theme = 'dark') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  const isDark = theme === 'dark';
  envScene.background = new THREE.Color(isDark ? 0x0b1018 : 0xe9eef5);

  const panel = (color, intensity, w, h, pos, lookAt = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Overhead primary softbox
  panel(isDark ? 0xeef4ff : 0xffffff, isDark ? 2.6 : 2.1, 16, 10, [-2, 11, 4]);
  // Cool electric-blue right rim strip
  panel(isDark ? 0x7cbaff : 0xcce0ff, isDark ? 3.2 : 1.5, 4, 10, [11, 4, -5]);
  // Subtle cyan back kicker
  panel(isDark ? 0x5be2f5 : 0xd0f0f5, isDark ? 2.0 : 1.1, 8, 3, [-6, 5, -9]);
  // Gentle warm left fill card
  panel(isDark ? 0xffd2a8 : 0xfff0df, isDark ? 1.5 : 1.2, 6, 6, [-10, 3, 5]);
  // Soft bounce floor
  panel(isDark ? 0x161f2d : 0xd7dfea, 1.0, 24, 24, [0, -6, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/** Extruded rounded box centered at (0,0,0) with clean bevels. */
export function createRoundedBox(w, h, d, r = 0.05, bevel = 0.015, segments = 4) {
  const hw = w / 2 - bevel;
  const hd = d / 2 - bevel;
  const cr = Math.min(r, hw * 0.9, hd * 0.9);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hd);
  shape.lineTo(hw - cr, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  shape.lineTo(hw, hd - cr);
  shape.quadraticCurveTo(hw, hd, hw - cr, hd);
  shape.lineTo(-hw + cr, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  shape.lineTo(-hw, -hd + cr);
  shape.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);

  const extrudeDepth = Math.max(0.002, h - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/** Flat rounded panel facing +Z (useful for screens, cards, glass slabs). */
export function createRoundedRectShape(w, h, r = 0.08) {
  const hw = w / 2, hh = h / 2;
  const cr = Math.min(r, hw, hh);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

/** Procedural desk grain texture (matte charcoal-walnut or pale architectural ash). */
export function createWoodTexture(theme = 'dark') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = theme === 'dark' ? '#1a2029' : '#e2e6ec';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 260; i++) {
    const y = (i / 260) * c.height;
    const alpha = 0.03 + (Math.sin(i * 1.37) * 0.5 + 0.5) * 0.05;
    ctx.strokeStyle = theme === 'dark' ? `rgba(255,255,255,${alpha})` : `rgba(30,45,65,${alpha * 0.8})`;
    ctx.lineWidth = 1 + (i % 3) * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= c.width; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.012 + i * 0.21) * 2.2);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/** Procedural brushed titanium roughness map. */
export function createBrushedRoughness() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4c4c4c';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 64 + Math.floor((Math.sin(y * 7.3) * 0.5 + 0.5) * 42 + Math.cos(y * 19.7) * 12);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Subtle acoustic felt mat texture with stitched perimeter. */
export function createFeltTexture(theme = 'dark') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = theme === 'dark' ? '#12161f' : '#cbd3df';
  ctx.fillRect(0, 0, 512, 256);
  // Subtle micro-weave noise (deterministic pseudo-random)
  let s = 685;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < 9000; i++) {
    const x = rand() * 512, y = rand() * 256;
    ctx.fillStyle = theme === 'dark'
      ? `rgba(255,255,255,${rand() * 0.04})`
      : `rgba(14,23,38,${rand() * 0.045})`;
    ctx.fillRect(x, y, 2, 1);
  }
  // Precision stitched inner border
  ctx.strokeStyle = theme === 'dark' ? 'rgba(105,174,255,0.22)' : 'rgba(18,82,168,0.22)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(10, 10, 492, 236);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function clamp01(x) { return Math.max(0, Math.min(1, x)); }
export function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function smootherstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
/** Smooth bump 0 -> 1 -> 0 over [a, b] with C1 ends. */
export function bellWindow(a, b, x) {
  if (x <= a || x >= b) return 0;
  const t = (x - a) / (b - a);
  return 0.5 - 0.5 * Math.cos(Math.PI * 2 * t);
}
export function loadTexture(url) {
  return new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader();
    loader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      resolve(tex);
    }, undefined, reject);
  });
}

/** Draw a geometric AS monogram onto a 2D canvas context. */
export function drawMonogram(ctx, cx, cy, size, color, accentColor) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 100;
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Crisp architectural hex-bracket frame
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-40, -24); ctx.lineTo(-40, -40); ctx.lineTo(-22, -40);
  ctx.moveTo(22, 40); ctx.lineTo(40, 40); ctx.lineTo(40, 24);
  ctx.stroke();

  // Letter A (precision diagonal glyph)
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-30, 24);
  ctx.lineTo(-10, -24);
  ctx.lineTo(8, 24);
  ctx.stroke();

  // Electric accent crossbar merging into S
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.lineTo(14, 6);
  ctx.stroke();

  // Geometric S
  ctx.strokeStyle = color;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(31, -17);
  ctx.bezierCurveTo(16, -29, 4, -14, 15, -3);
  ctx.lineTo(25, 6);
  ctx.bezierCurveTo(36, 17, 23, 30, 8, 19);
  ctx.stroke();
  ctx.restore();
}
