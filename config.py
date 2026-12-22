"""Profile copy, drawing scales, palettes and motion. All colors are sRGB."""

from dataclasses import dataclass

# Identity and rotating roles
USER = "Akshat685"
NAME = ("Akshat", "Shettigar")
TITLES = ("Full Stack Developer", "AI Engineer", "Open Source Contributor")
EMAIL = "akshatshettigar2001@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/akshat-shettigar-dev/"
BIO = "I build web apps with React and Node.js. My project CiteCrawl lets you ask questions about a website and follow the answers back to the source."
QUOTE = "First, solve the problem. Then, write the code."
SIGNOFF = "Always learning, always building."
STATUS = "Open to collaboration"
SKILLS = (
    ("TS", "TypeScript"),
    ("JS", "JavaScript"),
    ("atom", "React"),
    ("N", "Next.js"),
    ("hex", "Node.js"),
    ("leaf", "MongoDB"),
    ("wave", "Tailwind"),
    ("api", "GraphQL"),
    ("html", "HTML"),
    ("css", "CSS"),
    ("layers", "RAG"),
    ("spark", "LLMs"),
)
PROJECTS = (
    (
        "Workforce Pulse",
        "Workforce-Pulse",
        "Next.js, TypeScript, Tailwind CSS, Recharts, PapaParse",
    ),
    (
        "CiteCrawl · Chat with Website",
        "CiteCrawl-Rag-Chatbot",
        "Next.js, TypeScript, Cheerio, OpenAI SDK, Gemini API",
    ),
    (
        "File Converter",
        "Fileconverter",
        "React, TypeScript, Node.js, Express, Dropbox API, Google API",
    ),
    ("Flowboard", "Flowboard", "MongoDB, Express, React, Node.js, JavaScript"),
    ("GymFuel", "GymFuel-Project", "React, Three.js, Redux Toolkit, Express, MongoDB"),
    ("InvyTrack", "", "MongoDB, Express, React, Node.js"),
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
    "lanyard": "Developer ID",
    "editor": "stack.ts",
    "badges": "Tools & techniques",
    "projects": "Selected projects",
    "stats": "Public activity",
    "overview": "GitHub at a glance",
    "langs": "Top languages",
    "trophies": "Milestones",
    "empty": "No public data available",
    "activity": "Contributions",
    "contributions": "GitHub contributions",
    "ending": "ending",
    "year": "Past 365 days",
    "current": "Current streak",
    "longest": "Best streak",
    "days": "days",
    "day": "day",
    "period": "Last 30 days",
    "connect": "Let’s connect",
    "language_basis": "By bytes in non-fork repositories",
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
    ink: str = "#171d21"
    paper: str = "#fff6de"
    copper: str = "#ff773e"
    rust: str = "#ac381d"
    sea: str = "#53c6b1"


DARK = Palette(
    "#10171c",
    "#172127",
    "#36454a",
    "#fff7e8",
    "#b3c4c8",
    "#ff8958",
    "#69d9c1",
    "#f7cd7f",
)
LIGHT = Palette(
    "#fffaf0",
    "#f6f1e6",
    "#cdc8bb",
    "#15232a",
    "#485959",
    "#ad3512",
    "#006656",
    "#895200",
)
THEMES = {"dark": DARK, "light": LIGHT}

# Type, sizes, motion and spacing
SANS = "Arial,Helvetica,'Segoe UI',sans-serif"
MONO = "Consolas,'Liberation Mono','Courier New',monospace"
WIDE, CARD, RADIUS, PAD = 660, 400, 14, 22
HERO_H, PASS_H, TECH_H, INDEX_H, DATA_H, MEDAL_H = 304, 214, 166, 78, 262, 160
DISPLAY, ROLE, WIDE_TEXT, SECTION = 76, 23, 22, 32
CALENDAR_H = 328
HEADING, BODY, SMALL, VALUE, CODE_SIZE = 22, 17, 15, 23, 18
FLOAT, PULSE, CYCLE, DRAW, STAGGER, MICRO = 10, 7, 18, 0.65, 0.06, 0.24
EASE = "0.25 0.1 0.25 1"
