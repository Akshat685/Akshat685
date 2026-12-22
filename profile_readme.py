"""Generate GitHub-compatible README markup, dark/light picture tags and snake colors."""

from hashlib import sha256
from html import escape
from urllib.parse import urlencode
from xml.etree import ElementTree

import config as c

RAW = f"https://raw.githubusercontent.com/{c.USER}/{c.USER}/refs/heads/main/"

VERSIONED_SVGS = {
    "stack",
    "editor",
    "stats",
    "langs",
    "contributions",
    "trophies",
    "footer",
}

VERSIONED_3D = {
    "hero-3d",
    "id-card-3d",
    *(project.diorama for project in c.PROJECTS),
}


def picture(dark: str, light: str, alt: str, width: str = "100%") -> str:
    """Emit explicit dark/light sources with light fallback."""
    return (
        f'<picture><source media="(prefers-color-scheme: dark)" srcset="{escape(dark)}">'
        f'<source media="(prefers-color-scheme: light)" srcset="{escape(light)}">'
        f'<img src="{escape(light)}" width="{width}" alt="{escape(alt)}"></picture>'
    )


def asset_url(name: str, content: bytes | str) -> str:
    """Content-versioned raw GitHub URL so CDN refreshes reliably on asset updates."""
    raw_bytes = content if isinstance(content, bytes) else content.encode()
    version = sha256(raw_bytes).hexdigest()[:12]
    return f"{RAW}{name}?v={version}"


def views_url(p: c.Palette) -> str:
    accent = c.LIGHT.accent[1:] if p == c.LIGHT else c.DARK.border[1:]
    return "https://komarev.com/ghpvc/?" + urlencode(
        dict(
            username=c.USER, color=accent, style="flat-square", label=c.LABELS["views"]
        )
    )


def readme(files: dict[str, str], media_bytes: dict[str, bytes] | None = None) -> str:
    """Compose the full redesigned profile README with verified links and accessible text."""
    name = " ".join(c.NAME)
    account = f"https://github.com/{c.USER}"
    snake = f"https://raw.githubusercontent.com/{c.USER}/{c.USER}/output/github-snake"
    views = views_url(c.DARK), views_url(c.LIGHT)
    media = media_bytes or {}

    def svg_pic(stem: str, alt: str, width: str = "100%") -> str:
        dark, light = f"{stem}.svg", f"{stem}-light.svg"
        return picture(
            asset_url(dark, files[dark]),
            asset_url(light, files[light]),
            alt,
            width,
        )

    def project_pic(stem: str, alt: str, width: str = "100%") -> str:
        dark, light = f"assets/projects/{stem}.png", f"assets/projects/{stem}-light.png"
        d_url = asset_url(dark, media[dark]) if dark in media else f"{RAW}{dark}"
        l_url = asset_url(light, media[light]) if light in media else f"{RAW}{light}"
        return picture(d_url, l_url, alt, width)

    def description(stem: str) -> str:
        svg = ElementTree.fromstring(files[f"{stem}.svg"])
        desc = svg.findtext("{http://www.w3.org/2000/svg}desc") or ""
        label = c.LABELS.get(stem) or c.LABELS.get("badges", stem)
        return f"{label} · {desc}"

    def center(*blocks: str) -> str:
        return '<div align="center">\n' + "\n".join(blocks) + "\n</div>"

    def links(items: list[tuple[str, str]]) -> str:
        return " &nbsp; · &nbsp; ".join(
            f'<a href="{escape(href)}">{escape(label)}</a>' for label, href in items
        )

    nav = links(
        [
            ("Portfolio", c.PORTFOLIO),
            ("LinkedIn", c.LINKEDIN),
            ("Email", "mailto:" + c.EMAIL),
            ("GitHub", account),
        ]
    )

    def gif_pic(stem: str, alt: str, width: str = "100%") -> str:
        dark, light = f"assets/3d/{stem}.gif", f"assets/3d/{stem}-light.gif"
        d_url = asset_url(dark, media[dark]) if dark in media else f"{RAW}{dark}"
        l_url = asset_url(light, media[light]) if light in media else f"{RAW}{light}"
        return picture(d_url, l_url, alt, width)

    # GitHub-native 2-column table: each project card stays paired with its own Repo & Live links!
    project_cells = []
    for project in c.PROJECTS:
        alt = f"{project.name} — {' '.join(project.summary)} ({project.tech})"
        img = project_pic(project.stem, alt, "100%")
        if project.slug:
            img = f'<a href="{account}/{project.slug}">{img}</a>'
        elif project.demo:
            img = f'<a href="{escape(project.demo)}">{img}</a>'
        action_links = []
        if project.slug:
            action_links.append(f'<a href="{account}/{project.slug}">Repo ↗</a>')
        if project.demo:
            action_links.append(f'<a href="{escape(project.demo)}">Live ↗</a>')
        footer = (
            " &nbsp; · &nbsp; ".join(action_links)
            if action_links
            else "<em>Private / in progress</em>"
        )
        project_cells.append(
            f'<td width="50%" valign="top" align="center">{img}<br><sub>{footer}</sub></td>'
        )

    rows = []
    for i in range(0, len(project_cells), 2):
        rows.append("<tr>\n" + "\n".join(project_cells[i : i + 2]) + "\n</tr>")
    project_table = "<table>\n" + "\n".join(rows) + "\n</table>"

    sections = [
        "<!-- Generated by generate_profile.py. Edit config.py, artwork.py and profile_readme.py. -->",
        # 01. Cinematic 3D Hero Workspace
        "<p>" + gif_pic("hero-3d", f"{name} · {' · '.join(c.TITLES)}", "100%") + "</p>",
        # 02. Brief Professional Intro & Navigation
        f"<p><strong>{escape(name)}</strong> — {escape(c.BIO)}</p>",
        f"<p>{nav}</p>",
        # 03. Developer Identity (3D Physical ID Card + Code Editor)
        f"<h2>{c.LABELS['lanyard']}</h2>",
        center(
            gif_pic("id-card-3d", f"{name} · {c.TITLES[0]} · @{c.USER}", "340"),
            svg_pic("editor", description("editor"), "378"),
        ),
        # 04. Technology Ecosystem (Layered Architecture Diagram)
        f"<h2>{c.LABELS['badges']}</h2>",
        center(svg_pic("stack", description("stack"), "762")),
        # 05. Featured Projects (Self-contained cards in GitHub-native 2-column table)
        f"<h2>{c.LABELS['projects']}</h2>",
        project_table,
        # 06. GitHub Analytics (Radial Rings + Language Donut)
        f"<h2>{c.LABELS['overview']}</h2>",
        center(
            svg_pic("stats", description("stats"), str(c.CARD_WIDTH)),
            svg_pic(
                "langs",
                f"{description('langs')} · {c.LABELS['language_basis']}",
                str(c.CARD_WIDTH),
            ),
        ),
        # 07. Contribution City (True 365-day Isometric Skyline) + Snake
        f"<h2>{c.LABELS['contributions']}</h2>",
        center(svg_pic("contributions", description("contributions"), "762")),
        (
            "<details>\n<summary>Contribution snake &amp; static hero</summary>\n\n"
            + picture(snake + "-dark.svg", snake + ".svg", c.LABELS["snake"])
            + "\n<p>"
            + picture(
                f"{RAW}assets/3d/hero-3d-static.png",
                f"{RAW}assets/3d/hero-3d-light-static.png",
                f"{name} — static hero fallback for reduced motion",
                "100%",
            )
            + "</p>\n</details>"
        ),
        # 08. Milestones
        f"<h2>{c.LABELS['trophies']}</h2>",
        center(svg_pic("trophies", description("trophies"), "762")),
        # 09. Contact & Refined Animated Footer
        f"<h2>{c.LABELS['connect']}</h2>",
        f"<p><strong>{escape(name)}</strong> · {c.TITLES[0]} · {c.STATUS}<br>"
        f'<a href="mailto:{c.EMAIL}">{c.EMAIL}</a> &nbsp; · &nbsp; '
        f'<a href="{c.LINKEDIN}">LinkedIn</a> &nbsp; · &nbsp; '
        f'<a href="{c.PORTFOLIO}">Portfolio</a></p>',
        center(svg_pic("footer", description("footer"), "762")),
        picture(*views, c.LABELS["views"], "110"),
    ]
    return "\n\n".join(sections) + "\n"


def snake_settings() -> None:
    """Emit safe palette outputs for Platane/snk workflow matching Obsidian/Alabaster Precision."""
    print(f"user={c.USER}")
    for theme, p in c.THEMES.items():
        dots = ",".join(p.city)
        print(f"{theme}=color_snake={p.accent}&color_dots={dots}")
