"""Fetch a complete snapshot of public GitHub aggregates or reuse a validated one."""

import json
import os
import re
from datetime import date, timedelta
from html.parser import HTMLParser
from http.client import HTTPException
from pathlib import Path
from typing import Any
from urllib.parse import quote
from urllib.request import Request, urlopen

from config import METRICS, USER

CACHE = Path(__file__).with_name("public-stats.json")
CALENDAR = Path(__file__).with_name("public-calendar.json")
Snapshot = dict[str, Any]


def api(path: str) -> Any:
    """Only request paths built here. Never follow URLs supplied by repository metadata."""
    headers = {"User-Agent": "profile-svg", "Accept": "application/vnd.github+json"}
    token = os.getenv("GITHUB_TOKEN") or os.getenv("GH_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = Request("https://api.github.com" + path, headers=headers)
    with urlopen(request, timeout=12) as response:
        return json.load(response)


def count(value: Any) -> int:
    """Reject absent or invalid counters instead of publishing a made-up zero."""
    if type(value) is not int or value < 0:
        raise ValueError("Invalid count")
    return value


def validate(data: Snapshot) -> Snapshot:
    """Check the cache schema and discard any unrelated fields."""
    if data["user"] != USER or not isinstance(data["languages"], dict):
        raise ValueError("Wrong profile")
    result = {key: count(data[key]) for key, _ in METRICS}
    languages = {
        name: count(n) for name, n in data["languages"].items() if name and count(n)
    }
    return dict(result, user=USER, languages=languages)


def fetch() -> Snapshot:
    """Count public activity and aggregate bytes from owned, non-fork repositories."""
    who = quote(USER, safe="")
    profile = api(f"/users/{who}")
    repos = []
    page = 1
    while True:
        batch = api(f"/users/{who}/repos?type=owner&per_page=100&page={page}")
        if not isinstance(batch, list):
            raise ValueError("Invalid page")
        repos.extend(repo for repo in batch if repo["private"] is False)
        if len(batch) < 100:
            break
        page += 1
    if len(repos) != profile["public_repos"]:
        raise ValueError("Incomplete repository list")
    originals = [repo for repo in repos if not repo["fork"]]
    languages: dict[str, int] = {}
    for repo in originals:
        name = quote(repo["name"], safe="")
        values = api(f"/repos/{who}/{name}/languages")
        if not isinstance(values, dict):
            raise ValueError("Invalid languages")
        for language, size in values.items():
            languages[language] = languages.get(language, 0) + count(size)

    def search(kind: str, qualifier: str = "") -> int:
        result = api(f"/search/{kind}?q=author:{who}+is:public{qualifier}&per_page=1")
        if result["incomplete_results"] is not False:
            raise ValueError("Incomplete search")
        return count(result["total_count"])

    return validate(
        dict(
            user=USER,
            followers=profile["followers"],
            repos=len(repos),
            originals=len(originals),
            languages=languages,
            stars=sum(count(r["stargazers_count"]) for r in repos),
            commits=search("commits"),
            prs=search("issues", "+type:pr"),
            issues=search("issues", "+type:issue"),
        )
    )


class CalendarParser(HTMLParser):
    """Join public calendar dates to GitHub's accessible contribution labels by ID."""

    def __init__(self) -> None:
        super().__init__()
        self.days: dict[str, str] = {}
        self.counts: dict[str, int] = {}
        self.target = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        fields = dict(attrs)
        if tag == "td" and fields.get("data-date"):
            self.days[fields["id"]] = fields["data-date"]
        if tag == "tool-tip":
            self.target = fields.get("for") or ""

    def handle_endtag(self, tag: str) -> None:
        if tag == "tool-tip":
            self.target = ""

    def handle_data(self, data: str) -> None:
        match = re.match(r"(No|[\d,]+) contributions? on ", data.strip())
        if self.target and match:
            n = match.group(1)
            self.counts[self.target] = 0 if n == "No" else int(n.replace(",", ""))

    def summary(self) -> Snapshot:
        """Use a fixed 365-day window ending at the newest public cell."""
        entries = {
            date.fromisoformat(day): self.counts[key] for key, day in self.days.items()
        }
        end = max(entries)
        days = [entries[end - timedelta(days=i)] for i in reversed(range(365))]
        current = longest = 0
        for n in days:
            current = current + 1 if n else 0
            longest = max(longest, current)
        return dict(
            user=USER,
            end=end.isoformat(),
            daily=days[-30:],
            days=days,
            total=sum(days),
            current=current,
            longest=longest,
        )


def fetch_calendar() -> Snapshot:
    """Read the public page anonymously, even when Actions provides an API token."""
    url = f"https://github.com/users/{quote(USER, safe='')}/contributions"
    parser = CalendarParser()
    req = Request(url, headers={"User-Agent": "profile-svg", "Accept-Language": "en"})
    with urlopen(req, timeout=12) as response:
        parser.feed(response.read().decode())
    parser.close()
    return parser.summary()


def validate_calendar(data: Snapshot) -> Snapshot:
    if (
        data["user"] != USER
        or not isinstance(data["daily"], list)
        or len(data["daily"]) != 30
    ):
        raise ValueError("Invalid calendar")
    validated = dict(
        user=USER,
        end=date.fromisoformat(data["end"]).isoformat(),
        daily=[count(n) for n in data["daily"]],
        total=count(data["total"]),
        current=count(data["current"]),
        longest=count(data["longest"]),
    )
    # Preserve optional full 365-day history when present for the isometric contribution city.
    if isinstance(data.get("days"), list) and len(data["days"]) == 365:
        validated["days"] = [count(n) for n in data["days"]]
    return validated


def snapshot(
    offline: bool = False, cache: Path = CACHE, *, calendar: bool = False
) -> tuple[Snapshot, str]:
    """Keep the last complete result on timeout, invalid credentials, bad data or rate limits."""
    errors = (OSError, HTTPException, ValueError, TypeError, KeyError)
    check = validate_calendar if calendar else validate
    if not offline:
        try:
            data = check(fetch_calendar() if calendar else fetch())
        except errors:
            pass  # Never log exception text, headers, URLs or response bodies.
        else:
            raw = json.dumps(data, indent=2, sort_keys=True) + "\n"
            if not cache.exists() or cache.read_bytes() != raw.encode():
                temporary = cache.with_suffix(".tmp")
                temporary.write_text(raw, encoding="utf-8", newline="\n")
                temporary.replace(cache)
            return data, "live"
    try:
        return check(json.loads(cache.read_bytes())), "cached"
    except errors:
        return {}, "unavailable"
