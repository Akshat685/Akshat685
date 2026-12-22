# Design Review & QA Report — Obsidian Precision

> Before-and-after transformation of **Akshat Shettigar (`@Akshat685`)** from flat 2D mountain banner + wireframe cards into a cohesive, physically rendered 3D developer studio across both GitHub Profile (**Experience A**) and standalone Interactive 3D Portfolio (**Experience B**).

---

## 1. Before vs. After

| View | Before (`d08ed3f`) | After (Obsidian / Alabaster Precision) |
|---|---|---|
| Dark desktop (`830px`) | [after-dark-830.png](screenshots/after-dark-830.png) | [profile-dark-830.png](screenshots/profile-dark-830.png) |
| Light desktop (`830px`) | [after-light-830.png](screenshots/after-light-830.png) | [profile-light-830.png](screenshots/profile-light-830.png) |
| Dark phone (`375px`) | [after-dark-375.png](screenshots/after-dark-375.png) | [profile-dark-375.png](screenshots/profile-dark-375.png) |
| Dark reduced motion (`375px`) | [reduced-dark-375.png](screenshots/reduced-dark-375.png) | [profile-reduced-dark-375.png](screenshots/profile-reduced-dark-375.png) |
| Expanded details (`830px`) | [expanded-dark-846.png](screenshots/expanded-dark-846.png) | [profile-dark-expanded-830.png](screenshots/profile-dark-expanded-830.png) |
| Interactive 3D portfolio (`1440px` dark) | — | [portfolio-dark-1440-hero.png](screenshots/portfolio-dark-1440-hero.png) · [Full page](screenshots/portfolio-dark-1440-full.png) |
| Interactive 3D portfolio (`1440px` light) | — | [portfolio-light-1440-hero.png](screenshots/portfolio-light-1440-hero.png) |
| Interactive 3D project modal | — | [portfolio-dark-modal.png](screenshots/portfolio-dark-modal.png) |
| Interactive 3D portfolio (`375px`) | — | [portfolio-dark-375-hero.png](screenshots/portfolio-dark-375-hero.png) |

---

## 2. Three-Pass Design Review & Fixes Applied

### Pass 1 — Creative Director
- Replaced flat 2D alpine header and repetitive mathematical wireframe cards with genuine PBR-lit Three.js studio scenes matching **Obsidian Precision** (dark) and **Alabaster Precision** (light).
- **Defects caught & fixed during inspection:**
  - Portrait flood-fill initially bled into Akshat's white hoodie on the ID card — fixed with top-edge-only flood seeding and strict near-white tolerance (`assets/portrait-dark.png`, `assets/portrait-light.png`).
  - Hero desk lamp joints appeared separated — rebuilt with exact vector-aligned `addStrut(a, b)` titanium tubes and spherical elbow joints.
  - Headphones were obscured behind the laptop — repositioned to front-left corner of the desk.
  - `File Converter` rounded box used 2-group `ExtrudeGeometry` UVs so labels did not appear on flat faces — mounted explicit crisp `PlaneGeometry` decals (`DOCX` → `PDF` / `WEBP`) on both sides.
  - `stack.svg` chip `"Embeddings"` slightly touched its right border — switched to dynamic label-proportional chip widths with balanced row distribution and aligned vertical signal-bus traces.
  - Theme-label mismatch fixed (`ALABASTER EDITION` on light hero/ID card, `ALABASTER PRECISION // 685` on light footer).

### Pass 2 — Senior Motion Designer
- Hero workspace choreography uses a mathematically periodic **16-second C¹ loop**: settle (0–2s) → monitor terminal boot (2–4s) → live TypeScript typing & keycap wave (4–6s) → floating glass tech nodes (6–9s) → subtle micro-orbit (9–12s) → seamless return (12–16s).
- ID card uses an **8-second seamless loop** combining gentle float, perspective yaw/pitch sway, sweeping studio softbox reflection, and sliding iridescent security foil.
- Project dioramas run restrained **6-second loops** so focal attention stays clear.
- Reduced-motion preference automatically halts SVG CSS/SMIL motion and swaps `.gif` assets for crisp `-static.png` renders inside `preview/index.html` and the React/Three.js portfolio.
- Fixed bright monitor specular glare dot by giving the curved ultrawide panel a matte anti-glare finish (`roughness: 0.78`) and repositioning bounce fill forward.

### Pass 3 — Senior Engineer & QA
- **Python unit tests:** `11/11` passing (`tests/test_profile.py`), including WCAG AA `≥ 4.5:1` contrast verification for every foreground/background token pair, XML validity, unique SVG IDs, safe offline snapshot fallbacks, 365-day calendar validation, verified repo URLs, and verified live Vercel demo URLs.
- **Experience A Playwright QA (`preview/verify.cjs`):** Passed **16/16** viewport/theme combinations (`320`, `375`, `430`, `768`, `830`, `1024`, `1440`, `1920` × `dark` + `light`), `16/16` images loaded, `0` broken images, `0` horizontal overflow, `0` console errors, `0` external network requests in offline preview, and verified reduced-motion GIF→PNG substitution.
- **Experience B Playwright QA (`portfolio/verify.cjs`):** Passed TypeScript (`strict: true`), Vite production build (`dist/assets/index-BmMynXxM.css` `3.09 kB` gzip, `dist/assets/index-BXtOe3Pt.js` `259.21 kB` gzip), `3+` active WebGL canvases, modal inspector open/close, category filters, light/dark toggle, `0` overflow across all 8 widths, and `0` console errors.
- Fixed eager loading on portfolio project cards after inspecting `portfolio-dark-1440-full.png` so all 6 project dioramas appear immediately on full-page render.
- `editor.svg` active-line highlight realigned cleanly behind line `05` (`data`).

---

## 3. Verified Asset Footprint

| Asset Group | Total Size | Notes |
|---|---:|---|
| 3D animated GIFs (`assets/3d/*.gif`, 16 files) | `12,329.7 KB` | Both themes combined (~6.9 MB dark / ~5.4 MB light) |
| Static fallback PNGs (`assets/3d/*-static.png`, 16 files) | `894.4 KB` | Used for reduced motion & fallback |
| Generated SVGs (`*.svg`, 14 files) | `234.7 KB` | Including real 364-tower isometric contribution city |

Hero & ID card highlights:
- `hero-3d.gif`: `3,202.0 KB` (`hero-3d-static.png`: `189.1 KB`)
- `hero-3d-light.gif`: `2,085.9 KB` (`hero-3d-light-static.png`: `129.0 KB`)
- `id-card-3d.gif`: `1,232.0 KB` (`id-card-3d-static.png`: `47.9 KB`)
- `id-card-3d-light.gif`: `925.5 KB` (`id-card-3d-light-static.png`: `38.6 KB`)
- Project dioramas: `202.8 KB`–`533.2 KB` each

---

## 4. Limitations & Unverified Behavior

- **GitHub README live rendering:** Not pushed yet per instructions (`git push` withheld pending approval). `README.md` uses content-versioned `raw.githubusercontent.com/.../refs/heads/main/` URLs that serve new assets once pushed to `main`.
- **Invy Track:** No public GitHub repository or live deployment URL was verified, so it remains accurately marked *Private / in progress* with no fabricated link.
- **GitHub live stats refresh:** In the last run, `public-calendar.json` refreshed live (`total: 191`, full 365 days), while `public-stats.json` fell back safely to its validated snapshot (`commits: 355`, `repos: 23`, `originals: 22`, `prs: 3`) when anonymous API rate-limited.
- **Contribution snake:** External SVG generated on the `output` branch by GitHub Actions; offline preview shows a link instead of making external requests.
- **Blender:** Not installed locally; all genuine 3D geometry, PBR materials, soft shadows, studio HDRI/PMREM lighting, and seamless animations were built procedurally with **Three.js + WebGL 2.0** and rendered deterministically through headless Chrome + `ffmpeg`.
- **Interactive 3D Portfolio deployment:** Built and verified locally in `portfolio/dist/`; not deployed externally. The README continues linking to Akshat's verified existing portfolio URL (`https://akshat-shettigar-portfolio.vercel.app/`, HTTP `200`).
