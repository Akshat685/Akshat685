import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createStudioRenderer } from '@studio/scenes/shared.js';
import { buildHeroWorkspace } from '@studio/scenes/heroWorkspace.js';

interface Props {
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  focusId: string | null;
}

export function HeroCanvas({ theme, reducedMotion, focusId }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, scroll: 0 });
  const focusRef = useRef(focusId);
  focusRef.current = focusId;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);

    let disposed = false;
    let raf = 0;
    let cleanupScene: (() => void) | null = null;
    const renderer = createStudioRenderer(canvas, wrap.clientWidth || 1200, wrap.clientHeight || 720);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const onMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = wrap.getBoundingClientRect();
      pointer.current.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.current.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onScroll = () => {
      pointer.current.scroll = Math.min(1, window.scrollY / 680);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const resize = () => {
      const w = wrap.clientWidth || 1200;
      const h = wrap.clientHeight || 720;
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    buildHeroWorkspace(renderer, theme, {
      aspect: (wrap.clientWidth || 1200) / (wrap.clientHeight || 720),
      offsetX: (wrap.clientWidth || 1200) < 768 ? 0.0 : 1.75,
    }).then((ws: any) => {
      if (disposed) { ws.dispose(); return; }
      cleanupScene = ws.dispose;
      const start = performance.now();

      const tick = (now: number) => {
        if (disposed) return;
        const w = wrap.clientWidth || 1200;
        const h = wrap.clientHeight || 720;
        ws.camera.aspect = w / h;
        ws.camera.updateProjectionMatrix();

        pointer.current.x += (pointer.current.targetX - pointer.current.x) * 0.06;
        pointer.current.y += (pointer.current.targetY - pointer.current.y) * 0.06;

        const zoomBoost = focusRef.current ? 1.45 : pointer.current.scroll * 0.65;
        const t = reducedMotion ? 6.4 : (now - start) / 1000;
        ws.update(t, {
          x: reducedMotion ? 0 : pointer.current.x * 0.85,
          y: reducedMotion ? 0 : -pointer.current.y * 0.45 + pointer.current.scroll * 0.35,
          zoom: reducedMotion ? 0 : zoomBoost,
        });

        // Subtle emissive highlight when a desk hotspot pill is focused
        Object.entries(ws.interactables).forEach(([key, grp]: [string, any]) => {
          const isHot = focusRef.current === key;
          if (isHot && !reducedMotion) {
            grp.position.y += Math.sin(t * 4) * 0.008;
          }
        });

        renderer.render(ws.scene, ws.camera);
        if (!reducedMotion) raf = requestAnimationFrame(tick);
      };
      tick(performance.now());
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      if (cleanupScene) cleanupScene();
      renderer.dispose();
      canvas.remove();
      void THREE;
    };
  }, [theme, reducedMotion]);

  return <div ref={wrapRef} className="hero-canvas-wrap" aria-hidden="true" />;
}
