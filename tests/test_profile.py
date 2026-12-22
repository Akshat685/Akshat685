"""Offline checks for the public data boundary, design system, SVGs and README."""

import json
from datetime import date, timedelta
from html.parser import HTMLParser
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

import artwork
import config as c
import generate_profile
import github_data as gh
import profile_readme
import project_cards

ROOT = Path(__file__).resolve().parents[1]
NS = "{http://www.w3.org/2000/svg}"


def contrast(a: str, b: str) -> float:
    """WCAG relative luminance contrast ratio."""

    def luminance(color: str) -> float:
        channels = (channel / 255 for channel in bytes.fromhex(color[1:]))
        linear = (
            n / 12.92 if n <= 0.04045 else ((n + 0.055) / 1.055) ** 2.4
            for n in channels
        )
        return sum(x * y for x, y in zip(linear, (0.2126, 0.7152, 0.0722)))

    low, high = sorted((luminance(a), luminance(b)))
    return (high + 0.05) / (low + 0.05)


class DataTests(unittest.TestCase):
    def test_failed_refresh_preserves_snapshot(self):
        original = gh.CACHE.read_bytes()
        for failure in (
            TimeoutError(),
            OSError(),
            HTTPError("", 401, "token", {}, None),
            HTTPError("", 403, "limited", {}, None),
            HTTPError("", 429, "limited", {}, None),
            KeyError("missing"),
            ValueError("bad json"),
        ):
            with (
                TemporaryDirectory() as folder,
                patch.object(gh, "api", side_effect=failure),
            ):
                file = Path(folder) / "data.json"
                self.assertEqual(gh.snapshot(False, file), ({}, "unavailable"))
                file.write_bytes(original)
                data, mode = gh.snapshot(False, file)
                self.assertEqual(mode, "cached")
                self.assertEqual(file.read_bytes(), original)
                self.assertEqual(data, json.loads(original))

    def test_unusual_repository_and_language(self):
        profile = dict(followers=0, public_repos=1)
        name = "test /🧪&<>"
        repos = [
            dict(name=name, private=False, fork=False, stargazers_count=1),
            dict(name="excluded", private=True, fork=False, stargazers_count=8),
        ]
        result = dict(total_count=0, incomplete_results=False)
        with patch.object(
            gh, "api", side_effect=[profile, repos, {name: 2}, result, result, result]
        ) as api:
            data = gh.fetch()
            self.assertIn("%2F%F0%9F%A7%AA%26%3C%3E", api.call_args_list[2].args[0])
            self.assertEqual(data["stars"], 1)
            svg = artwork.languages_card(c.DARK, data)
            self.assertIn(name, "".join(ET.fromstring(svg).itertext()))

    def test_missing_field(self):
        with patch.object(gh, "api", side_effect=[{}, []]):
            self.assertEqual(gh.snapshot()[1], "cached")

    def test_no_languages_or_missing_data(self):
        for p in c.THEMES.values():
            self.assertIn(
                c.LABELS["empty"], artwork.languages_card(p, {"languages": {}})
            )
            for svg in artwork.render(p, {}, {}).values():
                ET.fromstring(svg)
                self.assertNotIn("None", svg)

    def test_daily_streaks_and_365_days(self):
        parser = gh.CalendarParser()
        for i in range(365):
            day = date(2025, 1, 1) + timedelta(days=i)
            val = "1" if i >= 362 or i < 5 else "No"
            parser.feed(
                f'<td data-date="{day}" id="d{i}"></td><tool-tip for="d{i}">{val} contribution on date</tool-tip>'
            )
        data = parser.summary()
        self.assertEqual((data["total"], data["current"], data["longest"]), (8, 3, 5))
        self.assertEqual(len(data["days"]), 365)
        del parser.days["d62"]
        with self.assertRaises(KeyError):
            parser.summary()

    def test_calendar_failure_is_independent(self):
        with patch.object(gh, "fetch_calendar", side_effect=TimeoutError()):
            self.assertEqual(
                gh.snapshot(False, gh.CALENDAR, calendar=True)[1], "cached"
            )

    def test_ignore_corrupt_or_wrong_user_cache(self):
        with TemporaryDirectory() as folder:
            cache = Path(folder) / "cache.json"
            for entry in ("{", "null", '{"user":"other"}'):
                cache.write_text(entry)
                self.assertEqual(gh.snapshot(True, cache), ({}, "unavailable"))


class ReadmeImages(HTMLParser):
    def __init__(self):
        super().__init__()
        self.images = []
        self.sources = []

    def handle_starttag(self, tag, attrs):
        if tag == "img":
            self.images.append(dict(attrs))
        if tag == "source":
            self.sources.append(dict(attrs))


class GraphicsTests(unittest.TestCase):
    def test_profile_media_budget(self):
        images = ReadmeImages()
        images.feed((ROOT / "README.md").read_text(encoding="utf-8"))
        for theme in c.THEMES:
            # SVG fragments such as #repo and #live share a single download.
            urls = {urlsplit(s["srcset"])._replace(fragment="").geturl()
                    for s in images.sources if theme in s["media"]}
            self.assertLessEqual(len(urls), 12)
            size = 0
            for url in urls:
                self.assertTrue(url.startswith(profile_readme.RAW), url)
                path = ROOT / url.removeprefix(profile_readme.RAW).split("?")[0]
                size += path.stat().st_size
            self.assertLess(size, 1_000_000)

    def test_city_hover_dates_match_calendar_and_tower_positions(self):
        calendar = gh.snapshot(True, gh.CALENDAR, calendar=True)[0]
        end = date.fromisoformat(calendar["end"])
        active = {
            end - timedelta(days=i): n
            for i, n in enumerate(reversed(calendar["days"])) if n
        }
        files = {
            f"contributions{suffix}.svg": artwork.contribution_city(palette, calendar)
            for suffix, palette in (("", c.DARK), ("-light", c.LIGHT))
        }
        chart = profile_readme.city_chart(files)
        images = ReadmeImages()
        images.feed(chart)
        targets = {i["src"].split("#day-")[-1]: i for i in images.images if "#day-" in i["src"]}
        self.assertEqual(set(targets), {d.isoformat() for d in active})
        for day, count in active.items():
            label = f"{day:%a, %b} {day.day}, {day.year} · {count} contribution"
            self.assertEqual(targets[str(day)]["title"], label + ("s" if count != 1 else ""))
            self.assertIn(f"from={day}&amp;to={day}", chart)
        for svg in files.values():
            root = ET.fromstring(svg)
            views = {v.get("id"): list(map(float, v.get("viewBox").split())) for v in root.findall(NS + "view")}
            for tower in root.iter(NS + "g"):
                if tower.get("data-date") not in targets:
                    continue
                x, y, w, h = views["day-" + tower.get("data-date")]
                for face in tower.findall(NS + "polygon"):
                    for point in face.get("points").split():
                        px, py = map(float, point.split(","))
                        self.assertTrue(x <= px <= x + w and y <= py <= y + h)

    def test_contrast_wcag_aa(self):
        for p in c.THEMES.values():
            for fg in (
                p.text,
                p.muted,
                p.accent,
                p.secondary,
                p.success,
                p.warning,
                *p.art,
            ):
                for bg in (p.background, p.surface):
                    self.assertGreaterEqual(contrast(fg, bg), 4.5, (fg, bg))

    def test_generated_svgs_valid_and_accessible(self):
        data = gh.snapshot(True)[0]
        calendar = gh.snapshot(True, gh.CALENDAR, calendar=True)[0]
        for theme, p in c.THEMES.items():
            for stem, svg in artwork.render(p, data, calendar).items():
                filename = f"{stem}{'-light' if theme == 'light' else ''}.svg"
                disk = ROOT / filename
                self.assertTrue(disk.exists(), f"Missing generated SVG: {filename}")
                self.assertEqual(disk.read_text(encoding="utf-8"), svg, filename)
                root = ET.fromstring(svg)
                self.assertEqual(root.get("role"), "img")
                self.assertTrue(root.findtext(NS + "title"))
                self.assertTrue(root.findtext(NS + "desc"))
                self.assertIn("prefers-reduced-motion", svg)
                self.assertNotRegex(
                    svg, r"@import|url\(['\x22]?https?:|<script|foreignObject"
                )
                self.assertLess(len(svg.encode()), 150000)
                nodes = list(root.iter())
                ids = [n.get("id") for n in nodes if "id" in n.attrib]
                self.assertEqual(len(ids), len(set(ids)))
                for ref in re.findall(r"url\(#([^)]+)\)", svg):
                    self.assertIn(ref, ids)

    def test_readme_structure_and_verified_links(self):
        markup = (ROOT / "README.md").read_text(encoding="utf-8")
        files = {
            f"{stem}{suf}.svg": (ROOT / f"{stem}{suf}.svg").read_text(encoding="utf-8")
            for stem in profile_readme.VERSIONED_SVGS
            for suf in ("", "-light")
        }
        media = generate_profile.load_media_bytes()
        self.assertEqual(markup, profile_readme.readme(files, media))
        images = ReadmeImages()
        images.feed(markup)
        self.assertEqual(len(images.images) * 2, len(images.sources))
        self.assertTrue(all(i.get("alt") for i in images.images))
        for i, src in enumerate(images.sources):
            self.assertIn("light" if i % 2 else "dark", src["media"])
            if i % 2:
                self.assertEqual(src["srcset"], images.images[i // 2]["src"])
        self.assertIn(" ".join(c.NAME), markup)
        self.assertIn("mailto:" + c.EMAIL, markup)
        self.assertIn(c.LINKEDIN, markup)
        for project in c.PROJECTS:
            self.assertIn(project.name, markup)
            if project.slug:
                self.assertIn(
                    f'href="https://github.com/{c.USER}/{project.slug}"', markup
                )
            if project.demo:
                self.assertIn(f'href="{project.demo}"', markup)

    def test_project_graphics(self):
        for path, svg in project_cards.render(ROOT).items():
            self.assertEqual((ROOT / path).read_text(encoding="utf-8"), svg, path)
            root = ET.fromstring(svg)
            self.assertTrue(root.findtext(NS + "title"))
            self.assertNotRegex(svg, r"@import|<script|foreignObject|href=.https?:")
            for image in root.iter(NS + "image"):
                self.assertTrue(image.get("href").startswith("data:image/webp;base64,"))

    def test_project_cards_and_category_pages(self):
        media = generate_profile.load_media_bytes()
        pages = profile_readme.PROJECT_PAGES
        self.assertEqual(set(pages), {p.category for p in c.PROJECTS})
        for category, path in {"All": "README.md", **pages}.items():
            section = profile_readme.project_section(media, category)
            saved = (ROOT / path).read_text(encoding="utf-8")
            self.assertIn(section, saved)
            self.assertNotIn("<table", section)
            for row in re.findall(r'<p align="center">(.*?)</p>', section):
                widths = [sum(map(int, re.findall(r'width="(\d+)%"', line))) for line in row.split("<br>")]
                self.assertIn(widths, ([100], [100, 100], [50, 50]))
            for label, target in pages.items():
                self.assertIn(target, section)
                active = "#" + project_cards.FILTERS[label][0] + "-active"
                self.assertEqual(active in section, label == category)
            for project in c.PROJECTS:
                image = "assets/projects/cards.svg"
                url = profile_readme.asset_url(image, media[image]) + "#" + project.stem
                if category not in ("All", project.category):
                    self.assertNotIn(url, section)
                    continue
                self.assertEqual(section.count(url), 1)
                self.assertIn(f"/{project.diorama}.gif", section)
                for tag in project.tech:
                    self.assertIn(tag, section)
                if project.demo:
                    self.assertEqual(section.count(f'<a href="{project.demo}"><picture>'), 2)
                else:
                    self.assertIn("Private / in progress", section)

    def test_local_preview_is_offline_and_current(self):
        files = {
            f"{stem}{suf}.svg": (ROOT / f"{stem}{suf}.svg").read_text(encoding="utf-8")
            for stem in profile_readme.VERSIONED_SVGS
            for suf in ("", "-light")
        }
        media = generate_profile.load_media_bytes()
        files["README.md"] = profile_readme.readme(files, media)
        html = generate_profile.preview(files, media)
        self.assertEqual(
            html, (ROOT / "preview/index.html").read_text(encoding="utf-8")
        )
        page = ReadmeImages()
        page.feed(html)
        self.assertTrue(all(i["src"].startswith("../") for i in page.images))
        self.assertTrue(all(s["srcset"].startswith("../") for s in page.sources))
