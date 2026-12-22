"""Generate the profile images and README with Python 3.11+."""

import argparse
from pathlib import Path
from xml.etree import ElementTree

import artwork
import config
from github_data import CALENDAR, snapshot
from profile_readme import readme

ROOT = Path(__file__).resolve().parent


def write(name: str, content: str) -> None:
    """Avoid touching files when the content has not changed."""
    path = ROOT / name
    if not path.exists() or path.read_bytes() != content.encode():
        path.write_text(content, encoding="utf-8", newline="\n")
    print(f"{name:22} {path.stat().st_size / 1000:8.3f} KB")


def main() -> None:
    """Refresh public data when possible and validate all images before writing."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--offline", action="store_true", help="Only use the local snapshot"
    )
    args = parser.parse_args()
    data, source = snapshot(args.offline)
    print(f"Public GitHub data: {source}")
    calendar, status = snapshot(args.offline, CALENDAR, calendar=True)
    print(f"Contribution calendar: {status}")
    files = {}
    for theme, palette in config.THEMES.items():
        suffix = "-light" if theme == "light" else ""
        for stem, svg in artwork.render(palette, data, calendar).items():
            ElementTree.fromstring(svg)
            files[f"{stem}{suffix}.svg"] = svg
    files["README.md"] = readme(files)
    for name, content in files.items():
        write(name, content)


if __name__ == "__main__":
    main()
