import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Github, Mail, Moon, Sun } from 'lucide-react';
import {
  type CalendarSnapshot,
  DESK_HOTSPOTS,
  ECOSYSTEM,
  PROFILE,
  PROJECTS,
  type ProjectItem,
  type StatsSnapshot,
} from './data';
import { HeroCanvas } from './components/HeroCanvas';
import { IdCardCanvas } from './components/IdCardCanvas';
import { CityCanvas } from './components/CityCanvas';
const ProjectModal = lazy(() =>
  import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [roleIdx, setRoleIdx] = useState(0);
  const [filter, setFilter] = useState<string>('All');
  const [focusId, setFocusId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [stats, setStats] = useState<StatsSnapshot | null>(null);
  const [calendar, setCalendar] = useState<CalendarSnapshot | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % PROFILE.roles.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    fetch('/public-stats.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setStats(d))
      .catch(() => {});
    fetch('/public-calendar.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setCalendar(d))
      .catch(() => {});
  }, []);

  const filtered = useMemo(
    () => (filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  );

  const topLanguages = useMemo(() => {
    if (!stats) return [];
    const entries = Object.entries(stats.languages).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, n]) => sum + n, 0) || 1;
    const palette =
      theme === 'dark'
        ? ['#69aeff', '#4fd4e8', '#9eb0f8', '#5fd1a5', '#ebb47a']
        : ['#1252a8', '#0a6679', '#3e4fb3', '#0a6a4f', '#8f4b16'];
    return entries.slice(0, 5).map(([name, bytes], i) => ({
      name,
      pct: (bytes / total) * 100,
      color: palette[i],
    }));
  }, [stats, theme]);

  const activeHotspot = DESK_HOTSPOTS.find((h) => h.id === focusId);

  const toneVar = (tone: string) =>
    tone === 'accent'
      ? 'var(--accent)'
      : tone === 'secondary'
      ? 'var(--secondary)'
      : tone === 'success'
      ? 'var(--success)'
      : 'var(--warning)';

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a href="#top" className="brand">
            <span className="brand-mark">AS</span>
            <span>{PROFILE.name}</span>
          </a>
          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#identity">Identity</a>
            <a href="#stack">Ecosystem</a>
            <a href="#projects">Projects</a>
            <a href="#analytics">Analytics</a>
            <a href="#contact">Contact</a>
          </nav>
          <button
            className="theme-btn"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            <span>{theme === 'dark' ? 'Alabaster' : 'Obsidian'}</span>
          </button>
        </div>
      </header>

      <main id="top">
        {/* 01. Full-Viewport Real-Time Interactive 3D Hero */}
        <section className="hero" aria-label="Interactive 3D developer workspace">
          <HeroCanvas theme={theme} reducedMotion={reducedMotion} focusId={focusId} />
          <div className="hero-scrim" />
          <div className="hero-content">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                <span>{PROFILE.status} · @{PROFILE.handle}</span>
              </div>
              <h1>Akshat<br />Shettigar</h1>
              <div className="role-line" aria-live="polite">
                {PROFILE.roles[roleIdx]}
              </div>
              <p className="hero-bio">{PROFILE.bio}</p>
              <div className="cta-row">
                <a href="#projects" className="btn-primary">
                  Explore work <ArrowUpRight size={15} />
                </a>
                <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn-secondary">
                  <Github size={15} /> GitHub
                </a>
              </div>
              <div className="hotspots" aria-label="Inspect workspace objects">
                {DESK_HOTSPOTS.map((h) => (
                  <button
                    key={h.id}
                    className={`hotspot-pill ${focusId === h.id ? 'active' : ''}`}
                    onClick={() => setFocusId((cur) => (cur === h.id ? null : h.id))}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
              <div className="hotspot-hint">
                {activeHotspot ? activeHotspot.note : 'Move pointer for parallax · Click a label to zoom'}
              </div>
            </div>
          </div>
        </section>

        {/* 02. Interactive 3D Developer ID Card */}
        <section className="section" id="identity">
          <div className="section-head">
            <div>
              <span className="section-num">01 / IDENTITY</span>
              <h2>Machined Developer Pass</h2>
              <p className="section-sub">
                Extruded titanium-edge badge with real physical clearcoat, iridescent foil strip, and pointer-driven tilt.
              </p>
            </div>
          </div>
          <div className="identity-grid">
            <IdCardCanvas theme={theme} reducedMotion={reducedMotion} />
            <div>
              <div className="code-panel">
                <div className="code-header">
                  <span>profile.ts</span>
                  <span className="c-accent">TS</span>
                </div>
                <pre className="code-body">
                  <code>
                    <span className="c-accent">export const</span> profile = {'{\n'}
                    {'  '}name: <span className="c-success">"{PROFILE.name}"</span>,{'\n'}
                    {'  '}web:  <span className="c-success">"React · Next.js · TS"</span>,{'\n'}
                    {'  '}api:  <span className="c-success">"Node · Express · GQL"</span>,{'\n'}
                    {'  '}data: <span className="c-success">"MongoDB · Neon PG"</span>,{'\n'}
                    {'  '}ai:   <span className="c-secondary">"RAG · LLMs · Vectors"</span>,{'\n'}
                    {'} '}
                    <span className="c-accent">as const</span>;
                  </code>
                </pre>
              </div>
              <div className="identity-meta">
                <div className="meta-tile">
                  <div className="meta-label">Primary Focus</div>
                  <div className="meta-val">Full Stack &amp; RAG AI</div>
                </div>
                <div className="meta-tile">
                  <div className="meta-label">Availability</div>
                  <div className="meta-val">{PROFILE.status}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03. Technology Ecosystem */}
        <section className="section" id="stack">
          <div className="section-head">
            <div>
              <span className="section-num">02 / ECOSYSTEM</span>
              <h2>Layered Architecture</h2>
              <p className="section-sub">
                Verified technologies drawn directly from Akshat’s public and local engineering repositories.
              </p>
            </div>
          </div>
          <div className="stack-layers">
            {ECOSYSTEM.map((layer) => (
              <div key={layer.id} className="layer-row">
                <div>
                  <div className="layer-title">
                    <span className="layer-bar" style={{ background: toneVar(layer.tone) }} />
                    <span>{layer.label}</span>
                  </div>
                  <div className="layer-desc">{layer.description}</div>
                </div>
                <div className="chip-wrap">
                  {layer.items.map((item) => (
                    <span key={item} className="tech-chip">{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 04. Featured Projects with Interactive 3D Diorama Inspector */}
        <section className="section" id="projects">
          <div className="section-head">
            <div>
              <span className="section-num">03 / SELECTED WORK</span>
              <h2>Featured Projects</h2>
              <p className="section-sub">
                Real screenshots from each live application — click any card to inspect full UI or its interactive 3D concept.
              </p>
            </div>
            <div className="filter-bar" role="tablist" aria-label="Filter projects">
              {['All', 'AI & Search', 'Full Stack', '3D & Tools'].map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={filter === cat}
                  className={`filter-btn ${filter === cat ? 'active' : ''}`}
                  onClick={() => setFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="projects-grid">
            {filtered.map((project) => {
              const src = `/assets/projects/${project.id}-app.png`;
              return (
                <article
                  key={project.id}
                  className="project-card"
                  onClick={() => setSelected(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelected(project)}
                >
                  <div className="project-media">
                    <img
                      src={src}
                      width={1000}
                      height={563}
                      decoding="async"
                      loading="lazy"
                      alt={`${project.name} live application screenshot`}
                    />
                  </div>
                  <div className="project-body">
                    <div className="project-top">
                      <h3>{project.name}</h3>
                      <ArrowUpRight size={17} color={theme === 'dark' ? project.accentDark : project.accentLight} />
                    </div>
                    <p className="project-summary">{project.summary}</p>
                    <div className="project-tags">
                      {project.tech.slice(0, 4).map((t) => <span key={t}>{t}</span>)}
                    </div>
                    <div className="project-links" onClick={(e) => e.stopPropagation()}>
                      {project.repoUrl && (
                        <a href={project.repoUrl} target="_blank" rel="noreferrer">
                          <Github size={13} /> Repo
                        </a>
                      )}
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noreferrer">
                          <ExternalLink size={13} /> Live
                        </a>
                      )}
                      {!project.repoUrl && <span className="c-muted">Private / in progress</span>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 05. Real GitHub Analytics & 3D Isometric Contribution City */}
        <section className="section" id="analytics">
          <div className="section-head">
            <div>
              <span className="section-num">04 / TELEMETRY</span>
              <h2>GitHub Activity &amp; 3D City</h2>
              <p className="section-sub">
                Loaded directly from verified public snapshots — every tower height represents a real daily contribution count.
              </p>
            </div>
          </div>
          <div className="analytics-grid">
            <div className="kpi-card">
              <div className="kpi-label">Public commits</div>
              <div className="kpi-val">{stats ? stats.commits.toLocaleString() : '—'}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Repositories</div>
              <div className="kpi-val">{stats ? `${stats.originals} / ${stats.repos}` : '—'}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Past 365 days</div>
              <div className="kpi-val">{calendar ? calendar.total.toLocaleString() : '—'}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Longest streak</div>
              <div className="kpi-val">{calendar ? `${calendar.longest}d` : '—'}</div>
            </div>
          </div>
          <div className="city-panel">
            <CityCanvas
              days={calendar?.days || calendar?.daily || []}
              endDate={calendar?.end}
              theme={theme}
              reducedMotion={reducedMotion}
            />
            <div className="lang-panel">
              <h3>Language Share</h3>
              {topLanguages.map((lang) => (
                <div key={lang.name} className="lang-row">
                  <div className="lang-meta">
                    <span>{lang.name}</span>
                    <span>{lang.pct.toFixed(1)}%</span>
                  </div>
                  <div className="lang-track">
                    <div className="lang-fill" style={{ width: `${lang.pct}%`, background: lang.color }} />
                  </div>
                </div>
              ))}
              <p style={{ margin: '6px 0 0', fontSize: 11.5, color: 'var(--muted)' }}>
                Measured by code bytes across owned non-fork repositories.
              </p>
            </div>
          </div>
        </section>

        {/* 06. Contact */}
        <section className="section" id="contact">
          <div className="contact-box">
            <div>
              <span className="section-num">05 / CONNECT</span>
              <h3>Let’s build something precise.</h3>
              <p>
                Available for full-stack product engineering, AI search pipelines, and collaborative open-source builds.
              </p>
            </div>
            <div className="cta-row">
              <a href={`mailto:${PROFILE.email}`} className="btn-primary">
                <Mail size={15} /> Email Akshat
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn-secondary">
                LinkedIn <ArrowUpRight size={14} />
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn-secondary">
                <Github size={14} /> GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <span>{PROFILE.name} · @{PROFILE.handle}</span>
        <span>Obsidian Precision · Offline-ready interactive build</span>
      </footer>

      <Suspense fallback={null}>
        <ProjectModal
          project={selected}
          theme={theme}
          reducedMotion={reducedMotion}
          onClose={() => setSelected(null)}
        />
      </Suspense>
    </>
  );
}
