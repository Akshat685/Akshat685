"""Fetch a complete snapshot of public GitHub aggregates or reuse a validated one."""

import json
import os
from pathlib import Path
from typing import Any
from urllib.parse import quote
from urllib.request import Request, urlopen

from config import METRICS, USER

CACHE = Path(__file__).with_name("public-stats.json")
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
    languages = {name: count(n) for name, n in data["languages"].items() if name and count(n)}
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

    return validate(dict(user=USER, followers=profile["followers"], repos=len(repos),
                         originals=len(originals), languages=languages,
                         stars=sum(count(r["stargazers_count"]) for r in repos),
                         commits=search("commits"), prs=search("issues", "+type:pr"),
                         issues=search("issues", "+type:issue")))


def snapshot(offline: bool = False, cache: Path = CACHE) -> tuple[Snapshot, str]:
    """Keep the last complete result on timeout, invalid credentials, bad data or rate limits."""
    errors = (OSError, ValueError, TypeError, KeyError, UnicodeError)
    if not offline:
        try:
            data = fetch()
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
        return validate(json.loads(cache.read_bytes())), "cached"
    except errors:
        return {}, "unavailable"
