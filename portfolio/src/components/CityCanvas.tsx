import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createRoundedBox, createStudioEnvironment, createStudioRenderer } from '@studio/scenes/shared.js';

interface Props {
  days: number[];
  endDate?: string;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
}

interface TooltipState {
  label: string;
  x: number;
  y: number;
}

function formatIsoDay(endIso: string | undefined, daysBack: number): string {
  const base = endIso ? new Date(`${endIso}T12:00:00Z`) : new Date();
  base.setUTCDate(base.getUTCDate() - daysBack);
  return base.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Real-data 3D WebGL isometric contribution city with raycast hover date tooltips. */
export function CityCanvas({ days, endDate, theme, reducedMotion }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [inView, setInView] = useState(false);

  // Lazy-mount WebGL context only when user scrolls near the Analytics section!
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { rootMargin: '250px' }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !days.length || !inView) return;
    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);

    const w = wrap.clientWidth || 640;
    const h = wrap.clientHeight || 340;
    const renderer = createStudioRenderer(canvas, w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const isDark = theme === 'dark';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? 0x11161f : 0xf5f7fa);
    scene.environment = createStudioEnvironment(renderer, theme);
    const camera = new THREE.PerspectiveCamera(26, w / h, 0.1, 100);
    camera.position.set(14, 11, 16);
    camera.lookAt(0, 0.2, 0);

    scene.add(new THREE.HemisphereLight(isDark ? 0xbdd5fa : 0xffffff, isDark ? 0x0b1018 : 0xcad3e0, isDark ? 1.0 : 1.55));
    const key = new THREE.DirectionalLight(0xffffff, isDark ? 2.1 : 2.2);
    key.position.set(-8, 16, 10);
    key.castShadow = true;
    scene.add(key);
    const rim = new THREE.DirectionalLight(isDark ? 0x69aeff : 0x9fc4f5, isDark ? 1.5 : 0.7);
    rim.position.set(10, 6, -10);
    scene.add(rim);

    const city = new THREE.Group();
    scene.add(city);

    const base = new THREE.Mesh(
      createRoundedBox(15.2, 0.24, 3.2, 0.2, 0.04, 3),
      new THREE.MeshStandardMaterial({ color: isDark ? 0x171f2c : 0xe4ebf4, roughness: 0.55, metalness: 0.2 })
    );
    base.position.y = -0.14;
    base.receiveShadow = true;
    city.add(base);

    const slice = days.slice(-364);
    const padOffset = Math.max(0, 364 - slice.length);
    const peak = Math.max(...slice, 1);
    const palette = isDark
      ? [0x1c2432, 0x22466e, 0x2d6ea8, 0x4a9be0, 0x63d2e8]
      : [0xdce5f0, 0x9ec0ea, 0x5c95db, 0x1c62b8, 0x0a6679];
    const mats = palette.map((c, i) => new THREE.MeshStandardMaterial({
      color: c,
      emissive: c,
      emissiveIntensity: i >= 3 ? (isDark ? 0.35 : 0.1) : 0,
      roughness: 0.32,
      metalness: 0.35,
    }));
    const hoverMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x9ed0ff : 0x1252a8,
      emissive: isDark ? 0x69aeff : 0x1252a8,
      emissiveIntensity: isDark ? 0.75 : 0.28,
      roughness: 0.2,
      metalness: 0.4,
    });

    const towers: THREE.Mesh[] = [];
    const unitGeo = new THREE.BoxGeometry(0.22, 1, 0.28);
    for (let col = 0; col < 52; col++) {
      for (let row = 0; row < 7; row++) {
        const idx = col * 7 + row;
        const val = idx < padOffset ? 0 : (slice[idx - padOffset] ?? 0);
        const frac = val / peak;
        const lvl = val === 0 ? 0 : frac < 0.2 ? 1 : frac < 0.45 ? 2 : frac < 0.75 ? 3 : 4;
        const th = val === 0 ? 0.08 : 0.22 + Math.pow(frac, 0.78) * 3.1;
        const mesh = new THREE.Mesh(unitGeo, mats[lvl]);
        mesh.scale.y = th;
        mesh.position.set((col - 25.5) * 0.275, th / 2 - 0.02, (row - 3) * 0.36);
        mesh.castShadow = val > 0;
        const daysBack = 363 - idx;
        mesh.userData = {
          baseMat: mats[lvl],
          label: `${formatIsoDay(endDate, daysBack)} · ${val} ${val === 1 ? 'contribution' : 'contributions'}`,
        };
        city.add(mesh);
        towers.push(mesh);
      }
    }

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hovered: THREE.Mesh | null = null;
    let isHovering = false;

    const clearHover = () => {
      if (hovered) {
        hovered.material = hovered.userData.baseMat;
        hovered = null;
      }
      isHovering = false;
      setTooltip(null);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(towers, false);
      if (hits.length > 0) {
        const mesh = hits[0].object as THREE.Mesh;
        if (hovered && hovered !== mesh) hovered.material = hovered.userData.baseMat;
        hovered = mesh;
        hovered.material = hoverMat;
        isHovering = true;
        setTooltip({
          label: mesh.userData.label,
          x: Math.max(96, Math.min(rect.width - 96, e.clientX - rect.left)),
          y: Math.max(36, e.clientY - rect.top),
        });
      } else {
        clearHover();
      }
    };

    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerleave', clearHover);

    const ro = new ResizeObserver(() => {
      const nw = wrap.clientWidth || 640;
      const nh = wrap.clientHeight || 340;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    });
    ro.observe(wrap);

    let raf = 0;
    let elapsed = 0;
    let lastNow = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      if (!reducedMotion && !isHovering) elapsed += dt;
      city.rotation.y = Math.sin(elapsed * 0.28) * 0.34 - 0.22;
      renderer.render(scene, camera);
      if (!reducedMotion || isHovering) raf = requestAnimationFrame(tick);
    };
    tick(performance.now());

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', clearHover);
      unitGeo.dispose();
      mats.forEach((m) => m.dispose());
      hoverMat.dispose();
      base.geometry.dispose();
      (base.material as THREE.Material).dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [days, endDate, theme, reducedMotion, inView]);

  return (
    <div
      ref={wrapRef}
      className="city-stage"
      role="img"
      aria-label="Interactive 3D contribution city based on real 365-day GitHub data — hover a bar for date and count"
      style={{ position: 'relative', cursor: tooltip ? 'pointer' : 'default' }}
    >
      {tooltip && (
        <div
          className="city-tooltip-3d"
          style={{ left: tooltip.x, top: tooltip.y }}
          role="tooltip"
        >
          {tooltip.label}
        </div>
      )}
    </div>
  );
}
