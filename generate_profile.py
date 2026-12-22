"""Generate the redesigned GitHub profile SVGs, README and offline preview."""

import argparse
import re
from pathlib import Path
from xml.etree import ElementTree

import artwork
import config
from github_data import CALENDAR, snapshot
from profile_readme import asset_url, readme

ROOT = Path(__file__).resolve().parent


def load_media_bytes() -> dict[str, bytes]:
    """Read committed 3D GIFs and framed real project screenshots for content hashing."""
    media = {}
    media_dir = ROOT / "assets" / "3d"
    if media_dir.exists():
        for path in sorted(media_dir.glob("*.gif")):
            rel = path.relative_to(ROOT).as_posix()
            media[rel] = path.read_bytes()
    proj_dir = ROOT / "assets" / "projects"
    if proj_dir.exists():
        for path in sorted(proj_dir.glob("*.png")):
            rel = path.relative_to(ROOT).as_posix()
            media[rel] = path.read_bytes()
    return media


def _build_city_hit_overlay(svg_text: str) -> str:
    """Extract tower hit polygons from contributions.svg so preview/index.html shows instant date tooltips."""
    towers = re.findall(
        r'<g class="tower" data-date="([^"]+)" data-count="(\d+)"><title>([^<]+)</title>(.*?)</g>',
        svg_text,
        re.DOTALL,
    )
    if not towers:
        return ""
    hits = []
    for dt, cnt, title, inner in towers:
        polys = re.findall(r'points="([^"]+)"', inner)
        if not polys:
            continue
        # Combine bounding polygons inside a single hover group
        paths = "".join(
            f'<polygon points="{pts}" fill="transparent"/>' for pts in polys
        )
        hits.append(
            f'<g class="city-hit" data-date="{dt}" data-count="{cnt}" data-label="{title}">{paths}</g>'
        )
    return (
        '<svg class="city-overlay" viewBox="0 0 660 266" aria-hidden="true">'
        + "".join(hits)
        + "</svg>"
    )


def preview(files: dict[str, str], media_bytes: dict[str, bytes]) -> str:
    """Produce a 100% offline local preview mirroring exact README markup."""
    content = files["README.md"]
    for name, svg in files.items():
        if name.endswith(".svg"):
            content = content.replace(asset_url(name, svg), f"../{name}")
    for rel, raw in media_bytes.items():
        content = content.replace(asset_url(rel, raw), f"../{rel}")
    # Also map static PNG fallbacks to disk for offline preview
    content = content.replace(
        f"https://raw.githubusercontent.com/{config.USER}/{config.USER}/refs/heads/main/assets/3d/",
        "../assets/3d/",
    )
    # Strip external view counter & replace external snake with clean note during local preview
    content = re.sub(r"<picture>[^\n]*komarev\.com[^\n]*</picture>", "", content)
    content = re.sub(
        r"<picture>[^\n]*github-snake[^\n]*</picture>",
        f'<p><em>Contribution snake is published by GitHub Actions on the <code>output</code> branch: '
        f'<a href="https://raw.githubusercontent.com/{config.USER}/{config.USER}/output/github-snake-dark.svg">view snake SVG</a>.</em></p>',
        content,
    )
    # Attach interactive hover overlay directly over the Contribution City image (README stays GitHub-safe!)
    overlay = _build_city_hit_overlay(files.get("contributions.svg", ""))
    if overlay:
        content = re.sub(
            r'(<picture>[^\n]*contributions\.svg[^\n]*</picture>)',
            lambda m: f'<span class="city-interactive">{m.group(1)}{overlay}<span class="city-tooltip" hidden></span></span>',
            content,
            count=1,
        )
    template = (ROOT / "preview/template.html").read_text(encoding="utf-8")
    return template.replace("<!-- PROFILE -->", content)


def write(name: str, content: str) -> None:
    path = ROOT / name
    if not path.exists() or path.read_bytes() != content.encode():
        path.write_text(content, encoding="utf-8", newline="\n")
    print(f"{name:24} {path.stat().st_size / 1000:8.3f} KB")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--offline", action="store_true", help="Only use committed local snapshots"
    )
    args = parser.parse_args()
    data, source = snapshot(args.offline)
    print(f"Public GitHub data: {source}")
    calendar, status = snapshot(args.offline, CALENDAR, calendar=True)
    print(f"Contribution calendar: {status}")

    files: dict[str, str] = {}
    for theme, palette in config.THEMES.items():
        suffix = "-light" if theme == "light" else ""
        for stem, svg in artwork.render(palette, data, calendar).items():
            ElementTree.fromstring(svg)
            files[f"{stem}{suffix}.svg"] = svg

    media_bytes = load_media_bytes()
    files["README.md"] = readme(files, media_bytes)
    files["preview/index.html"] = preview(files, media_bytes)

    for name, content in files.items():
        write(name, content)


if __name__ == "__main__":
    main()
