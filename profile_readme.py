"""Generate GitHub-compatible README markup, dark/light picture tags and snake colors."""

from hashlib import sha256
from html import escape
from urllib.parse import urlencode
from xml.etree import ElementTree

import config as c
import project_cards

RAW = f"https://raw.githubusercontent.com/{c.USER}/{c.USER}/refs/heads/main/"
PROFILE = f"https://github.com/{c.USER}"
PROJECT_PAGES = {
    label: f"docs/projects-{stem}.md"
    for label, (stem, _) in project_cards.FILTERS.items() if label != "All"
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


def picture(dark: str, light: str, alt: str, width: str = "100%", *, top: bool = False, tooltip: str = "") -> str:
    """Emit explicit dark/light sources with light fallback."""
    align = ' align="top"' if top else ""
    title = f' title="{escape(tooltip)}"' if tooltip else ""
    return (
        f'<picture><source media="(prefers-color-scheme: dark)" srcset="{escape(dark)}">'
        f'<source media="(prefers-color-scheme: light)" srcset="{escape(light)}">'
        f'<img src="{escape(light)}" width="{width}"{align}{title} alt="{escape(alt)}"></picture>'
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

    def graphic(key: str, label: str, percent: int, link: str = "") -> str:
        def source(suffix: str) -> str:
            path = f"{project_cards.DIRECTORY}/{key}{suffix}.svg"
            return asset_url(path, media[path]) if path in media else RAW + path

        img = picture(source(""), source("-light"), label, f"{percent}%", top=True)
        return f'<a href="{escape(link)}">{img}</a>' if link else img

    # Adjacent images must have no whitespace between them to fit exactly 100%.
    header = graphic("heading", "03 / Selected work · Featured Projects", 60, "#featured-projects")
    for label, (stem, width) in project_cards.FILTERS.items():
        selected = label == category
        header += graphic(stem + ("-active" if selected else ""), label, width, destinations[label])

    rows = ['<a name="featured-projects"></a>', f'<p align="center">{header}</p>']
    projects = [p for p in c.PROJECTS if category in ("All", p.category)]
    for i in range(0, len(projects), 2):
        cards, actions = [], []
        for project in projects[i:i + 2]:
            animation = f"{RAW}assets/3d/{project.diorama}.gif"
            alt = f"{project.name} — {project.summary} ({', '.join(project.tech)})"
            cards.append(graphic(project.stem, alt, 50, project.demo or animation))
            widths = project_cards.FOOTER
            if project.slug and project.demo:
                actions.append(graphic("repo", f"{project.name} repo", widths["repo"], f"{PROFILE}/{project.slug}"))
                actions.append(graphic("live", f"{project.name} live", widths["live"], project.demo))
            else:
                actions.append(graphic("private", "Private / in progress", widths["private"]))
            actions.append(graphic("preview", f"{project.name} 3D preview", widths["preview"], animation))
        rows.append(f'<p align="center">{"".join(cards)}<br>{"".join(actions)}</p>')
    return "\n\n".join(rows)


def city_chart(files: dict[str, str], *, preview: bool = False) -> str:
    """Give each active tower an HTML title because SVG tooltips cannot cross an img boundary."""
    dark, light = (asset_url(f, files[f]) for f in ("contributions.svg", "contributions-light.svg"))
    root = ElementTree.fromstring(files["contributions.svg"])
    ns = "{http://www.w3.org/2000/svg}"
    desc = root.findtext(ns + "desc")
    views = root.findall(ns + "view")
    if preview or not views:
        return '<div align="center">\n' + picture(dark, light, desc, "762") + '\n</div>'
    titles = {g.get("data-date"): g.findtext(ns + "title") for g in root.iter(ns + "g") if g.get("data-date")}
    rows = [[], [], []]
    for view in views:
        key = view.get("id")
        width = float(view.get("viewBox").split()[2]) * 90 / c.WIDE
        day = key.removeprefix("day-")
        title = titles.get(day, "")
        alt = title or {"metrics": desc, "legend": "Contribution intensity", "edge": "City edge"}.get(key, "City grid")
        img = picture(f"{dark}#{key}", f"{light}#{key}", alt, f"{width:.5f}%", top=True, tooltip=title)
        if title:
            url = f"{PROFILE}?tab=overview&amp;from={day}&amp;to={day}#contribution-activity"
            img = f'<a href="{url}" title="{escape(title)}">{img}</a>'
        rows[0 if key == "metrics" else 2 if key == "legend" else 1].append(img)
    return '<p align="center">' + "<br>\n".join("".join(row) for row in rows) + "</p>"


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
        # 05. Featured Projects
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
        city_chart(files),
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
