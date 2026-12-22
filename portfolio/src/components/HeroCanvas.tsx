import { useEffect, useRef, useState } from 'react';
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
  const [visible, setVisible] = useState(true);
  focusRef.current = focusId;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.02 }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);

    let disposed = false;
    let raf = 0;
    let active = visible;
    let cleanupScene: (() => void) | null = null;
    const renderer = createStudioRenderer(canvas, wrap.clientWidth || 1200, wrap.clientHeight || 720);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const onMove = (e: PointerEvent) => {
      if (reducedMotion || !active) return;
      const rect = wrap.getBoundingClientRect();
      pointer.current.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.current.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onScroll = () => {
      pointer.current.scroll = Math.min(1, window.scrollY / 680);
    };
    const onVis = () => {
      active = !document.hidden && visible;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    const ro = new ResizeObserver(() => {
      renderer.setSize(wrap.clientWidth || 1200, wrap.clientHeight || 720, false);
    });
    ro.observe(wrap);

    const isMobile = (wrap.clientWidth || 1200) < 768;
    buildHeroWorkspace(renderer, theme, {
      aspect: (wrap.clientWidth || 1200) / (wrap.clientHeight || 720),
      offsetX: isMobile ? 0.0 : 1.75,
      shadowSize: isMobile ? 512 : 1024,
    }).then((ws: any) => {
      if (disposed) { ws.dispose(); return; }
      cleanupScene = ws.dispose;
      const start = performance.now();
      let lastFrame = 0;

      const tick = (now: number) => {
        if (disposed) return;
        if (!document.hidden && active) {
          // Cap hero loop to smooth ~30fps on heavy software GPUs while remaining silky on hardware GPUs
          if (now - lastFrame >= 16) {
            lastFrame = now;
            const w = wrap.clientWidth || 1200;
            const h = wrap.clientHeight || 720;
            ws.camera.aspect = w / h;
            ws.camera.updateProjectionMatrix();

            pointer.current.x += (pointer.current.targetX - pointer.current.x) * 0.08;
            pointer.current.y += (pointer.current.targetY - pointer.current.y) * 0.08;

            const zoomBoost = focusRef.current ? 1.45 : pointer.current.scroll * 0.65;
            const t = reducedMotion ? 6.4 : (now - start) / 1000;
            ws.update(t, {
              x: reducedMotion ? 0 : pointer.current.x * 0.85,
              y: reducedMotion ? 0 : -pointer.current.y * 0.45 + pointer.current.scroll * 0.35,
              zoom: reducedMotion ? 0 : zoomBoost,
            });
            renderer.render(ws.scene, ws.camera);
          }
        }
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
      document.removeEventListener('visibilitychange', onVis);
      if (cleanupScene) cleanupScene();
      renderer.dispose();
      canvas.remove();
    };
  }, [theme, reducedMotion, visible]);

  return <div ref={wrapRef} className="hero-canvas-wrap" aria-hidden="true" />;
}
