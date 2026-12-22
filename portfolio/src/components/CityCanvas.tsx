import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createRoundedBox, createStudioEnvironment, createStudioRenderer } from '@studio/scenes/shared.js';

interface Props {
  days: number[];
  theme: 'dark' | 'light';
  reducedMotion: boolean;
}

/** Real-data 3D WebGL isometric contribution city rendered directly from public-calendar.json. */
export function CityCanvas({ days, theme, reducedMotion }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !days.length) return;
    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);

    const w = wrap.clientWidth || 640;
    const h = wrap.clientHeight || 340;
    const renderer = createStudioRenderer(canvas, w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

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

    const unitGeo = new THREE.BoxGeometry(0.22, 1, 0.28);
    for (let col = 0; col < 52; col++) {
      for (let row = 0; row < 7; row++) {
        const val = slice[col * 7 + row] ?? 0;
        const frac = val / peak;
        const lvl = val === 0 ? 0 : frac < 0.2 ? 1 : frac < 0.45 ? 2 : frac < 0.75 ? 3 : 4;
        const th = val === 0 ? 0.08 : 0.22 + Math.pow(frac, 0.78) * 3.1;
        const mesh = new THREE.Mesh(unitGeo, mats[lvl]);
        mesh.scale.y = th;
        mesh.position.set((col - 25.5) * 0.275, th / 2 - 0.02, (row - 3) * 0.36);
        mesh.castShadow = val > 0;
        city.add(mesh);
      }
    }

    const ro = new ResizeObserver(() => {
      const nw = wrap.clientWidth || 640;
      const nh = wrap.clientHeight || 340;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    });
    ro.observe(wrap);

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reducedMotion ? 0 : (now - start) / 1000;
      city.rotation.y = Math.sin(t * 0.28) * 0.34 - 0.22;
      renderer.render(scene, camera);
      if (!reducedMotion) raf = requestAnimationFrame(tick);
    };
    tick(performance.now());

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((obj: any) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m: any) => m.dispose());
      });
      renderer.dispose();
      canvas.remove();
    };
  }, [days, theme, reducedMotion]);

  return <div ref={wrapRef} className="city-stage" aria-label="Interactive 3D contribution city based on real 365-day GitHub data" />;
}
