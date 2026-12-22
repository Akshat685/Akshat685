import { useEffect, useRef, useState } from 'react';
import { createStudioRenderer } from '@studio/scenes/shared.js';
import { buildIdCardScene } from '@studio/scenes/idCard3D.js';

interface Props {
  theme: 'dark' | 'light';
  reducedMotion: boolean;
}

export function IdCardCanvas({ theme, reducedMotion }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tilt = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [inView, setInView] = useState(false);

  // Lazy-mount WebGL context only when user scrolls near the Identity section!
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { rootMargin: '250px' }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !inView) return;
    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);

    let disposed = false;
    let raf = 0;
    let cleanup: (() => void) | null = null;
    const renderer = createStudioRenderer(canvas, wrap.clientWidth || 440, wrap.clientHeight || 460);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      tilt.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      tilt.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onLeave = () => { tilt.current.tx = 0; tilt.current.ty = 0; };
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);

    const ro = new ResizeObserver(() => {
      renderer.setSize(wrap.clientWidth || 440, wrap.clientHeight || 460, false);
    });
    ro.observe(wrap);

    buildIdCardScene(renderer, theme, {
      aspect: (wrap.clientWidth || 440) / (wrap.clientHeight || 460),
    }).then((card: any) => {
      if (disposed) { card.dispose(); return; }
      cleanup = card.dispose;
      const start = performance.now();
      const tick = (now: number) => {
        if (disposed) return;
        if (!document.hidden) {
          const w = wrap.clientWidth || 440;
          const h = wrap.clientHeight || 460;
          card.camera.aspect = w / h;
          card.camera.updateProjectionMatrix();
          tilt.current.x += (tilt.current.tx - tilt.current.x) * 0.08;
          tilt.current.y += (tilt.current.ty - tilt.current.y) * 0.08;
          const t = reducedMotion ? 0.9 : (now - start) / 1000;
          card.update(t, reducedMotion ? { x: 0, y: 0 } : { x: tilt.current.x, y: tilt.current.y });
          renderer.render(card.scene, card.camera);
        }
        if (!reducedMotion) raf = requestAnimationFrame(tick);
      };
      tick(performance.now());
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      if (cleanup) cleanup();
      renderer.dispose();
      canvas.remove();
    };
  }, [theme, reducedMotion, inView]);

  return (
    <div
      ref={wrapRef}
      className="id-stage"
      role="img"
      aria-label="Interactive 3D developer ID card — move pointer to tilt"
    />
  );
}
