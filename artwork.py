"""Self-contained Obsidian Precision vector artwork driven by live GitHub snapshots.

Generates:
- stack.svg          Layered technology architecture with animated signal flows
- editor.svg         Refined TypeScript profile editor paired beside the 3D ID card
- stats.svg          Animated radial milestone progress rings + real metric ledger
- langs.svg          Animated donut language ring + ranked byte-share bars
- contributions.svg  Real-data 365-day isometric contribution city + streak metrics
- trophies.svg       Architectural geometric milestone medallions
- footer.svg         Minimal animated horizon closing bar with AS monogram
"""

from datetime import date, timedelta
from math import cos, pi, sin
import re
from xml.sax.saxutils import escape

import config as c
from config import Palette
from github_data import Snapshot


def clean(value: object) -> str:
    """Escape dynamic text and strip XML-invalid control characters."""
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
    cls: str = "",
) -> str:
    classes = " ".join(part for part in (tone, "mono" if mono else "", cls) if part)
    attrs = f'font-size="{size}" class="{classes}"'
    if weight != 400:
        attrs += f' font-weight="{weight}"'
    if anchor != "start":
        attrs += f' text-anchor="{anchor}"'
    if tracking:
        attrs += f' letter-spacing="{tracking}"'
    return f'<text x="{x:.1f}" y="{y:.1f}" {attrs}>{clean(value)}</text>'


def monogram_svg(x: float, y: float, size: float, p: Palette) -> str:
    """Architectural AS geometric monogram matching the 3D studio renders."""
    s = size / 100
    return (
        f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})" '
        f'fill="none" stroke-linecap="round" stroke-linejoin="round">'
        f'<path d="M-38 -22V-38H-20 M20 38H38V22" stroke="{p.titanium}" stroke-opacity=".35" stroke-width="5"/>'
        f'<path d="M-28 24L-9 -24L9 24" stroke="{p.text}" stroke-width="7.5"/>'
        f'<path d="M-20 6H14" stroke="{p.accent}" stroke-width="6.5"/>'
        f'<path d="M30 -17C16 -28 4 -14 15 -3L25 6C36 17 22 29 8 19" stroke="{p.text}" stroke-width="6.5"/>'
        f"</g>"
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
    responsive: bool = False,
) -> str:
    colors = "".join(
        f".{k}{{fill:{v}}}" for k, v in vars(p).items() if isinstance(v, str)
    )
    box = (
        f'<rect x="1.5" y="1.5" width="{w - 3}" height="{h - 3}" rx="{c.RADIUS}" '
        f'fill="{p.surface}" stroke="{p.border}" stroke-width="1.25"/>'
        if panel
        else ""
    )
    dimensions = "" if responsive else f'width="{w}" height="{h}" '
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" {dimensions}'
        f'viewBox="0 0 {w} {h}" role="img" aria-labelledby="title desc">\n'
        f'<title id="title">{clean(title)}</title><desc id="desc">{clean(desc)}</desc>\n'
        f"<style>text{{font-family:{c.SANS}}}.mono{{font-family:{c.MONO}}}{colors}\n"
        f".still{{display:none}}{css}\n"
        f"@media(prefers-reduced-motion:reduce){{*{{animation:none!important}}.motion{{display:none}}.still{{display:inline}}}}</style>\n"
        f"{box}\n{body}\n</svg>\n"
    )


def _shade_hex(hex_color: str, factor: float) -> str:
    """Multiply RGB channels safely to produce top/left/right isometric shading."""
    r = max(0, min(255, round(int(hex_color[1:3], 16) * factor)))
    g = max(0, min(255, round(int(hex_color[3:5], 16) * factor)))
    b = max(0, min(255, round(int(hex_color[5:7], 16) * factor)))
    return f"#{r:02x}{g:02x}{b:02x}"


def _tech_icon(name: str, color: str) -> str:
    """Crisp 16x16 geometric monoline icon per verified technology."""
    n = name.lower()
    if "react" in n:
        return (
            f'<circle cx="8" cy="8" r="1.6" fill="{color}"/>'
            f'<ellipse cx="8" cy="8" rx="6.4" ry="2.6" fill="none" stroke="{color}" stroke-width="1.2"/>'
            f'<ellipse cx="8" cy="8" rx="6.4" ry="2.6" fill="none" stroke="{color}" stroke-width="1.2" transform="rotate(60 8 8)"/>'
            f'<ellipse cx="8" cy="8" rx="6.4" ry="2.6" fill="none" stroke="{color}" stroke-width="1.2" transform="rotate(-60 8 8)"/>'
        )
    if "next" in n:
        return (
            f'<circle cx="8" cy="8" r="6.2" fill="none" stroke="{color}" stroke-width="1.3"/>'
            f'<path d="M5.5 11V5l5.8 7" fill="none" stroke="{color}" stroke-width="1.3" stroke-linecap="round"/>'
            f'<path d="M10.5 5v3.5" fill="none" stroke="{color}" stroke-width="1.3" stroke-linecap="round"/>'
        )
    if "typescript" in n or "javascript" in n:
        tag = "TS" if "type" in n else "JS"
        return (
            f'<rect x="1.5" y="1.5" width="13" height="13" rx="2.5" fill="none" stroke="{color}" stroke-width="1.3"/>'
            f'<text x="8" y="11" font-size="6.4" font-weight="700" text-anchor="middle" fill="{color}" class="mono">{tag}</text>'
        )
    if "tailwind" in n:
        return f'<path d="M2 9.2c1.2-2.2 2.8-2.6 4.8-1.1 1.4 1.1 2.6.8 3.6-1M5.5 11.4c1.2-2.2 2.8-2.6 4.8-1.1 1.4 1.1 2.6.8 3.6-1" fill="none" stroke="{color}" stroke-width="1.4" stroke-linecap="round"/>'
    if "node" in n or "graphql" in n:
        return (
            f'<polygon points="8,1.5 13.8,4.8 13.8,11.2 8,14.5 2.2,11.2 2.2,4.8" fill="none" stroke="{color}" stroke-width="1.3"/>'
            + (
                f'<circle cx="8" cy="8" r="1.8" fill="{color}"/>'
                if "node" in n
                else f'<polygon points="8,3.6 12,10.5 4,10.5" fill="none" stroke="{color}" stroke-width="1.1"/>'
            )
        )
    if "express" in n:
        return f'<path d="M2.5 5.2h11M2.5 8h7.5M2.5 10.8h11" fill="none" stroke="{color}" stroke-width="1.4" stroke-linecap="round"/>'
    if "mongo" in n:
        return f'<path d="M8 2c3.2 3.2 4.2 6.8 0 11.5C3.8 8.8 4.8 5.2 8 2Z" fill="none" stroke="{color}" stroke-width="1.3"/><path d="M8 5v9" stroke="{color}" stroke-width="1.1"/>'
    if "postgres" in n:
        return f'<path d="M3 4.2C3 2.8 13 2.8 13 4.2v7.6c0 1.4-10 1.4-10 0Z M3 4.2c0 1.4 10 1.4 10 0 M3 8c0 1.4 10 1.4 10 0" fill="none" stroke="{color}" stroke-width="1.2"/>'
    if "rag" in n:
        return f'<circle cx="4" cy="4.5" r="1.7" fill="{color}"/><circle cx="12" cy="4.5" r="1.7" fill="none" stroke="{color}" stroke-width="1.2"/><circle cx="8" cy="12" r="2" fill="{color}"/><path d="M5.4 5.8L7 10.2M10.6 5.8L9 10.2M5.7 4.5h4.6" stroke="{color}" stroke-width="1.1"/>'
    if "embed" in n:
        return f'<path d="M3 12V8M6.3 12V4M9.7 12V6.5M13 12V3" stroke="{color}" stroke-width="1.8" stroke-linecap="round"/>'
    return f'<path d="M8 2l1.6 4.4L14 8l-4.4 1.6L8 14l-1.6-4.4L2 8l4.4-1.6Z" fill="none" stroke="{color}" stroke-width="1.3" stroke-linejoin="round"/>'


def stack_architecture(p: Palette) -> str:
    """Layered system architecture diagram with dynamic-width chips & aligned signal traces."""
    accent_map = (p.accent, p.secondary, p.success, p.warning)
    w, h = c.WIDE, 304
    body = []
    # Vertical bus traces centered cleanly behind the chip column (always covered by rows!)
    for bx, col, delay in ((265, p.accent, 0), (410, p.secondary, 1.4), (555, p.success, 2.8)):
        body.append(
            f'<path d="M{bx} 56V256" stroke="{p.border}" stroke-width="1.4" stroke-dasharray="3 4"/>'
        )
        body.append(
            f'<circle class="motion" cx="{bx}" cy="56" r="3.4" fill="{col}">'
            f'<animate attributeName="cy" values="56;256" dur="4.2s" begin="{delay}s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="4.2s" begin="{delay}s" repeatCount="indefinite"/>'
            f"</circle>"
        )

    for gi, (group, items) in enumerate(c.ECOSYSTEM):
        col = accent_map[gi]
        y = 18 + gi * 70
        body.append(
            f'<rect x="16" y="{y}" width="{w - 32}" height="56" rx="9" '
            f'fill="{p.surface_elevated}" stroke="{p.border}" stroke-width="1"/>'
        )
        body.append(
            f'<rect x="16" y="{y + 12}" width="3.5" height="32" rx="1.75" fill="{col}"/>'
        )
        body.append(
            text(32, y + 34, group, 20, "text", 600, tracking=-0.4, cls="desktop-sm")
        )
        # Dynamic proportional chip widths so long labels like "Embeddings" NEVER clip or overflow!
        chip_start = 166
        avail = w - 190
        gap = 8
        short_labels = [
            it.replace("Tailwind CSS", "Tailwind")
            .replace("JavaScript", "JS")
            .replace("TypeScript", "TS")
            .replace("Express.js", "Express")
            for it in items
        ]
        # Estimate pixel width per chip conservatively for monospace 12px + 16x16 icon + padding
        raw_widths = [max(68.0, 34.0 + len(lbl) * 7.6) for lbl in short_labels]
        total_raw = sum(raw_widths) + gap * (len(items) - 1)
        # If there is spare room, distribute gently so 2/3-item rows balance across the architectural grid
        scale = min(1.0, (avail - gap * (len(items) - 1)) / sum(raw_widths)) if total_raw > avail else 1.0
        widths = [rw * scale for rw in raw_widths]
        if total_raw < avail and len(items) <= 3:
            extra = (avail - total_raw) / len(items)
            widths = [rw + extra for rw in widths]
        elif total_raw < avail:
            extra = (avail - total_raw) / len(items)
            widths = [rw + extra for rw in widths]

        cx = float(chip_start)
        for full_name, short_name, cw in zip(items, short_labels, widths):
            body.append(
                f'<rect x="{cx:.1f}" y="{y + 11}" width="{cw:.1f}" height="34" rx="6" '
                f'fill="{p.surface}" stroke="{p.border}" stroke-width="0.9"/>'
            )
            body.append(
                f'<g transform="translate({cx + 7:.1f} {y + 20})">{_tech_icon(full_name, col)}</g>'
            )
            body.append(
                f'<text x="{cx + 27:.1f}" y="{y + 33}" font-size="13" class="text mono desktop-chip" '
                f'font-weight="500">{clean(short_name)}</text>'
            )
            cx += cw + gap

    css = (
        "@media(max-width:549px){.desktop-sm{font-size:16px}.desktop-chip{font-size:11px}}"
        "@media(min-width:550px){.desktop-sm{font-size:15.5px}.desktop-chip{font-size:11.5px}}"
    )
    desc = " · ".join(f"{g}: {', '.join(items)}" for g, items in c.ECOSYSTEM)
    return frame(p, w, h, c.LABELS["badges"], desc, "".join(body), css)


def code_editor(p: Palette) -> str:
    """Refined IDE window paired cleanly beside the 3D Developer ID Card."""
    h = c.EDITOR_H
    body = [
        # Top window chrome strip
        f'<rect x="1.5" y="1.5" width="{c.CARD - 3}" height="46" rx="11" fill="{p.surface_elevated}"/>',
        f'<rect x="1.5" y="32" width="{c.CARD - 3}" height="16" fill="{p.surface_elevated}"/>',
        f'<path d="M1.5 48H{c.CARD - 1.5}" stroke="{p.border}"/>',
        # Minimal obsidian-edition dots
        f'<circle cx="26" cy="25" r="5" fill="{p.border}"/>',
        f'<circle cx="44" cy="25" r="5" fill="{p.accent}"/>',
        f'<circle cx="62" cy="25" r="5" fill="{p.secondary}"/>',
        text(84, 30, c.LABELS["editor"], 14, "muted", 500, mono=True),
        text(376, 30, "TS", 13, "accent", 600, "end", mono=True),
        # Highlighted active line band centered directly on line 05 ("data")
        f'<rect x="10" y="199" width="{c.CARD - 20}" height="28" rx="4" fill="{p.accent}" fill-opacity=".09"/>',
    ]
    for i, parts in enumerate(c.CODE):
        y = 92 + i * 32
        body.append(text(38, y, f"{i + 1:02d}", 13, "muted", anchor="end", mono=True))
        tokens = "".join(
            f'<tspan class="{tone}">{clean(val)}</tspan>' for tone, val in parts
        )
        body.append(
            f'<text x="54" y="{y}" font-size="{c.CODE_SIZE}" class="mono" xml:space="preserve">{tokens}</text>'
        )
    # Subtle blinking caret
    body.append(
        f'<rect class="cursor" x="150" y="271" width="2.4" height="17" rx="1" fill="{p.accent}"/>'
    )
    # Quiet footer status bar inside editor
    body.append(f'<path d="M1.5 {h - 46}H{c.CARD - 1.5}" stroke="{p.border}"/>')
    body.append(f'<circle cx="24" cy="{h - 23}" r="4" fill="{p.success}"/>')
    body.append(text(36, h - 18, c.STATUS, 13, "muted", mono=True))
    body.append(text(376, h - 18, "UTF-8 · LF", 13, "muted", anchor="end", mono=True))

    css = f"@keyframes cursor{{50%{{opacity:.15}}}}.cursor{{animation:cursor 1.4s ease-in-out infinite}}"
    desc = " ".join("".join(t for _, t in row) for row in c.CODE)
    return frame(p, c.CARD, h, c.LABELS["editor"], desc, "".join(body), css)


def stats_card(p: Palette, data: Snapshot) -> str:
    """Animated radial progress rings toward real milestone thresholds + metric ledger."""
    w, h = c.CARD, c.DATA_H
    body = [
        text(24, 34, c.LABELS["stats"], c.HEADING, weight=600, tracking=-0.4),
        text(376, 33, "@" + c.USER, 13, "accent", 500, "end", mono=True),
    ]

    commits = data.get("commits", 0) if data else 0
    repos = data.get("repos", 0) if data else 0
    originals = data.get("originals", 0) if data else 0
    prs = data.get("prs", 0) if data else 0

    next_commit = next((s for s in c.STEPS if s > commits), c.STEPS[-1])
    next_pr = next((s for s in c.STEPS if s > prs), c.STEPS[-1])
    rings = [
        ("Commits", commits, next_commit, f"{commits:,}", p.accent),
        ("Non-forks", originals, max(1, repos), f"{originals}/{repos}", p.secondary),
        ("PRs", prs, next_pr, f"{prs:,}", p.success),
    ]
    r = 28
    circ = 2 * pi * r
    for i, (label, val, goal, display, col) in enumerate(rings):
        cx = 76 + i * 124
        cy = 90
        ratio = max(0.0, min(1.0, val / goal)) if data else 0.0
        target_offset = round(circ * (1 - ratio), 2)
        body.append(
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{p.border}" stroke-width="5.5"/>'
        )
        body.append(
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{col}" stroke-width="5.5" '
            f'stroke-linecap="round" transform="rotate(-90 {cx} {cy})" '
            f'stroke-dasharray="{circ:.2f}" stroke-dashoffset="{target_offset}">'
            f'<animate attributeName="stroke-dashoffset" from="{circ:.2f}" to="{target_offset}" '
            f'begin="{i * 0.12:.2f}s" dur="0.9s" calcMode="spline" keySplines="{c.EASE}" fill="freeze"/>'
            f"</circle>"
        )
        body.append(
            text(cx, cy + 5, display if data else "—", 15, "text", 600, "middle", True)
        )
        body.append(text(cx, cy + 48, label, 13, "muted", 500, "middle"))

    # Bottom crisp 4-cell real metric ledger
    body.append(f'<path d="M24 156H{w - 24}" stroke="{p.border}"/>')
    ledger = [
        ("Public repos", data["repos"] if data else None),
        ("Stars", data["stars"] if data else None),
        ("Followers", data["followers"] if data else None),
        ("Issues", data["issues"] if data else None),
    ]
    for i, (lbl, val) in enumerate(ledger):
        col_x = 24 if i % 2 == 0 else 210
        row_y = 192 if i < 2 else 228
        body.append(text(col_x, row_y, lbl, 14, "muted"))
        body.append(
            text(
                col_x + 166,
                row_y,
                f"{val:,}" if val is not None else "—",
                16,
                "text",
                600,
                "end",
                True,
            )
        )

    items = [
        f"{label} {data[key]:,}" if data else f"{label} —"
        for key, label in c.METRICS
    ]
    return frame(p, w, h, c.LABELS["stats"], ", ".join(items), "".join(body))


def languages_card(p: Palette, data: Snapshot) -> str:
    """Animated SVG donut ring + staggered horizontal byte-share bars."""
    w, h = c.CARD, c.DATA_H
    languages = data.get("languages", {})
    total = sum(languages.values())
    body = [
        text(24, 34, c.LABELS["langs"], c.HEADING, weight=600, tracking=-0.4),
        text(376, 33, "bytes", 13, "muted", 500, "end", mono=True),
    ]
    if not total:
        body.append(text(24, 130, c.LABELS["empty"], c.BODY, "muted"))
        return frame(p, w, h, c.LABELS["langs"], c.LABELS["empty"], "".join(body))

    top = sorted(languages.items(), key=lambda pair: (-pair[1], pair[0]))[:5]
    # Animated segmented donut ring (left side)
    cx, cy, r = 82, 134, 48
    circ = 2 * pi * r
    offset_acc = 0.0
    body.append(
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{p.border}" stroke-width="11"/>'
    )
    details = []
    for i, (label, n) in enumerate(top):
        share = n / total
        seg = share * circ
        gap = 2.0 if seg > 4 else 0.0
        dash = max(0.0, seg - gap)
        body.append(
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{p.art[i]}" stroke-width="11" '
            f'transform="rotate(-90 {cx} {cy})" stroke-dasharray="{dash:.2f} {circ:.2f}" '
            f'stroke-dashoffset="{-offset_acc:.2f}">'
            f'<animate attributeName="stroke-dasharray" from="0 {circ:.2f}" to="{dash:.2f} {circ:.2f}" '
            f'begin="{i * 0.09:.2f}s" dur="0.75s" calcMode="spline" keySplines="{c.EASE}" fill="freeze"/>'
            f"</circle>"
        )
        offset_acc += seg
        pct = f"{share:.1%}" if share >= 0.0005 else "<0.1%"
        details.append(f"{label} {pct}")

    body.append(text(cx, cy + 4, f"{len(languages)}", 22, "text", 600, "middle", True))
    body.append(text(cx, cy + 21, "langs", 12, "muted", 400, "middle"))

    # Ranked horizontal bars (right side)
    for i, (label, n) in enumerate(top):
        share = n / total
        pct = f"{share:.1%}" if share >= 0.0005 else "<0.1%"
        y = 74 + i * 33
        short = label if len(label) <= 13 else label[:12] + "…"
        bar_max = 198
        bw = max(3.0, round(bar_max * share, 2))
        body.append(text(158, y, short, 13, "muted", 500))
        body.append(text(376, y, pct, 13, "text", 600, "end", True))
        body.append(
            f'<rect x="158" y="{y + 6}" width="{bar_max}" height="5" rx="2.5" fill="{p.border}"/>'
        )
        body.append(
            f'<rect x="158" y="{y + 6}" width="{bw}" height="5" rx="2.5" fill="{p.art[i]}">'
            f'<animate attributeName="width" from="0" to="{bw}" begin="{i * c.STAGGER:.2f}s" '
            f'dur="{c.DRAW}s" calcMode="spline" keySplines="{c.EASE}" fill="freeze"/>'
            f"</rect>"
        )

    body.append(
        text(24, 240, c.LABELS["language_basis"], 12, "muted", 400)
    )
    return frame(p, w, h, c.LABELS["langs"], ", ".join(details), "".join(body))


def _city_columns(projected: dict[int, float]) -> tuple[dict[int, float], float]:
    """Keep active towers in separate hover columns, close to their projected positions."""
    order = sorted(projected, key=projected.get)
    gap = min(11.0, 546 / max(1, len(order)))
    # Pack from both sides and average to avoid pushing a cluster in one direction.
    left, right = {}, {}
    edge = 48.0
    for i in order:
        left[i] = max(edge, projected[i])
        edge = left[i] + gap
    edge = 594.0
    for i in reversed(order):
        right[i] = min(edge, projected[i])
        edge = right[i] - gap
    centers = {}
    for rank, i in enumerate(order):
        lo = 48 + rank * gap
        hi = 594 - (len(order) - 1 - rank) * gap
        centers[i] = round(max(lo, min(hi, (left[i] + right[i]) / 2)), 2)
    return centers, gap


def contribution_city(p: Palette, data: Snapshot) -> str:
    """True real-data 365-day isometric contribution skyline (zero fabricated buildings)."""
    w, h = c.WIDE, c.CITY_H
    if not data:
        return frame(
            p,
            w,
            96,
            c.LABELS["contributions"],
            c.LABELS["empty"],
            text(24, 54, c.LABELS["empty"], 18, "muted"),
        )

    days: list[int] = data.get("days") or ([0] * (365 - len(data["daily"])) + data["daily"])
    peak = max(days)
    end_date = date.fromisoformat(data["end"])

    # Locate exact Peak day & Latest active day for always-visible GitHub date labels (no hover needed!)
    start_date = end_date - timedelta(days=len(days) - 1)
    peak_dt = start_date + timedelta(days=days.index(peak))
    active_indices = [i for i, v in enumerate(days) if v > 0]
    latest_idx = active_indices[-1] if active_indices else len(days) - 1
    latest_dt = start_date + timedelta(days=latest_idx)
    latest_val = days[latest_idx]

    # Header KPI row (including exact dates right under Peak & Latest!)
    kpis = [
        (c.LABELS["year"], f'{data["total"]:,}', f"ending {end_date.strftime('%b %d')}"),
        (
            c.LABELS["current"],
            f'{data["current"]} {c.LABELS["day" if data["current"] == 1 else "days"]}',
            f"latest {latest_dt.strftime('%b %d')} ({latest_val})",
        ),
        (
            c.LABELS["longest"],
            f'{data["longest"]} {c.LABELS["day" if data["longest"] == 1 else "days"]}',
            "past 365 days",
        ),
        (c.LABELS["peak"], f"{peak}", peak_dt.strftime("%b %d, %Y")),
    ]
    body = []
    for i, (label, val, sub) in enumerate(kpis):
        kx = 24 + i * 160
        body.append(text(kx, 26, label, 12.5, "muted", 500))
        body.append(
            text(kx, 52, val, 22, "accent" if i == 0 else "text", 600, mono=True)
        )
        body.append(text(kx, 66, sub, 10.5, "muted", 400, mono=True))
    body.append(f'<path d="M24 76H{w - 24}" stroke="{p.border}"/>')

    # The last 364 days fill 52 weeks. The oldest day precedes the first full week.
    col_x, col_y = 9.75, 1.52
    row_x, row_y = -11.4, 7.6
    # Center the 52x7 grid comfortably inside [30..630] x [120..240]
    ox = 116.0
    oy = 98.0

    centers, gap = _city_columns({
        i: ox + ((i - 1) // 7) * col_x + ((i - 1) % 7) * row_x
        for i in active_indices
    })
    # Each named SVG view is an independently hoverable image in the README.
    # Keep the labels and metrics intact above and below the sliced skyline.
    views = ['<view id="metrics" viewBox="0 0 660 78"/>']
    cursor = 0
    for idx, x in centers.items():
        if x - gap / 2 > cursor + .05:
            views.append(f'<view id="space-{idx}" viewBox="{cursor:.3f} 78 {x - gap / 2 - cursor:.3f} 160"/>')
        dt = start_date + timedelta(days=idx)
        views.append(f'<view id="day-{dt}" viewBox="{x - gap / 2:.3f} 78 {gap:.3f} 160"/>')
        cursor = x + gap / 2
    views.append(f'<view id="edge" viewBox="{cursor:.3f} 78 {w - cursor:.3f} 160"/>')
    views.append('<view id="legend" viewBox="0 238 660 28"/>')
    body.extend(views)

    def color_for(count: int) -> str:
        if count == 0:
            return p.city[0]
        frac = count / peak
        if frac < 0.2:
            return p.city[1]
        if frac < 0.45:
            return p.city[2]
        if frac < 0.75:
            return p.city[3]
        return p.city[4]

    # Subtle architectural plinth under city
    p_corners = [
        (ox - col_x, oy - col_y + 10),
        (ox + 52 * col_x, oy + 52 * col_y + 10),
        (ox + 52 * col_x + 7 * row_x, oy + 52 * col_y + 7 * row_y + 10),
        (ox - col_x + 7 * row_x, oy - col_y + 7 * row_y + 10),
    ]
    pts_str = " ".join(f"{x:.1f},{y:.1f}" for x, y in p_corners)
    body.append(
        f'<polygon points="{pts_str}" fill="{p.surface_elevated}" stroke="{p.border}" stroke-width="0.9"/>'
    )

    # Back-to-front draw order: increasing row (0..6), increasing col (0..51)
    towers = []
    buildings = []
    for row in range(7):
        for col in range(-1 if row == 6 else 0, 52):
            idx = col * 7 + row + 1
            val = days[idx]
            day_dt = start_date + timedelta(days=idx)
            day_label = f"{day_dt.strftime('%a, %b')} {day_dt.day}, {day_dt.year}"
            unit = "contribution" if val == 1 else "contributions"
            bx = centers.get(idx, ox + col * col_x + row * row_x)
            by = oy + (bx - ox - row * row_x) * col_y / col_x + row * row_y
            th = 2.0 if val == 0 else min(by - 81, 5.0 + (val / peak) ** 0.78 * 48.0)
            top_c = color_for(val)
            left_c = _shade_hex(top_c, 0.72)
            right_c = _shade_hex(top_c, 0.54)
            wx = min(4.2, gap * .40) if val else 4.2
            wy = 2.2
            tx0, ty0 = bx, by - th
            top_pts = f"{tx0:.1f},{ty0 - wy:.1f} {tx0 + wx:.1f},{ty0:.1f} {tx0:.1f},{ty0 + wy:.1f} {tx0 - wx:.1f},{ty0:.1f}"
            left_pts = f"{tx0 - wx:.1f},{ty0:.1f} {tx0:.1f},{ty0 + wy:.1f} {bx:.1f},{by + wy:.1f} {bx - wx:.1f},{by:.1f}"
            right_pts = f"{tx0 + wx:.1f},{ty0:.1f} {tx0:.1f},{ty0 + wy:.1f} {bx:.1f},{by + wy:.1f} {bx + wx:.1f},{by:.1f}"
            (buildings if val else towers).append(
                f'<g class="tower" data-date="{day_dt.isoformat()}" data-count="{val}">'
                f"<title>{day_label} · {val} {unit}</title>"
                f'<polygon points="{left_pts}" fill="{left_c}"/>'
                f'<polygon points="{right_pts}" fill="{right_c}"/>'
                f'<polygon points="{top_pts}" fill="{top_c}"/>'
                f"</g>"
            )

    body.append(f'<g>{"".join(towers + buildings)}</g>')

    # Subtle ambient sheen beam sweeping left -> right across skyline (pointer-events: none so hover hits towers!)
    body.append(
        '<defs><linearGradient id="sweep" x1="0" x2="1">'
        '<stop offset="0" stop-color="#fff" stop-opacity="0"/>'
        '<stop offset=".5" stop-color="#fff" stop-opacity=".14"/>'
        '<stop offset="1" stop-color="#fff" stop-opacity="0"/>'
        "</linearGradient>"
        '<clipPath id="cityclip"><rect x="24" y="76" width="612" height="162"/></clipPath></defs>'
        '<g class="motion" clip-path="url(#cityclip)" pointer-events="none">'
        '<rect x="-120" y="76" width="110" height="162" fill="url(#sweep)">'
        '<animate attributeName="x" values="-120;680" dur="9s" repeatCount="indefinite"/>'
        "</rect></g>"
    )

    # Subtle month markers along the front-bottom edge of the isometric city plinth (always visible on GitHub!)
    month_labels = []
    seen_months = set()
    for col in range(0, 52):
        idx = col * 7 + 6
        dt = end_date - timedelta(days=363 - idx)
        key = (dt.year, dt.month)
        if key not in seen_months and col % 4 == 0:
            seen_months.add(key)
            mx = ox + col * col_x + 6 * row_x
            my = oy + col * col_y + 6 * row_y + 21
            month_labels.append(
                text(mx, my, dt.strftime("%b"), 10.5, "muted", 500, "middle", True)
            )
    body.append(f'<g pointer-events="none">{"".join(month_labels)}</g>')

    # Bottom axis note & quiet legend scale
    body.append(
        text(
            24,
            254,
            f"Peak: {peak_dt.strftime('%b %d, %Y')} ({peak}) · Latest: {latest_dt.strftime('%b %d')} ({latest_val})",
            11.5,
            "muted",
            mono=True,
        )
    )
    body.append(text(552, 254, "Less", 11, "muted", anchor="end"))
    for li, col in enumerate(p.city):
        body.append(
            f'<rect x="{560 + li * 13}" y="245" width="9" height="9" rx="2" fill="{col}"/>'
        )
    body.append(text(630, 254, "More", 11, "muted"))

    desc = (
        f'{c.LABELS["year"]} {data["total"]:,} · {c.LABELS["current"]} {data["current"]} · '
        f'{c.LABELS["longest"]} {data["longest"]} · {c.LABELS["peak"]} {peak} '
        f'ending {end_date.isoformat()}'
    )
    city_css = f".tower{{cursor:pointer}}.tower:hover polygon{{filter:brightness(1.28);stroke:{p.accent};stroke-width:.45}}"
    return frame(p, w, h, c.LABELS["contributions"], desc, "".join(body), css=city_css, responsive=True)


def trophies(p: Palette, data: Snapshot) -> str:
    """Architectural geometric milestone medallions with real earned thresholds."""
    w, h = c.WIDE, c.MEDAL_H
    body, details = [], []
    for i, (key, label) in enumerate(c.MILESTONES):
        cx = 110 + i * 220
        val_raw = data.get(key, 0) if data else 0
        step = max((s for s in c.STEPS if s <= val_raw), default=0)
        value = f"{step}+" if step else "—"
        col = (p.accent, p.secondary, p.success)[i]
        if i:
            body.append(f'<path d="M{i * 220} 22V{h - 22}" stroke="{p.border}"/>')
        # Precision hexagonal emblem
        body.append(
            f'<polygon points="{cx - 72},35 {cx - 56},26 {cx - 40},35 {cx - 40},53 {cx - 56},62 {cx - 72},53" '
            f'fill="{col}" fill-opacity=".14" stroke="{col}" stroke-width="1.4"/>'
        )
        body.append(
            f'<circle cx="{cx - 56}" cy="44" r="5" fill="{col}"/>'
        )
        body.append(text(cx - 24, 51, value, 26, "text", 600, mono=True))
        body.append(text(cx - 24, 75, label, 13, "muted", 500))
        details.append(f"{label} {value}")
    return frame(p, w, h, c.LABELS["trophies"], ", ".join(details), "".join(body))


def footer_bar(p: Palette) -> str:
    """Minimal refined closing horizon rule with subtle animated specular sweep."""
    w, h = c.WIDE, c.FOOTER_H
    edition = "ALABASTER PRECISION // 685" if p == c.LIGHT else "OBSIDIAN PRECISION // 685"
    body = [
        f'<defs><linearGradient id="beam" x1="0" x2="1">'
        f'<stop offset="0" stop-color="{p.accent}" stop-opacity="0"/>'
        f'<stop offset=".5" stop-color="{p.secondary}" stop-opacity="1"/>'
        f'<stop offset="1" stop-color="{p.accent}" stop-opacity="0"/></linearGradient></defs>',
        f'<path d="M24 22H{w - 24}" stroke="{p.border}" stroke-width="1.2"/>',
        '<rect class="motion" x="24" y="21" width="120" height="2.4" rx="1.2" fill="url(#beam)">'
        '<animate attributeName="x" values="24;516;24" dur="8s" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" repeatCount="indefinite"/>'
        "</rect>",
        monogram_svg(44, 49, 28, p),
        text(70, 54, " ".join(c.NAME), 14, "text", 600),
        text(192, 54, f"·  {c.STATUS}", 13, "muted", 500, mono=True),
        text(636, 54, edition, 12, "muted", 500, "end", mono=True),
    ]
    return frame(
        p, w, h, c.LABELS["footer"], " · ".join((" ".join(c.NAME), c.STATUS)), "".join(body), panel=False
    )


def render(p: Palette, data: Snapshot, calendar: Snapshot) -> dict[str, str]:
    return {
        "stack": stack_architecture(p),
        "editor": code_editor(p),
        "stats": stats_card(p, data),
        "langs": languages_card(p, data),
        "contributions": contribution_city(p, calendar),
        "trophies": trophies(p, data),
        "footer": footer_bar(p),
    }
