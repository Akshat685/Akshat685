# Design System — Obsidian Precision

> Unified visual language for **Akshat Shettigar (`@Akshat685`)** across Experience A (GitHub Profile) and Experience B (Interactive 3D Portfolio).

---

## 1. Visual Direction Evaluation

Three original art directions were scored on a 1–5 scale (45 points maximum) against the goals of Apple/Linear/Vercel-grade restraint, photorealistic 3D lighting, accessibility, and seamless GitHub compatibility.

| Criterion | Direction A: Obsidian, Titanium, Electric Blue & Cyan | Direction B: Deep Charcoal, Warm Amber, Copper & Soft White | Direction C: Midnight Navy, Holographic Violet & Ice Blue |
|---|---:|---:|---:|
| Visual impact | 5 | 5 | 4 |
| Professional appearance | 5 | 5 | 4 |
| Originality | 4 | 5 | 3 |
| Readability | 5 | 5 | 4 |
| Animation potential | 5 | 5 | 5 |
| Personal branding | 5 | 4 | 4 |
| Accessibility | 5 | 5 | 4 |
| GitHub compatibility | 5 | 4 | 4 |
| Performance | 5 | 5 | 4 |
| **Total / 45** | **44** | **43** | **36** |

### Selected Direction: **Direction A — Obsidian Precision**

- **Why A wins:** GitHub's native dark canvas is cool slate-obsidian (`#0d1117`). Obsidian black, brushed titanium silver, restrained electric blue (`#62a8ff`), and precision cyan (`#4fd4e8`) integrate directly onto GitHub with zero box seams, while keeping an unmistakable machined-hardware / Apple-studio feel rather than cheesy neon.
- **Controlled warm counterpoint:** Strictly inside the 3D developer workspace lighting rig, the architectural desk lamp contributes a subtle 2800K warm practical highlight (`#f2c29b`) so titanium bevels, ceramic surfaces, and wood accents separate naturally in depth (classic cinema warm-key vs. cool-fill contrast) without turning the UI palette amber.
- **Why not B:** Deep charcoal and copper looks refined in isolation, but clashes subtly with GitHub's cool blue link chrome (`#4493f8`) and `#0d1117` surfaces.
- **Why not C:** Midnight navy with holographic violet has become the default AI-SaaS cliché and undermines distinctiveness.
- **Light Theme Counterpart — Alabaster Precision:** Crisp gallery white (`#ffffff`), architectural stone surface (`#f5f7fa`), anodized slate borders (`#d2dae6`), deep ink (`#0e1726`), precision cobalt (`#1252a8`), and calm cerulean (`#0b687b`).

---

## 2. Color Tokens (sRGB, WCAG AA/AAA Verified)

Every foreground token must maintain **≥ 4.5:1 contrast** against both `background` and `surface`.

### Dark — Obsidian Precision
| Token | Hex | Usage |
|---|---|---|
| `background` | `#0d1117` | GitHub canvas match, seamless SVG backdrop |
| `surface` | `#11161f` | Elevated matte slate panels |
| `surface_elevated` | `#171e2a` | Nested chips, monitor bezels, modal cards |
| `border` | `#263140` | Crisp 1px titanium hairline rules |
| `text` | `#f0f4fa` | Primary headings & high-emphasis figures |
| `muted` | `#a4b3c6` | Body copy, axis labels, secondary metadata |
| `accent` | `#69aeff` | Primary electric blue action, active ring, focus cursor |
| `secondary` | `#4fd4e8` | Precision cyan flow lines, AI/search signal pulses |
| `success` | `#5fd1a5` | Verified state, active node, healthy inventory indicator |
| `warning` | `#ebb47a` | Subtle expiry indicator, warm tungsten reflection tone |
| `titanium` | `#c8d2df` | Metallic highlights, monogram, hardware trim |
| `obsidian` | `#080b10` | Deep studio cyclorama floor & contact shadow core |

### Light — Alabaster Precision
| Token | Hex | Usage |
|---|---|---|
| `background` | `#ffffff` | GitHub light canvas match |
| `surface` | `#f5f7fa` | Architectural frosted card surface |
| `surface_elevated` | `#edf1f7` | Nested chip & track fills |
| `border` | `#cfd8e5` | Hairline anodized rules |
| `text` | `#0e1726` | Primary headings & figures |
| `muted` | `#42546a` | Body copy, axis labels |
| `accent` | `#1252a8` | Primary cobalt accent |
| `secondary` | `#0a6679` | Precision cerulean signal lines |
| `success` | `#0a6a4f` | Verified / healthy state |
| `warning` | `#8f4b16` | Expiry / caution indicator |
| `titanium` | `#5c6b80` | Metallic edge graphics |
| `obsidian` | `#1d2736` | High-contrast hardware accents inside light renders |

### Project Visual Accents
Restrained studio tones assigned uniquely to each verified project (all ≥ 4.5:1 against both `background` and `surface`):
- **CiteCrawl:** Electric Blue (`#69aeff` / `#1252a8`)
- **Workforce Pulse:** Precision Cyan (`#4fd4e8` / `#0a6679`)
- **Flowboard:** Periwinkle Titanium (`#9eb0f8` / `#3e4fb3`)
- **GymFuel:** Cool Emerald (`#5fd1a5` / `#0a6a4f`)
- **File Converter:** Ice Steel (`#7bc8e8` / `#156384`)
- **Invy Track:** Warm Brass (`#ebb47a` / `#8f4b16`)

---

## 3. Typography Scale

System-safe stack for zero external font dependencies inside GitHub SVGs; crisp modern pairing inside the interactive portfolio (`Inter` / `Space Grotesk` / `JetBrains Mono` with system fallbacks).

- **Display / Hero Name:** `42–56px`, weight `600`, tracking `-0.035em`, line-height `1.05`
- **Role / Subtitle:** `18–22px`, monospace, weight `500`, tracking `-0.01em`
- **Section Heading:** `20–24px`, weight `600`, tracking `-0.025em`
- **Card Title:** `18–21px`, weight `600`, tracking `-0.02em`
- **KPI Metric Value:** `26–32px`, weight `600`, `tabular-nums`, tracking `-0.03em`
- **Body:** `14–16px`, weight `400`, line-height `1.5`
- **Micro / Tech Tag:** `12–13px` (never smaller than `12px` effective rendered size at `375px` width!)

---

## 4. Spacing, Radius & Elevation

- **Spacing scale (4px base):** `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64`
- **Card width (GitHub 2-up):** `400` SVG units (rendered at `378px`, wrapping cleanly to 1 column below `768px`)
- **Wide panel width:** `800` SVG units (full-width `100%` container, high-density data charts & isometric city)
- **Border radius:** `4px` (bars/keys) · `8px` (nested chips) · `12px` (panels & hardware bezels) · `16px` (hero frame & ID card)
- **Shadows (no heavy neon halos):**
  - Dark contact shadow: `0 18px 42px rgba(0, 0, 0, 0.55)`
  - Light contact shadow: `0 16px 36px rgba(14, 23, 38, 0.10)`
  - Specular top edge: `1px solid rgba(255, 255, 255, 0.08)` (dark) / `rgba(255, 255, 255, 0.85)` (light)

---

## 5. 3D Lighting & Material Rules

- **Renderer:** Three.js WebGL 2.0, `ACESFilmicToneMapping`, soft PCF shadows (`2048×2048` key shadow map), procedural studio `PMREMGenerator` environment map for believable metallic/glass reflections.
- **Three-Point + Practical Rig:**
  - **Key light:** Soft directional overhead-left (`#eef4ff`, dark intensity `2.2` / light `2.4`)
  - **Fill / hemisphere:** Subtle ambient cool-sky / obsidian-ground bounce
  - **Rim light:** Crisp rear-right electric/titanium edge highlight (`#79c0ff`) carving silhouette from the obsidian cyclorama
  - **Practical accent:** Localized warm desk lamp (`#ffd1a3`) with physically decaying `distance` & `decay: 2`
- **Materials:**
  - Matte obsidian desk / desk mat: `roughness: 0.78–0.92`, `metalness: 0.05`
  - Brushed anodized titanium / aluminum: `metalness: 0.88`, `roughness: 0.24–0.32`
  - Frosted glass chips & Kanban panels: `MeshPhysicalMaterial` (`transmission`, `roughness: 0.22`, `ior: 1.48`, subtle edge border)
  - Ceramic coffee mug & planter: `roughness: 0.42`, `clearcoat: 0.35`
  - Screen displays: `CanvasTexture` emissive maps kept restrained (`emissiveIntensity: 0.75–0.95`) so code stays crisp without blown-out bloom

---

## 6. Icon Guidelines

- Minimal geometric monoline icons (`stroke-width: 1.6–1.8`, `stroke-linecap: round`, `stroke-linejoin: round`) on a `24×24` grid.
- Technology marks use crisp recognizable geometric silhouettes representing verified technologies (React orbital, Next.js monogram, TypeScript square, Node.js hexagon, Express rails, GraphQL hex-lattice, MongoDB leaf, PostgreSQL shield, AI vector-node emblem).
- Zero emoji clutter in structural headings or metrics.

---

## 7. Motion System & Timing

| Tier | Duration | Easing | Usage |
|---|---:|---|---|
| Micro-interaction | `150–300ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Hover lift, button/tab transitions, link underline |
| Entrance / reveal | `500–900ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Bar draws, radial ring sweeps, section reveals |
| Secondary ambient | `4–8s` | `ease-in-out` | ID card tilt & specular sheen, code caret, tech node signals |
| Hero sequence loop | `16s` | Sine-blended C¹ continuous | Settle (0–2s) → Boot (2–4s) → Type (4–6s) → Nodes (6–9s) → Orbit (9–12s) → Return (12–16s) |

- **Loop rule:** Every animated loop starts and ends at mathematically identical state (`f(0) === f(T)` and matched velocity `f'(0) === f'(T)`) so there is zero visible jump.
- **Reduced motion:** All SVGs embed `@media (prefers-reduced-motion: reduce)` halting animations and exposing crisp static layers; static PNG renders accompany every 3D GIF; the interactive portfolio disables camera motion & parallax when reduced motion is preferred.
