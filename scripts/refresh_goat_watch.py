#!/usr/bin/env python3
"""Refresh the committed GOAT WATCH snapshot from public ESPN and NBA.com feeds."""
from __future__ import annotations

import json
import re
import sys
import urllib.request
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from typing import Any
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "client/src/data/nba-snapshot.json"
USER_AGENT = "Mozilla/5.0"
TEAM_URL = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/25"
SHAI_URL = "https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/4278073"
GAMELOG_URL = f"{SHAI_URL}/gamelog"
INJURIES_URL = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries"
MVP_CATEGORY_URL = "https://www.nba.com/news/category/kia-race-to-the-mvp-ladder"
POWER_CATEGORY_URL = "https://www.nba.com/news/category/power-rankings"
YOUTUBE_FEED_URL = "https://www.youtube.com/feeds/videos.xml?channel_id=UCrk3hPLM7Po9C6qheU-591w"
YOUTUBE_NS = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def fetch(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,application/json"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


def fetch_json(url: str) -> Any:
    return json.loads(fetch(url))


def latest_highlight(previous_id: str) -> tuple[str, str | None]:
    try:
        root = ElementTree.fromstring(fetch(YOUTUBE_FEED_URL))
        entries = root.findall("atom:entry", YOUTUBE_NS)
        candidates: list[str] = []
        for entry in entries:
            title = (entry.findtext("atom:title", default="", namespaces=YOUTUBE_NS) or "").lower()
            video_id = (entry.findtext("yt:videoId", default="", namespaces=YOUTUBE_NS) or "").strip()
            if re.fullmatch(r"[\w-]{11}", video_id) and re.search(r"shai|thunder|okc|nba|gilgeous", title):
                candidates.append(video_id)
        if candidates:
            return candidates[0], None
        return previous_id, "no Shai/Thunder-related YouTube highlight was found"
    except Exception as error:
        return previous_id, f"YouTube highlight: {error}"


def source_links(category_url: str, slug_hint: str) -> list[str]:
    html = fetch(category_url).decode("utf-8", "ignore")
    links: list[str] = []
    for link in re.findall(r"https://www\.nba\.com/news/[^\"\\]+", html):
        if "/category/" not in link and slug_hint in link and link not in links:
            links.append(link)
    return links


def article_jsonld(html: str) -> dict[str, Any]:
    marker = '"articleBody"'
    start = html.find(marker)
    if start < 0:
        raise ValueError("NBA article JSON-LD was not found")
    script_start = html.rfind("<script", 0, start)
    script_end = html.find("</script>", start)
    if script_start < 0 or script_end < 0:
        raise ValueError("NBA article JSON-LD script was not found")
    raw = html[html.find(">", script_start) + 1 : script_end]
    value = json.loads(raw)
    if not isinstance(value, dict):
        raise ValueError("NBA article JSON-LD was not an object")
    return value


def team_code(name: str) -> str:
    codes = {
        "Los Angeles Lakers": "LAL", "San Antonio Spurs": "SAS", "Miami Heat": "MIA",
        "Denver Nuggets": "DEN", "Houston Rockets": "HOU", "New York Knicks": "NYK",
        "Boston Celtics": "BOS", "Oklahoma City Thunder": "OKC", "Dallas Mavericks": "DAL",
        "Philadelphia 76ers": "PHI", "Portland Trail Blazers": "POR", "Minnesota Timberwolves": "MIN",
        "Detroit Pistons": "DET", "Washington Wizards": "WAS", "Atlanta Hawks": "ATL",
        "Brooklyn Nets": "BKN", "Golden State Warriors": "GSW", "Utah Jazz": "UTA",
        "Sacramento Kings": "SAC", "New Orleans Pelicans": "NOP", "Memphis Grizzlies": "MEM",
        "Cleveland Cavaliers": "CLE", "Orlando Magic": "ORL", "Toronto Raptors": "TOR",
        "Chicago Bulls": "CHI", "Indiana Pacers": "IND", "Charlotte Hornets": "CHA",
        "Milwaukee Bucks": "MIL", "Phoenix Suns": "PHX", "Los Angeles Clippers": "LAC",
    }
    return codes.get(name, name[:3].upper())


def parse_mvp(url: str) -> list[dict[str, Any]]:
    body = article_jsonld(fetch(url).decode("utf-8", "ignore")).get("articleBody", "")
    lines = [line.strip() for line in body.splitlines() if line.strip()]
    result: list[dict[str, Any]] = []
    for index, line in enumerate(lines):
        match = re.match(r"^(\d+)\.\s+(.+?),\s+(.+)$", line)
        if not match:
            continue
        rank, name, team = int(match.group(1)), match.group(2).strip(), match.group(3).strip()
        if rank > 10:
            continue
        detail = ""
        if index + 1 < len(lines) and lines[index + 1].lower().startswith("season stats:"):
            detail = re.sub(r"^season stats:\s*", "", lines[index + 1], flags=re.I).strip()
        result.append({"rank": rank, "name": name, "team": team_code(team), "detail": detail or "Season stats unavailable"})
    if len(result) < 5:
        raise ValueError("NBA.com MVP ladder did not contain enough ranked players")
    return result


def extract_embedded_array(html: str, key: str) -> list[dict[str, Any]]:
    marker = f'"{key}":['
    start = html.find(marker)
    if start < 0:
        raise ValueError(f"NBA.com embedded {key} data was not found")
    decoder = json.JSONDecoder()
    value, _ = decoder.raw_decode(html[start + len(marker) - 1 :])
    if not isinstance(value, list):
        raise ValueError(f"NBA.com embedded {key} data was not an array")
    return value


def parse_power(url: str) -> list[dict[str, Any]]:
    html = fetch(url).decode("utf-8", "ignore")
    result: list[dict[str, Any]] = []
    for row in extract_embedded_array(html, "powerRankings"):
        rank = row.get("currentWeekRank")
        name = row.get("teamName")
        if not isinstance(rank, int) or not isinstance(name, str):
            continue
        summary = unescape(str(row.get("powerRankSummary", "")))
        record = re.search(r"Record:\s*</strong>\s*([0-9-]+)", summary)
        last_week = row.get("lastWeekRank")
        detail = f"{record.group(1) if record else 'Record unavailable'} · last week {last_week if isinstance(last_week, int) else '—'}"
        result.append({"rank": rank, "name": name, "team": team_code(name), "detail": detail})
    result.sort(key=lambda item: item["rank"])
    if len(result) < 10:
        raise ValueError("NBA.com power rankings did not contain enough teams")
    return result


def parse_team(body: dict[str, Any]) -> dict[str, str]:
    team = body.get("team", {})
    records = team.get("record", {}).get("items", [])
    total = next((row for row in records if row.get("type") == "total"), {})
    logo = (team.get("logos") or [{}])[0].get("href")
    return {
        "name": team.get("displayName", "Oklahoma City Thunder"),
        "abbreviation": team.get("abbreviation", "OKC"),
        "record": total.get("summary", "Record unavailable"),
        "standing": team.get("standingSummary", "Conference standing unavailable"),
        "logo": logo or "https://a.espncdn.com/i/teamlogos/nba/500/okc.png",
    }


def parse_shai(body: dict[str, Any], gamelog: dict[str, Any]) -> dict[str, Any]:
    athlete = body.get("athlete", {})
    stats = athlete.get("statsSummary", {}).get("statistics", [])
    by_name = {row.get("name"): str(row.get("displayValue")) for row in stats if isinstance(row, dict)}
    season_stats = [
        {"label": "PTS", "value": by_name.get("avgPoints", "Unavailable")},
        {"label": "REB", "value": by_name.get("avgRebounds", "Unavailable")},
        {"label": "AST", "value": by_name.get("avgAssists", "Unavailable")},
        {"label": "FG%", "value": by_name.get("fieldGoalPct", "Unavailable")},
    ]
    labels = gamelog.get("labels", [])
    events = gamelog.get("events", {})
    regular = (gamelog.get("seasonTypes") or [{}])[0].get("categories", [])
    category = next((row for row in regular if row.get("displayName", "").lower() in {"regular season", "regular"}), regular[0] if regular else {})
    latest = (category.get("events") or [{}])[0]
    event = events.get(str(latest.get("eventId")), {})
    values = latest.get("stats") or []
    value_by_label = {labels[i]: value for i, value in enumerate(values) if i < len(labels)}
    date = event.get("gameDate", "")[:10]
    date_text = date or "Latest game"
    if date:
        date_text = datetime.fromisoformat(date).strftime("%b %-d, %Y")
    result = event.get("gameResult", "")
    score = event.get("score", "")
    if score and result:
        result = f"{result} {score}"
    last_game = {
        "opponent": (event.get("opponent") or {}).get("displayName", "Opponent unavailable"),
        "result": result or "Result unavailable",
        "date": date_text,
        "stats": [
            {"label": "PTS", "value": value_by_label.get("PTS", "—")},
            {"label": "REB", "value": value_by_label.get("REB", "—")},
            {"label": "AST", "value": value_by_label.get("AST", "—")},
            {"label": "MIN", "value": value_by_label.get("MIN", "—")},
        ],
    }
    return {"name": athlete.get("displayName", "Shai Gilgeous-Alexander"), "seasonStats": season_stats, "lastGame": last_game}


def parse_injuries(body: dict[str, Any]) -> list[dict[str, Any]]:
    group = next((row for row in body.get("injuries", []) if row.get("id") == "25" or "oklahoma city" in row.get("displayName", "").lower()), {})
    result = []
    for row in group.get("injuries", []):
        details = row.get("details") or {}
        result.append({
            "name": (row.get("athlete") or {}).get("displayName", "Unknown player"),
            "status": row.get("status", "Status unavailable"),
            "detail": details.get("detail") or details.get("type") or "Details unavailable",
            "comment": row.get("shortComment", "Provider did not include a short note."),
            "returnDate": details.get("returnDate") if isinstance(details.get("returnDate"), str) else None,
        })
    return result


def main() -> int:
    previous = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    now = datetime.now(timezone.utc).isoformat()
    errors: list[str] = []
    try:
        mvp_url = source_links(MVP_CATEGORY_URL, "mvp-ladder")[0]
        mvp = parse_mvp(mvp_url)
    except Exception as error:
        errors.append(f"MVP: {error}")
        mvp_url, mvp = previous.get("sources", {}).get("mvp", ""), previous.get("mvpLadder", [])
    try:
        power_url = source_links(POWER_CATEGORY_URL, "power-rankings")[0]
        power = parse_power(power_url)
    except Exception as error:
        errors.append(f"power rankings: {error}")
        power_url, power = previous.get("sources", {}).get("power", ""), previous.get("powerRankings", [])
    try:
        team_body, shai_body, gamelog_body, injuries_body = [fetch_json(url) for url in (TEAM_URL, SHAI_URL, GAMELOG_URL, INJURIES_URL)]
        team, shai, injuries = parse_team(team_body), parse_shai(shai_body, gamelog_body), parse_injuries(injuries_body)
        if not injuries and previous.get("injuries"):
            injuries = previous["injuries"]
            errors.append("injuries: provider returned an empty OKC list")
    except Exception as error:
        errors.append(f"ESPN: {error}")
        team, shai, injuries = previous.get("team", {}), previous.get("shai", {}), previous.get("injuries", [])
    highlight_video_id, highlight_error = latest_highlight(previous.get("highlightVideoId", "I2z9s3ptGtg"))
    if highlight_error:
        errors.append(highlight_error)
    if not team or not shai or not mvp or not power:
        print("The refresh did not produce a complete snapshot; preserving the previous file.", file=sys.stderr)
        return 1
    payload = {
        "status": "connected" if not errors else "partial",
        "updatedAt": now,
        "sourceUpdatedAt": now,
        "team": team,
        "shai": shai,
        "injuries": injuries,
        "mvpLadder": mvp,
        "powerRankings": power,
        "highlightVideoId": highlight_video_id,
        "sources": {"team": TEAM_URL, "shai": "https://www.espn.com/nba/player/_/id/4278073/shai-gilgeous-alexander", "injuries": INJURIES_URL, "mvp": mvp_url, "power": power_url},
        "message": "GOAT WATCH snapshot refreshed daily from ESPN and NBA.com; live browser feeds may refresh more often." if not errors else "GOAT WATCH refreshed with the latest available provider data; any temporarily empty feed kept its last valid snapshot.",
    }
    OUTPUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote GOAT WATCH snapshot to {OUTPUT}")
    if errors:
        print("Partial refresh: " + " | ".join(errors), file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
