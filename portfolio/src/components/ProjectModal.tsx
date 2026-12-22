import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import { createStudioRenderer } from '@studio/scenes/shared.js';
import { buildProjectDiorama } from '@studio/scenes/projectDioramas.js';
import type { ProjectItem } from '../data';

interface Props {
  project: ProjectItem | null;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  onClose: () => void;
}

export function ProjectModal({ project, theme, reducedMotion, onClose }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<'ui' | '3d'>('ui');

  useEffect(() => {
    setView('ui');
  }, [project]);

  useEffect(() => {
    if (!project || view !== '3d' || !stageRef.current) return;
    const wrap = stageRef.current;
    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);

    const w = wrap.clientWidth || 720;
    const h = wrap.clientHeight || 360;
    const renderer = createStudioRenderer(canvas, w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const dio = buildProjectDiorama(renderer, project.id, theme);
    dio.camera.aspect = w / h;
    dio.camera.updateProjectionMatrix();

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reducedMotion ? 1.5 : (now - start) / 1000;
      dio.update(t);
      renderer.render(dio.scene, dio.camera);
      if (!reducedMotion) raf = requestAnimationFrame(tick);
    };
    tick(performance.now());

    return () => {
      cancelAnimationFrame(raf);
      dio.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [project, view, theme, reducedMotion]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-canvas">
          {view === 'ui' ? (
            <img
              src={`/assets/projects/${project.id}-app.png`}
              alt={`${project.name} live application screenshot`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
            />
          ) : (
            <div ref={stageRef} style={{ width: '100%', height: '100%' }} />
          )}
          <div className="modal-tabs" role="tablist" aria-label="Preview mode">
            <button role="tab" aria-selected={view === 'ui'} className={view === 'ui' ? 'active' : ''} onClick={() => setView('ui')}>
              Live UI
            </button>
            <button role="tab" aria-selected={view === '3d'} className={view === '3d' ? 'active' : ''} onClick={() => setView('3d')}>
              3D Concept
            </button>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close project preview">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div className="project-top">
            <h3 id="modal-title">{project.name}</h3>
            <span className="eyebrow" style={{ margin: 0 }}>{project.category}</span>
          </div>
          <p>{project.details}</p>
          <div className="project-tags">
            {project.tech.map((t) => <span key={t}>{t}</span>)}
          </div>
          <div className="project-links">
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer"><Github size={14} /> GitHub Repository</a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Live Demo</a>
            )}
            {!project.repoUrl && !project.liveUrl && (
              <span className="c-muted" style={{ fontSize: 12.5 }}>Private / local portfolio repository</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
