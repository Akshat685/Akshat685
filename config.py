"""Profile copy, drawing scales, palettes and motion. All colors are sRGB."""

from dataclasses import dataclass

# Identity and rotating roles
USER = "Akshat685"
NAME = ("Akshat", "Shettigar")
TITLES = ("Full Stack Developer", "AI Engineer", "Open Source Contributor")
EMAIL = "akshatshettigar2001@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/akshat-shettigar-dev/"
PORTFOLIO = "https://akshat-shettigar-portfolio.vercel.app/"
BIO = "I build web apps with React and Node.js, from search tools to dashboards for small teams."
STATUS = "Open to collaboration"
SKILLS = (
    ("Frontend", "React, Next.js, TypeScript, Tailwind CSS"),
    ("Backend", "Node.js, Express, MongoDB, GraphQL"),
    ("AI & search", "RAG, embeddings, language models"),
)


@dataclass(frozen=True)
class Project:
    stem: str
    name: str
    slug: str
    summary: tuple[str, str]
    tech: str


PROJECTS = (
    Project(
        "projects",
        "CiteCrawl",
        "CiteCrawl-Rag-Chatbot",
        ("Ask questions about a site and", "trace answers to the source text."),
        "Next.js  ·  TypeScript  ·  RAG",
    ),
    Project(
        "pulse",
        "Workforce Pulse",
        "Workforce-Pulse",
        ("See where teams spend time", "and what that work costs."),
        "Next.js  ·  Recharts  ·  TypeScript",
    ),
    Project(
        "flowboard",
        "Flowboard",
        "Flowboard",
        ("Organize tasks on Kanban boards", "that sync across sessions."),
        "React  ·  Express  ·  Socket.IO",
    ),
    Project(
        "gymfuel",
        "GymFuel",
        "GymFuel-Project",
        ("Plan meals and manage nutrition", "records for coaching clients."),
        "React  ·  Three.js  ·  MongoDB",
    ),
    Project(
        "converter",
        "File Converter",
        "Fileconverter",
        ("Convert files with Google Drive", "and Dropbox integrations."),
        "React  ·  TypeScript  ·  Node.js",
    ),
    Project(
        "invytrack",
        "Invy Track",
        "",
        ("Track medicine batches, expiry", "dates and pharmacy stock."),
        "React  ·  Node.js  ·  MongoDB",
    ),
)
# Syntax highlighting for the small TypeScript editor
CODE = (
    (("accent", "const "), ("text", "stack"), ("muted", " = {")),
    (("text", "  ui: "), ("success", '"React"'), ("muted", ",")),
    (("text", "  api: "), ("success", '"Node.js"'), ("muted", ",")),
    (("text", "  data: "), ("success", '"MongoDB"'), ("muted", ",")),
    (("muted", "} "), ("accent", "as const"), ("muted", ";")),
)
LABELS = {
    "lanyard": "Developer profile",
    "editor": "stack.ts",
    "badges": "Toolkit",
    "projects": "Selected work",
    "stats": "Repositories & activity",
    "overview": "GitHub activity",
    "langs": "Top languages",
    "trophies": "Milestones & contribution history",
    "empty": "No public data available",
    "activity": "Contributions",
    "contributions": "GitHub contributions",
    "ending": "ending",
    "year": "Past 365 days",
    "current": "Current streak",
    "longest": "Longest streak",
    "days": "days",
    "day": "day",
    "period": "Last 30 days",
    "connect": "Get in touch",
    "language_basis": "Share of code in non-fork repositories",
    "views": "Profile views",
    "snake": "Snake tracing my GitHub contribution calendar",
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


# Dark and light theme tokens
@dataclass(frozen=True)
class Palette:
    background: str
    surface: str
    border: str
    text: str
    muted: str
    accent: str
    success: str
    warning: str
    art: tuple[str, ...]
    sky: tuple[str, ...]
    hills: tuple[str, ...]
    sun: str


DARK = Palette(
    "#0d1117",
    "#121922",
    "#283342",
    "#f0f5fc",
    "#acbbcd",
    "#92c6ff",
    "#7ddac0",
    "#f1bd90",
    ("#84b9fa", "#66d4c1", "#ac9cf5", "#e7a384", "#83cfe2", "#a3cc91"),
    ("#0a1528", "#203f65", "#7196be", "#f8c3a5"),
    ("#536e92", "#385476", "#233e60", "#152b47", "#0d1c32", "#081426"),
    "#fff1d8",
)
LIGHT = Palette(
    "#ffffff",
    "#f8fafc",
    "#dbe2ec",
    "#122139",
    "#475b72",
    "#17539a",
    "#096250",
    "#90491b",
    ("#2364b0", "#087465", "#6448b6", "#a64f28", "#1a7696", "#447344"),
    ("#c1d9ee", "#d4e6f5", "#fff1da", "#ffceaa"),
    ("#b5c3d1", "#8ca6bf", "#6083a5", "#3b5e83", "#284865", "#183857"),
    "#fffcdf",
)
THEMES = {"dark": DARK, "light": LIGHT}

SANS = "'Segoe UI',-apple-system,BlinkMacSystemFont,Arial,sans-serif"
MONO = "Consolas,'Liberation Mono','Courier New',monospace"
DISPLAY = "Georgia,'Times New Roman',serif"
WIDE, CARD, RADIUS, PAD = 660, 400, 10, 23
HERO_H, PROJECT_H, DATA_H, PASS_H = 195, 162, 225, 195
CALENDAR_H, TECH_H, MEDAL_H = 155, 126, 90
CARD_WIDTH = 378
DESKTOP_LABEL = 16
NAME_SIZE, ROLE, WIDE_TEXT, SECTION = 44, 22, 22, 29
HEADING, BODY, SMALL, VALUE, CODE_SIZE = 21, 15, 14, 24, 16
FLOAT, PULSE, CYCLE, DRAW, STAGGER, MICRO = 16, 9, 18, 0.65, 0.06, 0.24
EASE = "0.25 0.1 0.25 1"
