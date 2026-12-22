"""Offline checks for both the public data boundary and committed artwork."""

import json
from datetime import date, timedelta
from html.parser import HTMLParser
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from xml.etree import ElementTree as ET

import artwork
import generate_profile
import config as c
import github_data as gh
import profile_readme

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

    def test_daily_streaks_and_gap(self):
        parser = gh.CalendarParser()
        for i in range(365):
            day = date(2025, 1, 1) + timedelta(days=i)
            count = "1" if i >= 362 or i < 5 else "No"
            parser.feed(
                f'<td data-date="{day}" id="d{i}"></td><tool-tip for="d{i}">{count} contribution on date</tool-tip>'
            )
        data = parser.summary()
        self.assertEqual((data["total"], data["current"], data["longest"]), (8, 3, 5))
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
    def test_local_preview_matches_readme(self):
        files = {f.name: f.read_text(encoding="utf-8") for f in ROOT.glob("*.svg")}
        files["README.md"] = profile_readme.readme(files)
        html = generate_profile.preview(files)
        self.assertEqual(
            html, (ROOT / "preview/index.html").read_text(encoding="utf-8")
        )
        page = ReadmeImages()
        page.feed(html)
        self.assertEqual(
            {source["srcset"] for source in page.sources},
            {"../" + file for file in files if file.endswith(".svg")},
        )
        self.assertTrue(all(i["src"].startswith("../") for i in page.images))

    def test_contrast(self):
        for p in c.THEMES.values():
            for fg in (p.text, p.muted, p.accent, p.warning, p.success, *p.art):
                for bg in (p.background, p.surface):
                    self.assertGreaterEqual(contrast(fg, bg), 4.5, (fg, bg))

    def test_readme(self):
        markup = (ROOT / "README.md").read_text(encoding="utf-8")
        files = {f.name: f.read_text(encoding="utf-8") for f in ROOT.glob("*.svg")}
        self.assertEqual(markup, profile_readme.readme(files))
        images = ReadmeImages()
        images.feed(markup)
        self.assertEqual(len(images.images) * 2, len(images.sources))
        self.assertTrue(all(i.get("alt") for i in images.images))
        for i, src in enumerate(images.sources):
            self.assertIn("light" if i % 2 else "dark", src["media"])
            if i % 2:
                self.assertEqual(src["srcset"], images.images[i // 2]["src"])
        paths = {s["srcset"] for s in images.sources}
        for name, content in files.items():
            url = profile_readme.asset_url(name, content)
            self.assertIn(url, paths)
            if (
                name.removesuffix(".svg").removesuffix("-light")
                in profile_readme.VERSIONED
            ):
                self.assertTrue(url.startswith(profile_readme.RAW + name + "?v="))
                self.assertNotEqual(url, profile_readme.asset_url(name, content + " "))
        self.assertIn(" ".join(c.NAME), markup)
        self.assertIn(c.TITLES[0], markup)
        self.assertIn("mailto:" + c.EMAIL, markup)
        self.assertIn(c.LINKEDIN, markup)
        for project in c.PROJECTS:
            self.assertIn(project.name, markup)
            if project.slug:
                self.assertIn(
                    f'href="https://github.com/{c.USER}/{project.slug}"', markup
                )
        self.assertEqual(markup.count("<details>"), 2)
        self.assertEqual(len(images.images), len(files) // 2 + 2)

    def test_assets(self):
        data = gh.snapshot(True)[0]
        calendar = gh.snapshot(True, gh.CALENDAR, calendar=True)[0]
        for theme, p in c.THEMES.items():
            for stem, svg in artwork.render(p, data, calendar).items():
                filename = stem + ("-light" if theme == "light" else "") + ".svg"
                self.assertEqual(
                    (ROOT / filename).read_text(encoding="utf-8"), svg, filename
                )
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
                for node in nodes:
                    if "font-size" in node.attrib:
                        scale = min(1, 375 / int(root.get("width")))
                        self.assertGreaterEqual(
                            float(node.get("font-size")) * scale, 12
                        )
                    for k, v in node.attrib.items():
                        if k.endswith("href"):
                            self.assertTrue(
                                v.startswith("data:image/png;base64,")
                                or v[1:] in ids
                                and v.startswith("#")
                            )
                    if "keyTimes" in node.attrib:
                        times = [float(t) for t in node.get("keyTimes").split(";")]
                        self.assertEqual(times, sorted(times))
                        self.assertEqual(len(times), len(node.get("values").split(";")))
