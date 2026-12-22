# Developing & Running Akshat’s Profile

Two isolated experiences share the **Obsidian Precision / Alabaster Precision** design system documented in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md):

1. **Experience A — GitHub Profile** (`README.md`, generated SVGs, animated WebP banners and static PNGs) uses the Python standard library.
2. **Experience B — Interactive 3D Portfolio** (`portfolio/`) — standalone React + Vite + TypeScript + Three.js application reusing the `studio/scenes/` WebGL geometry.

---

## Quick Start (One-Command Offline Preview)

From the repository root in PowerShell:

```powershell
# Open the complete offline GitHub profile preview immediately
Start-Process .\preview\index.html
```

Or regenerate everything from local snapshots first (no network required):

```powershell
python generate_profile.py --offline
python -m unittest discover -s tests -v
Start-Process .\preview\index.html
```

---

## Refreshing Live GitHub Data (Experience A)

Requires Python 3.11+ only (no pip installs):

```powershell
python generate_profile.py
python -m unittest discover -s tests -v
```

- `public-stats.json` — live public counts (commits, repos, non-forks, stars, followers, PRs, issues) and byte share across owned non-fork repositories.
- `public-calendar.json` — live 365-day public contribution history (`days`, `daily`, `total`, `current`, `longest`, `end`) powering the real-data isometric Contribution City.
- On timeout, rate limit, or invalid data, each source safely retains its previous validated cache without inventing zeros.
- `.github/workflows/refresh-profile.yml` runs daily at `01:17 UTC` (Python only, fast, commits changed outputs only).
- `.github/workflows/github-snake.yml` reads palette tokens directly from `profile_readme.snake_settings()` so the contribution snake matches Obsidian / Alabaster Precision.

---

## Re-Rendering 3D Studio Assets (`studio/`)

Requires Node.js, `ffmpeg` on `PATH`, Chrome, and Playwright (pre-installed via `NODE_PATH` if using a shared runtime cache):

```powershell
npm --prefix studio install
$env:NODE_PATH = "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
node studio/render.mjs                         # render all 16 dark & light 3D scenes
node studio/render.mjs hero-3d id-card-3d      # render a subset by name
node studio/optimize-profile.mjs               # encode the banner, ID card and project screenshots
python generate_profile.py --offline           # update SHA-256 content-versioned README URLs
```

The optimizer reads the original banner and ID card frames in `studio/frames/` and the `*-app.png` screenshots in `assets/projects/`. Commit the resulting WebP files and regenerated SVGs. The daily refresh uses those files without running FFmpeg. Project cards and controls share two SVG files per theme. Project GIFs, the contribution snake and static banner open on demand.

---

## Running the Interactive 3D Portfolio (Experience B)

```powershell
npm --prefix portfolio install
npm --prefix portfolio run dev                 # live dev server at http://localhost:5173
npm --prefix portfolio run build               # production build in portfolio/dist/
npm --prefix portfolio run preview             # preview built dist locally at http://127.0.0.1:4173
```

---

## Running Automated Visual QA

```powershell
$env:NODE_PATH = "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
node preview/verify.cjs                        # checks 8 widths x 2 themes, offline isolation, reduced motion
node portfolio/verify.cjs                      # checks WebGL canvases, modal, filters, 8 widths, theme toggle
```

## Key Source Files

| File / Directory | Purpose |
|---|---|
| `config.py` | Design tokens, WCAG-verified palettes, ecosystem, verified project repos & live demos |
| `github_data.py` | Public-only GitHub API & 365-day contribution calendar fetchers with safe offline caches |
| `artwork.py` | Self-contained SVGs: layered architecture, editor, radial stats, donut langs, isometric city, milestones, footer |
| `profile_readme.py` | GitHub-compatible Markdown/HTML composition, content-versioned URLs, snake palette outputs |
| `generate_profile.py` | CLI generator with XML validation and 100% offline preview builder |
| `studio/scenes/` | Genuine Three.js PBR 3D scenes shared by offline renderer and live portfolio |
| `portfolio/` | Isolated React + Vite + TypeScript + Three.js interactive web portfolio |
| `tests/test_profile.py` | Offline unit tests covering data boundaries, WCAG contrast, SVGs, README links & preview |
