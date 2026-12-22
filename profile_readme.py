"""Generate GitHub-compatible README markup, dark/light picture tags and snake colors."""

from hashlib import sha256
from html import escape
from urllib.parse import urlencode
from xml.etree import ElementTree

import config as c

RAW = f"https://raw.githubusercontent.com/{c.USER}/{c.USER}/refs/heads/main/"
PROFILE = f"https://github.com/{c.USER}"
PROJECT_PAGES = {
    "AI & Search": "docs/projects-ai-search.md",
    "Full Stack": "docs/projects-full-stack.md",
    "3D & Tools": "docs/projects-3d-tools.md",
}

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


def project_section(media: dict[str, bytes], category: str = "All") -> str:
    """Use ordinary GitHub links for category views and independent card actions."""
    destinations = {
        "All": f"{PROFILE}#featured-projects",
        **{label: f"{PROFILE}/{c.USER}/blob/main/{path}" for label, path in PROJECT_PAGES.items()},
    }
    tabs = []
    for label, url in destinations.items():
        text = f"<code>{escape(label)}</code>"
        tabs.append(f"<strong>{text}</strong>" if label == category else f'<a href="{url}">{text}</a>')

    cards = []
    for project in c.PROJECTS:
        if category != "All" and project.category != category:
            continue
        path = f"assets/projects/{project.stem}-app.png"
        src = asset_url(path, media[path]) if path in media else RAW + path
        name = escape(project.name)
        img = f'<img src="{src}" width="100%" alt="{name} application screenshot">'
        actions = []
        if project.slug:
            actions.append(f'<a href="{PROFILE}/{project.slug}">Repo</a>')
        if project.demo:
            demo = escape(project.demo)
            img = f'<a href="{demo}">{img}</a>'
            name += f' <a href="{demo}" title="Open {name}">↗&#xfe0e;</a>'
            actions.append(f'<a href="{demo}">Live</a>')
        if not actions:
            actions.append("<em>Private / in progress</em>")
        actions.append(f'<a href="{RAW}assets/3d/{project.diorama}.gif">3D&nbsp;preview</a>')
        tags = " ".join(f"<code>{escape(tag)}</code>" for tag in project.tech)
        cards.append(
            f'{img}<p><strong>{name}</strong><br><sub>{escape(project.summary)}</sub></p>'
            f'<p>{tags}<br><br><sup>{" &nbsp; ".join(actions)}</sup></p>'
        )

    rows = []
    for i in range(0, len(cards), 2):
        pair = cards[i:i + 2]
        size = 'width="50%"' if len(pair) == 2 else 'colspan="2"'
        cells = [f'<td {size} valign="top">{card}</td>' for card in pair]
        rows.append("<tr>\n" + "\n".join(cells) + "\n</tr>")
    return "\n\n".join([
        "<p><sub><samp>03 / SELECTED WORK</samp></sub></p>",
        f"<h2>{c.LABELS['projects']}</h2>",
        "<p>Open a screenshot to try the live app, or explore its 3D preview.</p>",
        '<p>' + " &nbsp; ".join(tabs) + '</p>',
        "<table>\n" + "\n".join(rows) + "\n</table>",
    ])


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
        project_section(media),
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
