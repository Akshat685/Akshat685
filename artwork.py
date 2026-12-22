"""Self-contained SVG artwork. Coordinates are in card or wide-panel units."""

from math import cos, pi, sin
from datetime import date
from pathlib import Path
import re
from xml.sax.saxutils import escape

import config as c
from config import Palette
from landscape import panorama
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
    p: Palette,
    w: int,
    h: int,
    title: str,
    desc: str,
    body: str,
    css: str = "",
    *,
    panel: bool = True,
) -> str:
    """Common frame, semantics and static alternative to motion."""
    colors = "".join(
        f".{key}{{fill:{color}}}"
        for key, color in vars(p).items()
        if isinstance(color, str)
    )
    box = (
        f'<rect x="5" y="5" width="{w - 10}" height="{h - 10}" rx="{c.RADIUS}" fill="{p.surface}" stroke="{p.border}"/>'
        if panel
        else ""
    )
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="title desc">
<title id="title">{clean(title)}</title><desc id="desc">{clean(desc)}</desc>
<style>text{{font-family:{c.SANS}}}.mono{{font-family:{c.MONO}}}{colors}
.display{{font-family:{c.DISPLAY}}}.still{{display:none}}{css}
@media(prefers-reduced-motion:reduce){{*{{animation:none!important}}.motion{{display:none}}.still{{display:inline}}}}</style>
{box}
{body}
</svg>
"""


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
            f'<g clip-path="url(#r{i})">{text(0, 26, label, c.ROLE, "accent", 400, mono=True)}</g>'
        )
    return (
        f'<g transform="translate(32 97)"><g class="motion">{"".join(lines)}</g>'
        f'<g class="still">{text(0, 26, c.TITLES[0], c.ROLE, "accent", 400, mono=True)}</g></g>'
    )


def banner(p: Palette) -> str:
    """A single introduction with the name set against quiet sky."""
    name = " ".join(c.NAME)
    body = (
        f'<defs><clipPath id="vista"><path d="M10 0H650Q660 0 660 10V185Q660 195 650 195H10Q0 195 0 185V10Q0 0 10 0Z"/></clipPath></defs>'
        f'<g clip-path="url(#vista)">{panorama(p)}</g>'
        f'<text x="31" y="89" font-size="{c.NAME_SIZE}" class="text display" letter-spacing="-1.6">{clean(name)}</text>'
        + roles()
    )
    css = f"""@keyframes tide{{50%{{opacity:.25;transform:translateX(4px)}}}}
    @keyframes stars{{50%{{opacity:.48}}}}
    .water{{animation:tide {c.FLOAT}s ease-in-out infinite}}.lift{{animation:stars {c.PULSE}s ease-in-out infinite}}"""
    return frame(
        p, c.WIDE, c.HERO_H, name, " · ".join(c.TITLES), body, css, panel=False
    )


def engraving(stem: str) -> str:
    """Each project has a distinct line drawing on a 120-unit square."""
    paths = []
    if stem == "projects":  # globe and tilted meridians
        for i in range(0, 90, 9):
            radius = round(49 * cos(i * pi / 180), 2)
            paths.append(f'<ellipse rx="{radius}" ry="49"/>')
        for i in range(-75, 76, 15):
            y = round(49 * sin(i * pi / 180), 2)
            width = round(49 * cos(i * pi / 180), 2)
            paths.append(f'<path d="M-{width} {y}h{2 * width:.2f}"/>')
        paths.append(
            '<ellipse rx="63" ry="16" transform="rotate(-20)" stroke-width="1.6"/>'
        )
    elif stem == "pulse":
        for i in range(24):
            d = (
                f"M-65 {12 + i} C-27 {12 + i} -38 {-45 + i * 3} -13 {-41 + i * 3} "
                f"S14 {62 - i * 3} 34 {28 - i * 3} Q51 {-8 - i} 76 {-6 - i}"
            )
            paths.append(f'<path d="{d}"/>')
    elif stem == "flowboard":
        for i in range(13):
            paths.append(
                f'<rect x="-39" y="-28" width="78" height="56" rx="6" transform="translate({i * 2 - 12} {i * 4 - 24}) skewX(-18)"/>'
            )
    elif stem == "gymfuel":
        for i in range(30):
            angle = i * pi / 15
            x, y = round(cos(angle) * 29, 2), round(sin(angle) * 29, 2)
            paths.append(
                f'<ellipse cx="{x}" cy="{y}" rx="26" ry="13" transform="rotate({i * 12 + 25} {x} {y})"/>'
            )
    elif stem == "converter":
        for i in range(20):
            paths.append(
                f'<path d="M-56 {i * 4 - 38}C-7 {i * 4 - 38} -10 {38 - i * 4} 53 {38 - i * 4}"/>'
            )
            paths.append(
                f'<path d="M-56 {i * 4 - 38}Q-42 {i * 2} -13 {i * 2 - 21}T53 {38 - i * 4}" opacity=".45"/>'
            )
    else:
        for i in range(18):
            paths.append(f'<ellipse cy="{i * 4 - 34}" rx="42" ry="16"/>')
    angle = {
        "projects": -21,
        "pulse": -8,
        "flowboard": -12,
        "gymfuel": 0,
        "converter": -28,
        "invytrack": -25,
    }[stem]
    return f'<g transform="translate(330 80) scale(.81) rotate({angle})" fill="none" stroke-width="1.15">{"".join(paths)}</g>'


def project_card(p: Palette, project: c.Project, i: int) -> str:
    """Clickable project artwork with the action provided by the enclosing README link."""
    tone = p.art[i]
    body = f"""<defs>
    <radialGradient id="wash"><stop stop-color="{tone}" stop-opacity=".16"/><stop offset="1" stop-color="{tone}" stop-opacity="0"/></radialGradient>
    <clipPath id="area"><rect x="6" y="6" width="388" height="150" rx="9"/></clipPath>
    </defs><g clip-path="url(#area)">
    <circle cx="350" cy="76" r="109" fill="url(#wash)"/>
    <g stroke="{tone}" opacity=".8">{engraving(project.stem)}</g></g>"""
    arrow = (
        f'<tspan dx="9" font-size="{c.BODY}" font-family="Segoe UI Symbol, sans-serif" fill="{tone}">↗</tspan>'
        if project.slug
        else ""
    )
    body += f'<text x="25" y="43" class="text" font-size="{c.HEADING}" font-weight="600" letter-spacing="-.45">{clean(project.name)}{arrow}</text>'
    for j, line in enumerate(project.summary):
        body += text(25, 74 + j * 21, line, c.BODY, "muted")
    body += f'<text x="25" y="133" fill="{tone}" font-size="{c.SMALL}" font-weight="600">{clean(project.tech)}</text>'
    return frame(
        p,
        c.CARD,
        c.PROJECT_H,
        project.name,
        " ".join((*project.summary, project.tech)),
        body,
    )


def tech_badges(p: Palette) -> str:
    """Align categories with the same left margin as the rest of the page."""
    icons = (
        "M1 2h24v20H1ZM1 8h24M6 5h2M10 5h2",
        "M1 2h24v8H1ZM1 14h24v8H1ZM5 6h3M5 18h3",
        "M5 7L14 2 24 8 19 20 5 18Z M5 7L19 20M14 2L5 18M24 8L5 18",
    )
    body = ""
    for i, ((label, items), icon) in enumerate(zip(c.SKILLS, icons)):
        y = 26 + i * 40
        if i:
            body += rule(12, y - 26, 636, p)
        body += f'<path transform="translate(14 {y - 16}) scale(.84)" d="{icon}" fill="none" stroke="{p.accent}" stroke-width="1.8" stroke-linejoin="round"/>'
        body += text(54, y, label, c.WIDE_TEXT, weight=600, tracking=-0.5)
        body += text(196, y, items, c.WIDE_TEXT, "muted", tracking=-0.4)
    return frame(
        p,
        c.WIDE,
        c.TECH_H,
        c.LABELS["badges"],
        " · ".join(s for _, s in c.SKILLS),
        body,
        css=f"@media(min-width:550px){{text{{font-size:{c.DESKTOP_LABEL}px}}}}",
        panel=False,
    )


def id_card(p: Palette) -> str:
    """A portrait and contact details for the expandable profile."""
    face = Path(__file__).with_name("char_face_b64.txt").read_text().strip()
    body = f"""<clipPath id="portrait"><circle cx="82" cy="97" r="52"/></clipPath>
    <circle cx="82" cy="97" r="52" fill="{p.border}"/>
    <image x="5" y="37" width="194" height="172" clip-path="url(#portrait)" href="data:image/png;base64,{face}"/>"""
    body += text(154, 75, " ".join(c.NAME), c.HEADING, weight=600)
    body += text(154, 101, c.TITLES[0], c.BODY, "muted")
    body += text(154, 131, "@" + c.USER, c.BODY, "accent", mono=True)
    return frame(
        p,
        c.CARD,
        c.PASS_H,
        c.LABELS["lanyard"],
        " ".join(c.NAME) + " · " + c.TITLES[0],
        body,
    )


def code_editor(p: Palette) -> str:
    body = text(24, 36, c.LABELS["editor"], c.SMALL, "muted", mono=True) + rule(
        6, 49, 388, p
    )
    for i, parts in enumerate(c.CODE):
        tokens = "".join(
            f'<tspan class="{tone}">{clean(value)}</tspan>' for tone, value in parts
        )
        y = 76 + i * 22
        body += text(33, y, i + 1, c.SMALL, "muted", anchor="end", mono=True)
        body += f'<text x="54" y="{y}" font-size="{c.CODE_SIZE}" class="mono" xml:space="preserve">{tokens}</text>'
    body += f'<rect class="cursor" x="166" y="151" width="2" height="16" fill="{p.accent}"/>'
    css = f"@keyframes cursor{{50%{{opacity:.2}}}}.cursor{{animation:cursor {c.PULSE}s ease-in-out infinite}}"
    return frame(
        p,
        c.CARD,
        c.PASS_H,
        c.LABELS["editor"],
        " ".join("".join(t for _, t in line) for line in c.CODE),
        body,
        css,
    )


def stats_card(p: Palette, data: Snapshot) -> str:
    """All counts stay in the accessible description, with five primary rows."""
    body = text(25, 40, c.LABELS["stats"], c.HEADING, weight=600, tracking=-0.4)
    items = [(label, f"{data[key]:,}" if data else "—") for key, label in c.METRICS]
    for i, index in enumerate((0, 1, 2, 5, 3)):
        label, value = items[index]
        y = 78 + i * 29
        body += text(25, y, label, c.BODY, "muted")
        body += text(374, y, value, c.BODY, "text", 600, "end", True)
        if i < 4:
            body += rule(25, y + 9, 349, p)
    return frame(
        p,
        c.CARD,
        c.DATA_H,
        c.LABELS["stats"],
        ", ".join(f"{k} {v}" for k, v in items),
        body,
    )


def languages_card(p: Palette, data: Snapshot) -> str:
    languages = data.get("languages", {})
    total = sum(languages.values())
    body = text(25, 40, c.LABELS["langs"], c.HEADING, weight=600, tracking=-0.4)
    if not total:
        body += text(25, 114, c.LABELS["empty"], c.BODY, "muted")
    details = []
    for i, (label, n) in enumerate(
        sorted(languages.items(), key=lambda pair: (-pair[1], pair[0]))[:5]
    ):
        share = n / total
        value = f"{share:.1%}" if share >= 0.0005 else "<0.1%"
        details.append(f"{label} {value}")
        y = 78 + i * 29
        body += text(
            25, y, label if len(label) <= 17 else label[:15] + "…", c.BODY, "muted"
        )
        body += text(374, y, value, c.BODY, "text", 600, "end", True)
        width = round(142 * share, 2)
        body += f'<path d="M159 {y - 5}h142" stroke="{p.border}" stroke-width="5" stroke-linecap="round"/>'
        body += f'<path d="M159 {y - 5}h{width}" stroke="{p.art[i]}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1">{draw(i * c.STAGGER)}</path>'
    return frame(
        p,
        c.CARD,
        c.DATA_H,
        c.LABELS["langs"],
        ", ".join(details) or c.LABELS["empty"],
        body,
    )


def trophies(p: Palette, data: Snapshot) -> str:
    """Display earned thresholds as a compact text strip."""
    body, details = "", []
    for i, (key, label) in enumerate(c.MILESTONES):
        x = 110 + 220 * i
        step = max((s for s in c.STEPS if s <= data.get(key, 0)), default=0)
        value = f"{step}+" if step else "—"
        body += text(x, 36, value, c.SECTION, "accent", 600, "middle")
        body += text(x, 68, label, c.WIDE_TEXT, "muted", anchor="middle")
        details.append(f"{label} {value}")
    return frame(
        p,
        c.WIDE,
        c.MEDAL_H,
        c.LABELS["trophies"],
        ", ".join(details),
        body,
        panel=False,
    )


def contributions(p: Palette, data: Snapshot) -> str:
    """Show current and longest runs alongside a compact 30-day histogram."""
    title = c.LABELS["contributions"]
    if not data:
        empty = c.LABELS["empty"]
        return frame(
            p,
            c.WIDE,
            c.MEDAL_H,
            title,
            empty,
            text(24, 50, empty, c.WIDE_TEXT, "muted"),
        )
    end = date.fromisoformat(data["end"])
    days = data["daily"]
    body, details = "", []
    for i, key in enumerate(("total", "current", "longest")):
        n = data[key]
        label = c.LABELS["year" if not i else key]
        value = f"{n:,}" if not i else f"{n} {c.LABELS['day' if n == 1 else 'days']}"
        x = 26 + 212 * i
        body += text(x, 35, label, c.WIDE_TEXT, "muted")
        body += text(x, 68, value, c.SECTION, "text", 600)
        details.append(f"{label} {value}")
    body += rule(26, 85, 608, p)
    body += text(26, 125, c.LABELS["period"], c.WIDE_TEXT, "muted")
    body += text(636, 125, sum(days), c.WIDE_TEXT, weight=600, anchor="end")
    peak = max(days) or 1
    for i, n in enumerate(days):
        h = round(40 * n / peak, 2) if n else 2
        body += f'<rect x="{191 + 13 * i}" y="{137 - h:.2f}" width="8" height="{h}" rx="1" fill="{p.accent if n else p.border}"/>'
    details.append(
        f"{c.LABELS['period']} {c.LABELS['ending']} {end.isoformat()} · {sum(days)}"
    )
    return frame(
        p,
        c.WIDE,
        c.CALENDAR_H,
        title,
        " · ".join(details),
        body,
        css=f"@media(min-width:550px){{text.muted{{font-size:{c.DESKTOP_LABEL}px}}}}",
    )


def render(p: Palette, data: Snapshot, calendar: Snapshot) -> dict[str, str]:
    return {
        "banner": banner(p),
        "lanyard": id_card(p),
        "editor": code_editor(p),
        "badges": tech_badges(p),
        **{
            project.stem: project_card(p, project, i)
            for i, project in enumerate(c.PROJECTS)
        },
        "stats": stats_card(p, data),
        "langs": languages_card(p, data),
        "trophies": trophies(p, data),
        "contributions": contributions(p, calendar),
    }
