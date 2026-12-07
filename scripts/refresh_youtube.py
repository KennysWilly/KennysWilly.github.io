"""Refresh the newest public YouTube uploads used by the static homepage."""
from __future__ import annotations

import json
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "client/src/data/youtube-snapshot.json"
CHANNEL_ID = "UCrk3hPLM7Po9C6qheU-591w"
FEED_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
NS = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
MAX_VIDEOS = 6


def text(element: ElementTree.Element | None) -> str:
    return (element.text or "").strip() if element is not None else ""


def main() -> int:
    try:
        request = urllib.request.Request(FEED_URL, headers={"User-Agent": "KennysWilly refresh bot/1.0"})
        with urllib.request.urlopen(request, timeout=30) as response:
            root = ElementTree.fromstring(response.read())
        clips = []
        for entry in root.findall("atom:entry", NS)[:MAX_VIDEOS]:
            video_id = text(entry.find("yt:videoId", NS))
            title = text(entry.find("atom:title", NS))
            published = text(entry.find("atom:published", NS))
            if not re.fullmatch(r"[\w-]{11}", video_id) or not title:
                continue
            clips.append({
                "id": video_id,
                "platform": "youtube",
                "title": title,
                "publishedAt": published,
                "thumbnail": f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
                "url": f"https://www.youtube.com/watch?v={video_id}",
                "embedUrl": f"https://www.youtube-nocookie.com/embed/{video_id}",
                "views": None,
            })
        if not clips:
            raise RuntimeError("YouTube RSS returned no public videos")
        payload = {
            "updatedAt": datetime.now(timezone.utc).isoformat(),
            "status": "connected",
            "rankingLabel": "Newest public YouTube uploads · refreshed daily",
            "clips": clips,
        }
        OUTPUT.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        print(f"Wrote {len(clips)} newest YouTube videos to {OUTPUT}")
        return 0
    except Exception as error:
        print(f"YouTube refresh failed; preserving the previous snapshot: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
