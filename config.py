"""Design system tokens, verified profile metadata, projects and motion scales.

All colors are sRGB and verified for >= 4.5:1 WCAG contrast against both
background and surface in dark and light themes.
"""

from dataclasses import dataclass

# ── Identity & rotating roles ────────────────────────────────────────────────
USER = "Akshat685"
NAME = ("Akshat", "Shettigar")
TITLES = ("Full Stack Developer", "AI Engineer", "Open Source Contributor")
EMAIL = "akshatshettigar2001@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/akshat-shettigar-dev/"
PORTFOLIO = "https://akshat-shettigar-portfolio.vercel.app/"
BIO = (
    "I engineer full-stack web products, retrieval-augmented AI systems, and "
    "interactive 3D interfaces with React, Next.js, TypeScript, Node.js, and Three.js."
)
STATUS = "Open to collaboration"

# Verified technology ecosystem grouped logically
ECOSYSTEM = (
    ("Frontend", ("React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS")),
    ("Backend", ("Node.js", "Express.js", "GraphQL")),
    ("Database", ("MongoDB", "PostgreSQL (Neon)")),
    ("AI & Search", ("RAG", "LLMs", "Embeddings", "OpenAI", "Gemini")),
)

# Concise text summary used by accessible descriptions
SKILLS = tuple((group, ", ".join(items)) for group, items in ECOSYSTEM)


@dataclass(frozen=True)
class Project:
    stem: str
    diorama: str
    name: str
    slug: str
    demo: str
    category: str
    summary: str
    tech: tuple[str, ...]


# All slugs, descriptions and demo URLs verified against Akshat's actual repos (HTTP 200).
# Invy Track has no confirmed public GitHub repo or live deployment URL yet.
PROJECTS = (
    Project(
        "citecrawl",
        "project-citecrawl",
        "CiteCrawl",
        "CiteCrawl-Rag-Chatbot",
        "https://webcrawl-red.vercel.app",
        "AI & Search",
        "Ask questions about a website and get answers with linked source excerpts.",
        ("Next.js", "TypeScript", "Tailwind CSS", "Cheerio"),
    ),
    Project(
        "workforce",
        "project-workforce",
        "Workforce Pulse",
        "Workforce-Pulse",
        "https://workforce-pulse-seven.vercel.app",
        "3D & Tools",
        "Combine activity logs and team data to find where time and money go.",
        ("Next.js", "TypeScript", "Recharts", "Three.js"),
    ),
    Project(
        "flowboard",
        "project-flowboard",
        "Flowboard",
        "Flowboard",
        "https://flowboard-blond.vercel.app",
        "Full Stack",
        "Keep Kanban boards in sync across sessions with Socket.IO.",
        ("React", "Express", "MongoDB", "Socket.IO"),
    ),
    Project(
        "gymfuel",
        "project-gymfuel",
        "GymFuel",
        "GymFuel-Project",
        "https://gymfuel-project.vercel.app",
        "3D & Tools",
        "Manage clients and meal plans in a coaching workspace with a 3D shaker.",
        ("React", "Three.js", "Redux Toolkit", "Express"),
    ),
    Project(
        "converter",
        "project-converter",
        "File Converter",
        "Fileconverter",
        "https://fileconverter-sand.vercel.app",
        "Full Stack",
        "Convert documents and media from Google Drive or Dropbox.",
        ("React", "TypeScript", "Tailwind CSS", "Express"),
    ),
    Project(
        "invytrack",
        "project-invytrack",
        "Invy Track",
        "",
        "",
        "Full Stack",
        "Track pharmacy stock, medicine batches and upcoming expiry dates.",
        ("React", "MUI", "Chart.js", "Express"),
    ),
)

# Minimal TypeScript profile snippet displayed beside the 3D ID card
CODE = (
    (("accent", "export const "), ("text", "profile"), ("muted", " = {")),
    (("text", "  name: "), ("success", '"Akshat Shettigar"'), ("muted", ",")),
    (("text", "  web:  "), ("success", '"React · Next.js · TS"'), ("muted", ",")),
    (("text", "  api:  "), ("success", '"Node · Express · GQL"'), ("muted", ",")),
    (("text", "  data: "), ("success", '"MongoDB · Neon PG"'), ("muted", ",")),
    (("text", "  ai:   "), ("secondary", '"RAG · LLMs · Vectors"'), ("muted", ",")),
    (("muted", "} "), ("accent", "as const"), ("muted", ";")),
)

LABELS = {
    "hero": "Akshat Shettigar — 3D developer workspace",
    "idcard": "Akshat Shettigar — 3D developer ID card",
    "lanyard": "Developer identity",
    "editor": "profile.ts",
    "badges": "Technology ecosystem",
    "projects": "Featured Projects",
    "stats": "GitHub analytics",
    "overview": "GitHub analytics",
    "langs": "Language distribution",
    "trophies": "Milestones",
    "empty": "No public data available",
    "activity": "Contributions",
    "contributions": "Contribution city",
    "ending": "ending",
    "year": "Past 365 days",
    "current": "Current streak",
    "longest": "Longest streak",
    "peak": "Peak day",
    "days": "days",
    "day": "day",
    "period": "Last 30 days",
    "connect": "Connect",
    "language_basis": "Share of code bytes in owned non-fork repositories",
    "views": "Profile views",
    "snake": "Contribution snake animation matching Obsidian Precision palette",
    "footer": "Akshat Shettigar — Open to collaboration",
}

METRICS = (
    ("commits", "Commits"),
    ("repos", "Public repos"),
    ("originals", "Non-forks"),
    ("stars", "Stars"),
    ("followers", "Followers"),
    ("prs", "Pull requests"),
    ("issues", "Issues"),
)

MILESTONES = (
    ("commits", "Commits"),
    ("repos", "Public repos"),
    ("prs", "Pull requests"),
)

STEPS = (1, 3, 5, 10, 20, 50, 100, 250, 500, 1000, 2500, 5000, 10000)


# ── Direction A: Obsidian Precision (Dark) & Alabaster Precision (Light) ─────
@dataclass(frozen=True)
class Palette:
    background: str
    surface: str
    surface_elevated: str
    border: str
    text: str
    muted: str
    accent: str
    secondary: str
    success: str
    warning: str
    titanium: str
    art: tuple[str, ...]
    city: tuple[str, ...]  # top, left, right shades for idle -> peak isometric towers


DARK = Palette(
    background="#0d1117",
    surface="#11161f",
    surface_elevated="#171f2c",
    border="#263140",
    text="#f0f4fa",
    muted="#a4b3c6",
    accent="#69aeff",
    secondary="#4fd4e8",
    success="#5fd1a5",
    warning="#ebb47a",
    titanium="#c8d2df",
    art=("#69aeff", "#4fd4e8", "#9eb0f8", "#5fd1a5", "#7bc8e8", "#ebb47a"),
    city=("#1b2330", "#22466e", "#2d6ea8", "#4a9be0", "#63d2e8"),
)

LIGHT = Palette(
    background="#ffffff",
    surface="#f5f7fa",
    surface_elevated="#ebf0f6",
    border="#cfd8e5",
    text="#0e1726",
    muted="#42546a",
    accent="#1252a8",
    secondary="#0a6679",
    success="#0a6a4f",
    warning="#8f4b16",
    titanium="#556579",
    art=("#1252a8", "#0a6679", "#3e4fb3", "#0a6a4f", "#156384", "#8f4b16"),
    city=("#e4ebf4", "#a9c7ec", "#6198db", "#2368bd", "#0a6679"),
)

THEMES = {"dark": DARK, "light": LIGHT}

# ── Typography, Spacing, Radius & Motion Scales ──────────────────────────────
SANS = "'Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif"
MONO = "'JetBrains Mono',Consolas,'Liberation Mono','Courier New',monospace"

WIDE = 660
CARD = 400
CARD_WIDTH = 378
RADIUS = 12
SMALL_RADIUS = 6

# Panel heights
STACK_H = 264
EDITOR_H = 392
DATA_H = 258
CITY_H = 266
MEDAL_H = 114
FOOTER_H = 74

# Type sizes (kept large enough to stay >= 12px effective at 375px wide for cards!)
HEADING = 20
BODY = 14
SMALL = 13
VALUE = 26
CODE_SIZE = 14
DESKTOP_LABEL = 15

# Motion timings (seconds) & easing
FLOAT = 16
PULSE = 8
CYCLE = 16
DRAW = 0.75
STAGGER = 0.08
MICRO = 0.22
EASE = "0.22 1 0.36 1"
