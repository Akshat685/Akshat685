"""Render the portfolio UI as linked, self-contained images for GitHub Markdown."""

from base64 import b64encode
from pathlib import Path

import config as c
from artwork import frame, text

DIRECTORY = "assets/projects"

# Widths are percentages of the README. Each row shares a 1000-unit viewBox.
FILTERS = {
    "All": ("all", 6),
    "AI & Search": ("ai-search", 12),
    "Full Stack": ("full-stack", 11),
    "3D & Tools": ("3d-tools", 11),
}
FOOTER = {"repo": 10, "live": 8, "preview": 32, "private": 18}


def heading(p: c.Palette) -> tuple[int, int, str, str]:
    body = (
        text(8, 19, "03 / SELECTED WORK", 12, "accent", 500, mono=True)
        + text(8, 65, c.LABELS["projects"], 32, weight=600, tracking=-1)
        + '<g class="wide">'
        + text(8, 95, "Select a screenshot to try the app, or use the links below", 14, "muted")
        + text(8, 116, "to explore the code and 3D preview.", 14, "muted")
        + '</g>'
    )
    css = ("@media(max-width:340px){.heading .wide{display:none}.heading .mono{font-size:23px}"
           ".heading .text{font-size:54px;transform:translateY(37px)}}")
    return 600, 132, body, css


def pill(p: c.Palette, label: str, width: int, selected: bool) -> tuple[int, int, str, str]:
    stroke = p.accent if selected else p.border
    bg = p.surface_elevated if selected else p.background
    tone = "text" if selected else "muted"
    compact = {"All": "All", "AI & Search": "AI", "Full Stack": "Stack", "3D & Tools": "3D"}
    body = (
        f'<rect x="1" y="87" width="{width - 9}" height="32" rx="16" '
        f'fill="{bg}" stroke="{stroke}" stroke-width="1.2"/>'
        + text(width / 2 - 3.5, 108, label, 13, tone, 500, "middle", cls="wide")
        + text(width / 2 - 3.5, 100, compact[label], 23, tone, 500, "middle", cls="compact")
    )
    css = (f"@media(max-width:{width * .61:.1f}px){{"
           f".pill{width} .wide{{display:none}}.pill{width} .compact{{display:inline}}"
           f".pill{width} rect{{y:68px;height:48px;rx:24px}}}}")
    return width, 132, f'<g class="pill{width}">{body}</g>', css


def card(p: c.Palette, project: c.Project, accent: str, avif: bytes) -> tuple[int, int, str, str]:
    # SVGs loaded via <img> cannot fetch external screenshots.
    image = b64encode(avif).decode("ascii")
    body = (
        f'<defs><clipPath id="screen-{project.stem}"><rect x="9" y="1" width="482" height="302" rx="12"/></clipPath></defs>'
        f'<rect x="8.7" y=".7" width="482.6" height="432.6" rx="12" fill="{p.surface}" '
        f'stroke="{p.border}" stroke-width="1.4"/>'
        f'<image x="9" y="1" width="482" height="271" clip-path="url(#screen-{project.stem})" '
        f'preserveAspectRatio="xMidYMin slice" href="data:image/avif;base64,{image}"/>'
        f'<path class="wide" d="M9 272H491" stroke="{p.border}"/>'
        '<g class="wide">'
        + text(26, 304, project.name, 18, weight=700, tracking=-0.35)
        + f'<path d="M461 303l10-10m-9 0h9v9" fill="none" stroke="{accent}" stroke-width="1.5"/>'
        + text(26, 332, project.summary, 13, "muted")
    )
    x = 26
    for tag in project.tech:
        width = 16 + len(tag) * 7
        body += (
            f'<rect x="{x}" y="346" width="{width}" height="23" rx="5" fill="{p.surface_elevated}"/>'
            + text(x + width / 2, 362, tag, 11.5, "muted", 500, "middle", mono=True)
        )
        x += width + 6
    body += (
        '</g><g class="compact">'
        + text(26, 279, project.name, 32, weight=700)
        + text(26, 318, " · ".join(project.tech[:2]), 23, "muted", mono=True)
        + text(26, 355, " · ".join(project.tech[2:]), 23, "muted", mono=True)
        + '</g>'
    )
    css = "@media(max-width:305px){.wide{display:none}.compact{display:inline}clipPath rect{height:230px}}"
    return 500, 380, body, css


def action(p: c.Palette, key: str) -> tuple[int, int, str, str]:
    labels = {"repo": "Repo", "live": "Live", "preview": "3D preview", "private": "Private / in progress"}
    icons = {
        "repo": "M5 14v-2c-4 1-3-2-5-2m11 4v-3c0-1-.4-1.5-1-2 4-.5 5-4 3-6l-.2-3-3 1H6L3 0l-.2 3c-2 2-1 5.5 3 6-.6.5-1 1-1 2",
        "live": "M7 2H2v11h11V8M9 0h6v6M15 0 7 8",
        "preview": "M1 4 8 0l7 4v8l-7 4-7-4zM1 4l7 4 7-4M8 8v8",
    }
    x = 26 if key in ("repo", "private") else 4
    icon = ""
    if key in icons:
        icon = (f'<path transform="translate({x} 13) scale(.9)" d="{icons[key]}" stroke="{p.accent}" '
                'stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4" fill="none"/>')
        x += 21
    label = labels[key]
    offset = {"repo": 0, "private": 0, "live": 100, "preview": 180}[key]
    # Each linked slice shows its part of the same rounded card background.
    body = (
        f'<rect x="{8.7 - offset}" y="-380" width="482.6" height="432.6" rx="12" '
        f'fill="{p.surface}" stroke="{p.border}" stroke-width="1.4"/>'
        + icon + text(x, 25, label, 13, "muted" if key == "private" else "accent", 500)
    )
    width = FOOTER[key] * 10
    css = f"@media(max-width:{width * .61:.1f}px){{.{key} text{{font-size:19px;transform:translateY(4px)}}}}"
    if key == "private":
        css = ""
    return width, 54, body, css


def sprite(p: c.Palette, parts: dict[str, tuple[int, int, str, str]]) -> str:
    """Share one HTTP response across separately linked README images via SVG views."""
    y = 0
    body = []
    styles = {".compact{display:none}": None}
    for key, (width, height, content, css) in parts.items():
        body.append(f'<view id="{key}" viewBox="0 {y} {width} {height}"/>')
        # Clip each part so the card backgrounds never spill into neighboring views.
        body.append(f'<svg class="{key}" y="{y}" width="{width}" height="{height}" overflow="hidden">{content}</svg>')
        styles[css] = None
        y += height
    return frame(p, max(part[0] for part in parts.values()), y, c.LABELS["projects"],
                 ", ".join(parts), "\n".join(body), "".join(styles), panel=False, responsive=True)


def render(root: Path) -> dict[str, str]:
    assets = {}
    for theme, p in c.THEMES.items():
        suffix = "-light" if theme == "light" else ""
        parts = {"heading": heading(p)}
        for label, (stem, percent) in FILTERS.items():
            for selected in (False, True):
                key = stem + ("-active" if selected else "")
                parts[key] = pill(p, label, percent * 10, selected)
        for key in FOOTER:
            parts[key] = action(p, key)
        assets[f"{DIRECTORY}/controls{suffix}.svg"] = sprite(p, parts)
        cards = {}
        for project, accent in zip(c.PROJECTS, p.art, strict=True):
            avif = (root / DIRECTORY / f"{project.stem}-app.avif").read_bytes()
            cards[project.stem] = card(p, project, accent, avif)
        assets[f"{DIRECTORY}/cards{suffix}.svg"] = sprite(p, cards)
    return assets
