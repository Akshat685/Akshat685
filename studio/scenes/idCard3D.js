import * as THREE from 'three';
import {
  PALETTES,
  createBrushedRoughness,
  createRoundedBox,
  createStudioEnvironment,
  drawMonogram,
  loadTexture,
} from './shared.js';

/** Build a genuine extruded physical Developer ID Card with titanium edges & holographic foil. */
export async function buildIdCardScene(renderer, theme = 'dark', options = {}) {
  const p = PALETTES[theme];
  const isDark = theme === 'dark';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(p.bg);
  scene.environment = createStudioEnvironment(renderer, theme);

  const aspect = options.aspect ?? (460 / 480);
  const camera = new THREE.PerspectiveCamera(27, aspect, 0.1, 50);
  camera.position.set(0, 0.32, 10.6);
  camera.lookAt(0, 0.25, 0);

  // Studio Three-Point Rig (balanced for crisp porcelain contrast in light mode!)
  scene.add(new THREE.HemisphereLight(isDark ? 0xc2d7ff : 0xf4f7fb, isDark ? 0x0b1018 : 0xb8c4d4, isDark ? 0.95 : 0.78));
  const key = new THREE.DirectionalLight(0xffffff, isDark ? 2.1 : 1.05);
  key.position.set(-4, 6, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  scene.add(key);

  const rim = new THREE.DirectionalLight(p.accent, isDark ? 2.6 : 0.85);
  rim.position.set(5, 2, -4);
  scene.add(rim);

  // Gentle sweeping studio softbox reflection (no harsh laser hotspot over text!)
  const sweepLight = new THREE.PointLight(isDark ? 0xd9ecff : 0xffffff, isDark ? 4.2 : 1.0, 16, 1.5);
  sweepLight.position.set(-3, 2, 6.4);
  scene.add(sweepLight);

  // Soft shadow receiver plane beneath card
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: isDark ? 0.52 : 0.18, color: isDark ? 0x000206 : 0x1e2c44 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Load high-resolution portrait
  const portraitTex = await loadTexture(isDark ? '/assets/portrait-dark.png' : '/assets/portrait-light.png');
  const portraitImg = portraitTex.image;

  // High-res card front texture (768 x 1152)
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 768;
  frontCanvas.height = 1152;
  const fctx = frontCanvas.getContext('2d');

  // Subtle matte metallic surface gradient
  const grad = fctx.createLinearGradient(0, 0, 768, 1152);
  if (isDark) {
    grad.addColorStop(0, '#18202d');
    grad.addColorStop(0.5, '#10151e');
    grad.addColorStop(1, '#141c28');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#f2f5fa');
    grad.addColorStop(1, '#e6ecf4');
  }
  fctx.fillStyle = grad;
  fctx.fillRect(0, 0, 768, 1152);

  // Architectural hairline grid whisper in upper corner
  fctx.strokeStyle = isDark ? 'rgba(105,174,255,0.065)' : 'rgba(18,82,168,0.065)';
  fctx.lineWidth = 1.5;
  for (let i = 0; i < 16; i++) {
    fctx.beginPath(); fctx.moveTo(i * 48, 0); fctx.lineTo(i * 48, 1152); fctx.stroke();
    fctx.beginPath(); fctx.moveTo(0, i * 72); fctx.lineTo(768, i * 72); fctx.stroke();
  }

  // Top precision header bar
  fctx.fillStyle = isDark ? '#69aeff' : '#0b3e87';
  fctx.font = '700 22px "Consolas", monospace';
  fctx.fillText('IDENTITY // 685', 60, 128);
  drawMonogram(fctx, 668, 118, 76, isDark ? '#eef3fa' : '#0e1726', isDark ? '#4fd4e8' : '#0a6679');

  // Subtle horizontal divider rule
  fctx.strokeStyle = isDark ? 'rgba(200,210,223,0.18)' : 'rgba(14,23,38,0.14)';
  fctx.lineWidth = 2;
  fctx.beginPath(); fctx.moveTo(60, 174); fctx.lineTo(708, 174); fctx.stroke();

  // Crisp rounded portrait frame
  const px = 164, py = 226, pw = 440, ph = 440, pr = 42;
  fctx.save();
  fctx.beginPath();
  fctx.moveTo(px + pr, py);
  fctx.lineTo(px + pw - pr, py); fctx.quadraticCurveTo(px + pw, py, px + pw, py + pr);
  fctx.lineTo(px + pw, py + ph - pr); fctx.quadraticCurveTo(px + pw, py + ph, px + pw - pr, py + ph);
  fctx.lineTo(px + pr, py + ph); fctx.quadraticCurveTo(px, py + ph, px, py + ph - pr);
  fctx.lineTo(px, py + pr); fctx.quadraticCurveTo(px, py, px + pr, py);
  fctx.closePath();
  fctx.clip();
  fctx.drawImage(portraitImg, px, py, pw, ph);
  fctx.restore();

  // Titanium bezel ring around portrait
  fctx.strokeStyle = isDark ? 'rgba(200,210,223,0.42)' : 'rgba(14,23,38,0.18)';
  fctx.lineWidth = 5;
  fctx.beginPath();
  fctx.roundRect(px, py, pw, ph, pr);
  fctx.stroke();

  // Name & Role typography (high contrast, centered)
  fctx.textAlign = 'center';
  fctx.fillStyle = isDark ? '#f0f4fa' : '#080e1a';
  fctx.font = '700 58px "Segoe UI", Arial, sans-serif';
  fctx.fillText('Akshat Shettigar', 384, 756);

  fctx.fillStyle = isDark ? '#69aeff' : '#0b3e87';
  fctx.font = '700 30px "Consolas", monospace';
  fctx.fillText('Full Stack Developer', 384, 812);

  fctx.fillStyle = isDark ? '#a4b3c6' : '#1e293b';
  fctx.font = '600 26px "Consolas", monospace';
  fctx.fillText('@Akshat685  ·  AI Engineer', 384, 862);

  // Subtle divider + verified specialization bar
  fctx.strokeStyle = isDark ? 'rgba(200,210,223,0.18)' : 'rgba(14,23,38,0.18)';
  fctx.lineWidth = 2;
  fctx.beginPath(); fctx.moveTo(92, 922); fctx.lineTo(676, 922); fctx.stroke();

  fctx.fillStyle = isDark ? '#c8d2df' : '#0e1726';
  fctx.font = '700 22px "Consolas", monospace';
  fctx.fillText('REACT · NEXT.JS · NODE.JS · RAG', 384, 976);

  // Bottom machine-etched edge code
  fctx.fillStyle = isDark ? '#788ca4' : '#334155';
  fctx.font = '600 18px "Consolas", monospace';
  fctx.fillText(isDark ? 'OBSIDIAN EDITION  //  OPEN TO COLLABORATION' : 'ALABASTER EDITION  //  OPEN TO COLLABORATION', 384, 1084);

  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = 8;

  // Card Group
  const cardGroup = new THREE.Group();
  scene.add(cardGroup);

  const brushedMap = createBrushedRoughness();
  const titaniumEdge = new THREE.MeshStandardMaterial({
    color: isDark ? 0xaab7c8 : 0x7b889c,
    metalness: 0.92,
    roughness: 0.22,
    roughnessMap: brushedMap,
  });

  // Main extruded thick physical card slab (beveled titanium perimeter!)
  const cardW = 2.48, cardH = 3.72, cardD = 0.088;
  const slabGeo = createRoundedBox(cardW, cardD, cardH, 0.16, 0.024, 5);
  slabGeo.rotateX(Math.PI / 2);
  const slab = new THREE.Mesh(slabGeo, titaniumEdge);
  slab.castShadow = true; slab.receiveShadow = true;
  cardGroup.add(slab);

  // Inner matte face plate (front)
  const faceGeo = createRoundedBox(cardW - 0.1, 0.022, cardH - 0.1, 0.12, 0.004, 4);
  faceGeo.rotateX(Math.PI / 2);
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: frontTex,
    roughness: isDark ? 0.44 : 0.68,
    metalness: isDark ? 0.18 : 0.06,
    clearcoat: isDark ? 0.45 : 0.18,
    clearcoatRoughness: 0.42,
    reflectivity: isDark ? 0.65 : 0.35,
  });
  const frontPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(cardW - 0.12, cardH - 0.12),
    faceMat
  );
  frontPlane.position.z = cardD / 2 + 0.003;
  cardGroup.add(frontPlane);

  // Genuine iridescent holographic foil security band with subtle spectral sheen
  const foilCanvas = document.createElement('canvas');
  foilCanvas.width = 512; foilCanvas.height = 48;
  const hx = foilCanvas.getContext('2d');
  const hg = hx.createLinearGradient(0, 0, 512, 0);
  hg.addColorStop(0.0, '#69aeff');
  hg.addColorStop(0.28, '#4fd4e8');
  hg.addColorStop(0.52, '#c8d6eb');
  hg.addColorStop(0.75, '#7c9cf7');
  hg.addColorStop(1.0, '#5fd1a5');
  hx.fillStyle = hg;
  hx.fillRect(0, 0, 512, 48);
  hx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 512; i += 16) hx.fillRect(i, 0, 3, 48);
  const foilTex = new THREE.CanvasTexture(foilCanvas);
  foilTex.colorSpace = THREE.SRGBColorSpace;
  foilTex.wrapS = THREE.RepeatWrapping;

  const foilMat = new THREE.MeshPhysicalMaterial({
    map: foilTex,
    metalness: 0.92,
    roughness: 0.16,
    iridescence: 1.0,
    iridescenceIOR: 1.65,
    iridescenceThicknessRange: [180, 540],
    emissive: new THREE.Color(0x4fd4e8),
    emissiveMap: foilTex,
    emissiveIntensity: isDark ? 0.28 : 0.12,
  });
  const foilStrip = new THREE.Mesh(new THREE.PlaneGeometry(cardW - 0.26, 0.105), foilMat);
  foilStrip.position.set(0, -1.44, cardD / 2 + 0.008);
  cardGroup.add(foilStrip);

  // Brushed lanyard slot detail & anodized clasp stub at top edge
  const slot = new THREE.Mesh(
    createRoundedBox(0.56, 0.04, 0.12, 0.05, 0.008, 3),
    new THREE.MeshStandardMaterial({ color: p.bg, roughness: 0.9 })
  );
  slot.rotation.x = Math.PI / 2;
  slot.position.set(0, 1.68, cardD / 2 - 0.015);
  cardGroup.add(slot);

  const clip = new THREE.Mesh(createRoundedBox(0.28, 0.36, 0.14, 0.05, 0.015, 3), titaniumEdge);
  clip.position.set(0, 1.98, 0);
  clip.castShadow = true;
  cardGroup.add(clip);

  const strap = new THREE.Mesh(
    createRoundedBox(0.32, 0.65, 0.042, 0.03, 0.008, 2),
    new THREE.MeshStandardMaterial({ color: isDark ? 0x161c26 : 0x263345, roughness: 0.88 })
  );
  strap.position.set(0, 2.42, 0);
  cardGroup.add(strap);

  function update(timeSec, tilt = { x: 0, y: 0 }) {
    const T = 8.0;
    const t = ((timeSec % T) + T) % T;
    const phase = (t / T) * Math.PI * 2;

    // Gentle tactile floating + realistic perspective tilt
    cardGroup.position.y = Math.sin(phase) * 0.09;
    cardGroup.rotation.y = Math.sin(phase) * 0.24 + tilt.x * 0.32;
    cardGroup.rotation.x = Math.cos(phase * 2) * 0.065 + tilt.y * 0.22;
    cardGroup.rotation.z = Math.sin(phase) * 0.025;

    // Smooth specular light reflection sweep & holographic foil shift
    sweepLight.position.x = Math.sin(phase) * 4.5;
    sweepLight.position.y = Math.cos(phase) * 1.6 + 0.8;
    foilTex.offset.x = (t / T) * 1.0;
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
  return { scene, camera, update, dispose };
}
