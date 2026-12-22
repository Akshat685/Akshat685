"""Self-contained SVG artwork. Coordinates are in card or wide-panel units."""

from math import cos, pi, sin
from datetime import date, timedelta
from pathlib import Path
import re
from xml.sax.saxutils import escape

import config as c
from config import Palette
from github_data import Snapshot


# Shared lettering, gradients, frames and motion
def clean(value: object) -> str:
    """Escape dynamic text and remove XML-invalid control characters."""
    return escape(
        re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]", "", str(value))
    )


def text(
    x: float,
    y: float,
    value: object,
    size: int = c.BODY,
    tone: str = "text",
    weight: int = 400,
    anchor: str = "start",
    mono: bool = False,
    tracking: float = 0,
) -> str:
    """Draw one label in a named color."""
    attrs = f'font-size="{size}" class="{tone}{" mono" if mono else ""}"'
    if weight != 400:
        attrs += f' font-weight="{weight}"'
    if anchor != "start":
        attrs += f' text-anchor="{anchor}"'
    if tracking:
        attrs += f' letter-spacing="{tracking}"'
    return f'<text x="{x}" y="{y}" {attrs}>{clean(value)}</text>'


def rule(x: int, y: int, width: int, p: Palette) -> str:
    return f'<path d="M{x} {y}h{width}" stroke="{p.border}"/>'


def draw(delay: float = 0) -> str:
    """Draw a short decorative stroke once. Underlying paths are complete."""
    return (
        f'<animate attributeName="stroke-dashoffset" from="1" to="0" begin="{delay:.2f}s" '
        f'dur="{c.DRAW}s" calcMode="spline" keySplines="{c.EASE}" fill="freeze"/>'
    )


def frame(
    p: Palette, w: int, h: int, title: str, desc: str, body: str, css: str = ""
) -> str:
    """Common frame, semantics and static alternative to motion."""
    colors = "".join(f".{key}{{fill:{color}}}" for key, color in vars(p).items())
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="title desc">
<title id="title">{clean(title)}</title><desc id="desc">{clean(desc)}</desc>
<style>text{{font-family:{c.SANS}}}.mono{{font-family:{c.MONO}}}{colors}
.still{{display:none}}{css}
@media(prefers-reduced-motion:reduce){{*{{animation:none!important}}.motion{{display:none}}.still{{display:inline}}}}</style>
<rect x="1" y="1" width="{w - 2}" height="{h - 2}" rx="{c.RADIUS}" fill="{p.background}" stroke="{p.border}"/>
{body}
</svg>
"""


def mark(x: int, y: int, p: Palette) -> str:
    """Three stacked chevrons repeated from the illustration."""
    return (
        f'<g transform="translate({x} {y})" fill="none" stroke="{p.accent}" '
        'stroke-width="3.5" stroke-linejoin="round">'
        '<path d="M0 0l11 -5 11 5 -11 5Z M0 6l11 5 11 -5 M0 12l11 5 11 -5"/></g>'
    )


# Hero illustration: an exploded stack with etched traces and registration guides
def stack(p: Palette) -> str:
    """Build the three plates from one rounded isometric outline."""
    board = "M-116 -5L-9 -60Q0 -65 9 -60L116 -5Q126 0 116 5L9 60Q0 65 -9 60L-116 5Q-126 0 -116 -5Z"
    guide = "".join(
        f'<path d="M{x - 5} {y}h10m-5 -5v10"/>'
        for x in (-123, 123)
        for y in (-119, 119)
    )
    pins = "".join(
        f'<path d="M{x} {round(56 - x * 0.51, 2)}v7"/>' for x in range(20, 80, 6)
    )
    vias = "".join(
        f'<ellipse cx="{x}" cy="{y}" rx="4" ry="2.2"/>'
        for x, y in ((-100, 0), (100, 0), (0, -51), (0, 51))
    )
    layers = []
    for i, (dy, top, side, edge) in enumerate(
        (
            (49, p.ink, p.ink, p.sea),
            (0, p.sea, p.ink, p.ink),
            (-51, "url(#copper)", p.rust, p.ink),
        )
    ):
        detail = (
            f'<g stroke="{p.paper}" stroke-width="2">{pins}</g>'
            f'<path d="M-98 15l38 20" stroke="{edge}" stroke-width="3"/>'
        )
        if i == 2:
            detail += f"""<path d="M-29 -15L-55 0 -29 15M29 -15L55 0 29 15M-10 27L10 -27"
                stroke="{p.ink}" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
                <use href="#plate" transform="scale(.91)" fill="none" stroke="{p.paper}" stroke-opacity=".65"/>"""
        else:
            detail += f"""<path d="M-95 -4l78 40h34l78 -40M-98 4l81 41h34l81 -41"
                stroke="{edge}" fill="none" stroke-width="1.6"/>
                <path d="M-11 57l-35 -18" stroke="{p.copper}" stroke-width="4"/>"""
        layers.append(f"""<g transform="translate(0 {dy})"><g class="{"lift" if i == 2 else "board"}">
          <use href="#plate" y="11" fill="{side}" stroke="{edge}" stroke-width="1.5"/>
          <path d="M-121 0v11L0 73 121 11V0" fill="{side}" stroke="{edge}"/>
          <use href="#plate" fill="{top}" stroke="{edge}" stroke-width="2"/>
          <g fill="{edge}">{vias}</g>{detail}</g></g>""")
    return f"""<defs>
      <linearGradient id="copper" x2=".8" y2="1"><stop stop-color="{p.paper}"/>
      <stop offset=".34" stop-color="{p.copper}"/><stop offset="1" stop-color="{p.accent}"/></linearGradient>
      <path id="plate" d="{board}"/>
      <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle r="1.1" cx="2" cy="2" fill="{p.muted}"/></pattern>
    </defs>
    <g transform="translate(508 149)">
      <rect x="-135" y="-126" width="270" height="256" fill="url(#dots)" opacity=".28"/>
      <g stroke="{p.muted}" fill="none">{guide}
      <path d="M-121 -84V85M121 -84V85M0 -132V135" stroke-dasharray="3 5"/></g>
      {"".join(layers)}
    </g>"""


# SMIL job titles. A complete base frame also works in viewers without SMIL.
def roles() -> str:
    """Type one title at a time and hold it for most of the cycle."""
    lines = []
    n = len(c.TITLES)
    cell = c.ROLE * 0.605
    for i, label in enumerate(c.TITLES):
        # End the previous title before the next one starts. Wrap to the first.
        start = ((i or n) - 0.2) / n
        end = (i + 0.8) / n
        width = round(len(label) * cell + 3, 2)
        base = width if i == 0 else 0
        frames = [(0, base), (end - c.MICRO / c.CYCLE, width), (end, 0), (start, 0)]
        for j in range(1, len(label) + 1):
            frames.append((start + 0.19 * j / (n * len(label)), round(j * cell + 2, 2)))
        frames.append((1, base))
        frames.sort()
        keys = ";".join(f"{t:.5f}" for t, _ in frames)
        widths = ";".join(str(v) for _, v in frames)
        timing = (
            f'keyTimes="{keys}" values="{widths}" dur="{c.CYCLE}s" '
            'repeatCount="indefinite" calcMode="discrete"'
        )
        lines.append(
            f'<clipPath id="r{i}"><rect width="{base}" height="38">'
            f'<animate attributeName="width" {timing}/></rect></clipPath>'
            f'<g clip-path="url(#r{i})">{text(0, 26, label, c.ROLE, "accent", 700, mono=True)}</g>'
        )
    return (
        f'<g transform="translate(27 235)"><g class="motion">{"".join(lines)}</g>'
        f'<g class="still">{text(0, 26, c.TITLES[0], c.ROLE, "accent", 700, mono=True)}</g></g>'
    )


def banner(p: Palette) -> str:
    """Name, role and three-layer signature."""
    body = (
        mark(29, 37, p)
        + text(65, 51, "@" + c.USER, c.WIDE_TEXT, "muted", 700, mono=True)
        + text(24, 137, c.NAME[0], c.DISPLAY, weight=700, tracking=-4)
        + text(24, 209, c.NAME[1], c.DISPLAY, weight=700, tracking=-4)
        + roles()
        + stack(p)
    )
    css = f"@keyframes hover{{50%{{transform:translateY(-5px)}}}}.lift{{animation:hover {c.FLOAT}s ease-in-out infinite}}"
    return frame(p, c.WIDE, c.HERO_H, " ".join(c.NAME), " · ".join(c.TITLES), body, css)


# Developer pass and animated source editor
def id_card(p: Palette) -> str:
    """Use the existing portrait only once, without any external image requests."""
    face = Path(__file__).with_name("char_face_b64.txt").read_text().strip()
    bars = "".join(
        f'<rect x="{i * 4}" width="{1 + (i * 7 % 11) % 3}" height="19"/>'
        for i in range(23)
    )
    body = f"""<clipPath id="portrait"><circle cx="76" cy="111" r="53"/></clipPath>
    <circle cx="76" cy="111" r="53" fill="{p.copper}"/>
    <image x="-1" y="51" width="198" height="176" clip-path="url(#portrait)" href="data:image/png;base64,{face}"/>
    <g fill="{p.muted}" transform="translate(286 20)">{bars}</g>
    <path stroke="{p.border}" d="M19 172H381" stroke-dasharray="5 4"/>
    <circle class="pulse" cx="29" cy="193" r="5" fill="{p.success}"/>"""
    body += (
        text(
            c.PAD,
            36,
            c.LABELS["lanyard"].upper(),
            c.SMALL,
            "accent",
            700,
            mono=True,
            tracking=1.5,
        )
        + text(149, 94, " ".join(c.NAME), c.HEADING, weight=700)
        + text(149, 120, c.TITLES[0], c.BODY, "muted")
        + text(149, 147, "@" + c.USER, c.BODY, "accent", 700, mono=True)
        + text(44, 198, c.STATUS, c.SMALL, "success", 700)
    )
    css = f"@keyframes breathe{{50%{{opacity:.55}}}}.pulse{{animation:breathe {c.PULSE}s ease-in-out infinite}}"
    return frame(
        p,
        c.CARD,
        c.PASS_H,
        c.LABELS["lanyard"],
        " ".join(c.NAME) + " · " + c.STATUS,
        body,
        css,
    )


def code_editor(p: Palette) -> str:
    """Highlight a short TypeScript snippet using the profile's stack."""
    body = "".join(
        f'<circle cx="{27 + i * 17}" cy="26" r="5" fill="{color}"/>'
        for i, color in enumerate((p.accent, p.warning, p.success))
    )
    body += text(
        200, 32, c.LABELS["editor"], c.BODY, "muted", 700, "middle", True
    ) + rule(1, 51, 398, p)
    for i, parts in enumerate(c.CODE):
        y = 81 + 26 * i
        body += text(32, y, i + 1, c.SMALL, "muted", anchor="end", mono=True)
        tokens = "".join(
            f'<tspan class="{tone}">{clean(value)}</tspan>' for tone, value in parts
        )
        body += f'<text x="55" y="{y}" font-size="{c.CODE_SIZE}" class="mono" xml:space="preserve">{tokens}</text>'
    body += f'<rect class="cursor" x="180" y="170" width="8" height="18" fill="{p.accent}"/>'
    css = f"@keyframes cursor{{50%{{opacity:.24}}}}.cursor{{animation:cursor {c.PULSE}s ease-in-out infinite}}"
    return frame(
        p,
        c.CARD,
        c.PASS_H,
        c.LABELS["editor"],
        " ".join("".join(v for _, v in line) for line in c.CODE),
        body,
        css,
    )


# Technology badges and project section
def icon(key: str, p: Palette) -> str:
    """Small line drawings on a common 24-unit grid."""
    if key in ("TS", "JS", "N"):
        return text(
            12, 19, key, c.WIDE_TEXT, "accent", 700, "middle", True, tracking=-1
        )
    if key == "atom":
        return '<circle cx="12" cy="12" r="2" class="accent"/>' + "".join(
            f'<ellipse cx="12" cy="12" rx="12" ry="4.5" transform="rotate({a} 12 12)" '
            f'stroke="{p.accent}" stroke-width="1.7" fill="none"/>'
            for a in (0, 60, 120)
        )
    paths = {
        "hex": "M12 1 22 7V18L12 23 2 18V7Z M8 16V8L16 16V8",
        "leaf": "M12 23V10 M12 21Q0 14 12 1Q24 14 12 21",
        "wave": "M1 11Q6 3 12 8T23 6 M1 18Q6 10 12 15T23 13",
        "api": "M12 1 22 7V18L12 23 2 18V7Z M12 1 22 18H2Z",
        "html": "M8 5 1 12 8 19M16 5 23 12 16 19M14 3 10 21",
        "css": "M2 2H22L19 20 12 23 5 20Z M7 7H17L16 16 12 18 9 16M10 12H16",
        "layers": "M1 6 12 1 23 6 12 11Z M1 12l11 5 11 -5M1 18l11 5 11 -5",
        "spark": "M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z",
    }
    return f'<path d="{paths[key]}" stroke="{p.accent}" stroke-width="2" fill="none" stroke-linejoin="round"/>'


def tech_badges(p: Palette) -> str:
    """A ruled matrix keeps badges large on narrow displays."""
    body = ""
    for i, (key, label) in enumerate(c.SKILLS):
        x, y = 13 + i % 4 * 162, 27 + i // 4 * 56
        body += f'<g transform="translate({x} {y - 12})">{icon(key, p)}</g>'
        body += text(x + 32, y + 8, label, c.WIDE_TEXT, weight=700, tracking=-0.6)
        if i % 4 == 0 and i:
            body += rule(14, y - 28, 632, p)
    return frame(
        p, c.WIDE, c.TECH_H, c.LABELS["badges"], ", ".join(t for _, t in c.SKILLS), body
    )


def project_index(p: Palette) -> str:
    """An illustrated divider above the clickable Markdown list."""
    body = f"""<path d="M23 24h18l6 7h22v27H23Z" fill="{p.accent}"/>
    <path d="M24 57l6 -20h45l-6 20Z" stroke="{p.background}" stroke-width="2" fill="{p.success}"/>"""
    body += text(94, 50, c.LABELS["projects"], c.SECTION, weight=700, tracking=-1)
    body += "".join(
        f'<path d="M{x} 52l12 -26" stroke="{p.accent}" stroke-width="4"/>'
        for x in range(444, 552, 12)
    )
    body += text(
        632, 50, f"{len(c.PROJECTS):02}", c.SECTION, "accent", 700, "end", True
    )
    return frame(
        p,
        c.WIDE,
        c.INDEX_H,
        c.LABELS["projects"],
        ", ".join(row[0] for row in c.PROJECTS),
        body,
    )


# Public data cards
def heading(p: Palette, key: str) -> str:
    return (
        mark(c.PAD, 26, p)
        + text(59, 40, c.LABELS[key], c.HEADING, weight=700)
        + rule(20, 59, 360, p)
    )


def stats_card(p: Palette, data: Snapshot) -> str:
    """Show exact counts. Keep zero distinct from missing data."""
    body = heading(p, "stats")
    details = []
    for i, (key, label) in enumerate(c.METRICS):
        if i == 0:
            x, y = c.PAD, 93
            body += text(x, y, label, c.HEADING, weight=700)
            body += rule(20, 110, 360, p)
        else:
            x, y = c.PAD + (i - 1) % 2 * 192, 148 + (i - 1) // 2 * 43
            body += text(x, y, label, c.BODY, "muted")
        value = f"{data[key]:,}" if data else "—"
        body += text(
            378 if not i else x + 160,
            y,
            value,
            c.SECTION if not i else c.VALUE,
            "accent" if not i else "text",
            700,
            "end",
            True,
        )
        details.append(f"{label} {value}")
    return frame(
        p,
        c.CARD,
        c.DATA_H,
        c.LABELS["stats"],
        ", ".join(details) if data else c.LABELS["empty"],
        body,
    )


def languages_card(p: Palette, data: Snapshot) -> str:
    """Top five shares of all measured language bytes, with a common scale."""
    languages = data.get("languages", {})
    total = sum(languages.values())
    body = heading(p, "langs")
    details = []
    if not total:
        body += text(200, 155, c.LABELS["empty"], c.BODY, "muted", anchor="middle")
    for i, (label, size) in enumerate(
        sorted(languages.items(), key=lambda row: (-row[1], row[0]))[:5]
    ):
        y = 89 + 33 * i
        share = size / total
        value = f"{share:.1%}" if share >= 0.0005 else "<0.1%"
        details.append(f"{label} {value}")
        body += text(
            c.PAD,
            y,
            label if len(label) <= 26 else label[:25] + "…",
            c.BODY,
            weight=700,
        )
        body += text(378, y, value, c.BODY, "muted", 700, "end", True)
        color = p.accent if not i else p.success
        body += (
            f'<path d="M22 {y + 8}h356" stroke="{p.border}" stroke-width="4"/>'
            f'<path d="M22 {y + 8}h{356 * share:.2f}" stroke="{color}" stroke-width="4" '
            f'pathLength="1" stroke-dasharray="1">{draw(i * c.STAGGER)}</path>'
        )
    body += text(c.PAD, 249, c.LABELS["language_basis"], c.SMALL, "muted")
    return frame(
        p,
        c.CARD,
        c.DATA_H,
        c.LABELS["langs"],
        ", ".join(details) or c.LABELS["empty"],
        body,
    )


def trophies(p: Palette, data: Snapshot) -> str:
    """Award a stamp only for thresholds actually reached. No inferred grades."""
    points = []
    for i in range(48):
        angle = pi * i / 24
        r = 45 if i % 2 == 0 else 40
        points.append(f"{r * cos(angle):.2f},{r * sin(angle):.2f}")
    body = (
        f'<defs><g id="seal"><polygon points="{" ".join(points)}" fill="{p.surface}" '
        f'stroke="{p.accent}" stroke-width="2"/><circle r="35" stroke="{p.accent}" '
        'stroke-dasharray="2 3" fill="none"/></g></defs>'
    )
    details = []
    for i, (key, label) in enumerate(c.MILESTONES):
        x = 110 + 220 * i
        step = max((s for s in c.STEPS if s <= data.get(key, 0)), default=0)
        if i:
            body += f'<path d="M{x - 110} 26v108" stroke="{p.border}" stroke-dasharray="4 5"/>'
        if step:
            body += f'<use href="#seal" x="{x}" y="61"/>'
        value = f"{step}+" if step else "—"
        body += text(x, 69, value, c.WIDE_TEXT, "accent", 700, "middle", True)
        body += text(x, 139, label, c.WIDE_TEXT, weight=700, anchor="middle")
        details.append(f"{label} {value}")
    return frame(p, c.WIDE, c.MEDAL_H, c.LABELS["trophies"], ", ".join(details), body)


def contributions(p: Palette, data: Snapshot) -> str:
    """Daily bars and consecutive active days in the trailing year."""
    title = c.LABELS["contributions"]
    if not data:
        empty = c.LABELS["empty"]
        body = text(c.WIDE // 2, 80, empty, c.WIDE_TEXT, "muted", anchor="middle")
        return frame(p, c.WIDE, c.MEDAL_H, title, empty, body)
    end = date.fromisoformat(data["end"])
    days = data["daily"]
    body, details = "", []
    for i, key in enumerate(("total", "current", "longest")):
        label = c.LABELS["year" if i == 0 else key]
        n = data[key]
        value = f"{n:,}" if not i else f"{n} {c.LABELS['day' if n == 1 else 'days']}"
        x = c.PAD + 213 * i
        body += text(x, 43, label, c.WIDE_TEXT, "muted")
        body += text(x, 86, value, c.SECTION, "accent" if i == 1 else "text", 700)
        details.append(f"{label} {value}")
    body += rule(c.PAD, 113, 616, p)
    body += text(c.PAD, 152, c.LABELS["period"], c.WIDE_TEXT, weight=700)
    body += text(638, 152, f"{sum(days):,}", c.WIDE_TEXT, "success", 700, "end", True)
    peak = max(days) or 1
    for i, n in enumerate(days):
        x = 25 + 20.5 * i
        h = max(4, round(84 * n / peak, 2))
        color = p.border if not n else p.accent if n == peak else p.success
        body += f'<rect x="{x}" y="{270 - h:.2f}" width="14" height="{h}" rx="3" fill="{color}"/>'
    body += text(
        c.PAD,
        306,
        (end - timedelta(days=29)).isoformat(),
        c.WIDE_TEXT,
        "muted",
        mono=True,
    )
    body += text(
        638, 306, end.isoformat(), c.WIDE_TEXT, "muted", anchor="end", mono=True
    )
    details.append(
        f"{c.LABELS['period']} {c.LABELS['ending']} {end.isoformat()} · {sum(days)}"
    )
    return frame(p, c.WIDE, c.CALENDAR_H, title, " · ".join(details), body)


def render(p: Palette, data: Snapshot, calendar: Snapshot) -> dict[str, str]:
    """Stable asset stems shared with the README and preview."""
    return {
        "banner": banner(p),
        "lanyard": id_card(p),
        "editor": code_editor(p),
        "badges": tech_badges(p),
        "projects": project_index(p),
        "stats": stats_card(p, data),
        "langs": languages_card(p, data),
        "trophies": trophies(p, data),
        "contributions": contributions(p, calendar),
    }
