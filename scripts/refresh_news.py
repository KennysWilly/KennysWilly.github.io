#!/usr/bin/env python3
"""Refresh the static news snapshot used by the GitHub Pages build."""
from __future__ import annotations

import json
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "client/src/data/news.json"
USER_AGENT = "KennysWilly-NewsRefresh/1.0 (+https://github.com/KennysWilly/KennysWilly.github.io)"

FEEDS = [
    ("INTERNATIONAL", 'site:reuters.com/world OR site:apnews.com/world when:12h'),
    ("INTERNATIONAL", 'site:reuters.com/world OR site:apnews.com/world conflict diplomacy when:12h'),
    ("U.S. CULTURE", 'site:reuters.com/lifestyle OR site:apnews.com/entertainment when:12h'),
]


def feed_url(query: str) -> str:
    params = urllib.parse.urlencode({"q": query, "hl": "en-US", "gl": "US", "ceid": "US:en"})
    return f"https://news.google.com/rss/search?{params}"


def read_feed(section: str, query: str) -> list[dict[str, str | None]]:
    request = urllib.request.Request(feed_url(query), headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=25) as response:
        root = ET.fromstring(response.read())
    items: list[dict[str, str | None]] = []
    for item in root.findall("./channel/item"):
        title = (item.findtext("title") or "").strip()
        url = (item.findtext("link") or "").strip()
        published = (item.findtext("pubDate") or "").strip()
        source_node = item.find("source")
        source = (source_node.text or "SOURCE") .strip() if source_node is not None else "SOURCE"
        if not title or not url:
            continue
        items.append({"section": section, "source": source, "title": title, "url": url, "publishedAt": published or None})
    return items


def main() -> int:
    buckets: dict[str, list[dict[str, str | None]]] = {"INTERNATIONAL": [], "U.S. CULTURE": []}
    seen: set[str] = set()
    errors: list[str] = []
    for section, query in FEEDS:
        try:
            for item in read_feed(section, query):
                key = item["title"].lower() if item["title"] else ""
                if key in seen:
                    continue
                seen.add(key)
                buckets[item["section"]].append(item)
        except Exception as error:  # Keep the last good snapshot if a feed is temporarily unavailable.
            errors.append(f"{query}: {error}")

    if not any(buckets.values()):
        print("No news items were returned; preserving the previous snapshot.", file=sys.stderr)
        return 1

    items = buckets["INTERNATIONAL"][:4] + buckets["U.S. CULTURE"][:2]
    if len(items) < 6:
        remainder = [item for section, section_items in buckets.items() if section != "INTERNATIONAL" for item in section_items[2:]]
        items.extend(remainder[: 6 - len(items)])
    payload = {
        "status": "connected" if not errors else "partial",
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "refreshWindow": "12h",
        "items": items,
        "message": "Headlines are refreshed by GitHub Actions several times per day from source-linked public RSS results.",
    }
    OUTPUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(items)} news items to {OUTPUT}")
    if errors:
        print("Partial refresh: " + " | ".join(errors), file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
