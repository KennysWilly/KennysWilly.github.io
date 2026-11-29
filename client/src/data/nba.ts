import type { NBAResponse } from "../../../shared/integrations";

export const NBA_SOURCES = {
  team: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/25",
  shai: "https://www.espn.com/nba/player/_/id/4278073/shai-gilgeous-alexander",
  injuries: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries",
  mvp: "https://www.nba.com/news/kia-mvp-ladder-nov-27-2026",
  power: "https://www.nba.com/news/power-rankings-2026-27-week-6",
} as const;

const entries = (rows: readonly (readonly [number, string, string, string])[]) => rows.map(([rank, name, team, detail]) => ({ rank, name, team, detail }));
const mvpLadder = entries([
  [1, "Luka Dončić", "LAL", "36.6 PPG · 6.6 RPG · 7.7 APG"], [2, "Victor Wembanyama", "SAS", "30.7 PPG · 12.5 RPG · 3.8 BPG"], [3, "Giannis Antetokounmpo", "MIA", "28.4 PPG · 12.7 RPG · 5.4 APG"], [4, "Nikola Jokić", "DEN", "24.6 PPG · 10.9 RPG · 8.9 APG"], [5, "Alperen Şengün", "HOU", "22.0 PPG · 9.3 RPG · 7.2 APG"], [6, "Karl-Anthony Towns", "NYK", "21.2 PPG · 13.6 RPG · 4.2 APG"], [7, "Jayson Tatum", "BOS", "27.3 PPG · 6.8 RPG · 6.8 APG"], [8, "Shai Gilgeous-Alexander", "OKC", "32.1 PPG · 4.1 RPG · 4.7 APG"], [9, "Cooper Flagg", "DAL", "24.3 PPG · 6.3 RPG · 6.7 APG"], [10, "Tyrese Maxey", "PHI", "25.9 PPG · 3.3 RPG · 5.7 APG"],
] as const);
const powerRankings = entries([
  [1, "San Antonio Spurs", "SAS", "14-3 · last week 1"], [2, "Los Angeles Lakers", "LAL", "14-3 · last week 4"], [3, "Philadelphia 76ers", "PHI", "14-3 · last week 5"], [4, "Miami Heat", "MIA", "10-6 · last week 10"], [5, "Houston Rockets", "HOU", "12-5 · last week 2"], [6, "New York Knicks", "NYK", "11-6 · last week 11"], [7, "Denver Nuggets", "DEN", "10-5 · last week 9"], [8, "Minnesota Timberwolves", "MIN", "12-5 · last week 7"], [9, "Boston Celtics", "BOS", "11-6 · last week 3"], [10, "Portland Trail Blazers", "POR", "10-6 · last week 6"], [14, "Oklahoma City Thunder", "OKC", "10-7 · last week 8"],
] as const);

export const NBA_FALLBACK: NBAResponse = {
  status: "disconnected", updatedAt: "2026-11-28T00:00:00.000Z", sourceUpdatedAt: "2026-11-28T00:00:00.000Z",
  team: { name: "Oklahoma City Thunder", abbreviation: "OKC", record: "10-9", standing: "Current ESPN team snapshot", logo: "https://a.espncdn.com/i/teamlogos/nba/500/okc.png" },
  shai: { name: "Shai Gilgeous-Alexander", seasonStats: [{ label: "PTS", value: "32.1" }, { label: "REB", value: "4.1" }, { label: "AST", value: "4.7" }, { label: "FG%", value: "48.0" }], lastGame: { opponent: "Minnesota Timberwolves", result: "L 113–106", date: "Nov 26, 2026", stats: [{ label: "PTS", value: "32" }, { label: "REB", value: "3" }, { label: "AST", value: "5" }, { label: "MIN", value: "37" }] } },
  injuries: ["Nikola Topic", "Aday Mara", "Jaylin Williams", "Jalen Williams", "Thomas Sorber", "Cason Wallace", "Chet Holmgren"].map(name => ({ name, status: "Listed by ESPN", detail: "Live status unavailable in fallback", comment: "Open ESPN for the current provider status.", returnDate: null })), mvpLadder, powerRankings, sources: NBA_SOURCES,
  message: "Using the verified Nov. 28 snapshot while the live feed connects.",
};

export function parseNbaTeam(value: unknown): NBAResponse["team"] {
  const body = value && typeof value === "object" ? value as Record<string, any> : {};
  const team = body.team && typeof body.team === "object" ? body.team : {};
  const total = Array.isArray(team.record?.items) ? team.record.items.find((row: any) => row?.type === "total") : null;
  return { name: typeof team.displayName === "string" ? team.displayName : NBA_FALLBACK.team.name, abbreviation: typeof team.abbreviation === "string" ? team.abbreviation : "OKC", record: typeof total?.summary === "string" ? total.summary : NBA_FALLBACK.team.record, standing: typeof team.standingSummary === "string" ? team.standingSummary : NBA_FALLBACK.team.standing, logo: typeof team.logos?.[0]?.href === "string" ? team.logos[0].href : NBA_FALLBACK.team.logo };
}

export function parseNbaShai(value: unknown): NBAResponse["shai"] {
  const body = value && typeof value === "object" ? value as Record<string, any> : {};
  const statistics = Array.isArray(body.athlete?.statsSummary?.statistics) ? body.athlete.statsSummary.statistics : [];
  const find = (name: string, fallback: string) => statistics.find((row: any) => row?.name === name)?.displayValue ?? fallback;
  return { ...NBA_FALLBACK.shai, name: typeof body.athlete?.displayName === "string" ? body.athlete.displayName : NBA_FALLBACK.shai.name, seasonStats: [{ label: "PTS", value: find("avgPoints", "32.1") }, { label: "REB", value: find("avgRebounds", "4.1") }, { label: "AST", value: find("avgAssists", "4.7") }, { label: "FG%", value: find("fieldGoalPct", "48.0") }] };
}

export function parseNbaInjuries(value: unknown): NBAResponse["injuries"] {
  const body = value && typeof value === "object" ? value as Record<string, any> : {};
  const group = Array.isArray(body.injuries) ? body.injuries.find((row: any) => row?.id === "25" || /oklahoma city/i.test(row?.displayName ?? "")) : null;
  return Array.isArray(group?.injuries) ? group.injuries.map((row: any) => ({ name: row?.athlete?.displayName ?? "Unknown player", status: row?.status ?? "Status unavailable", detail: row?.details?.detail ?? row?.details?.type ?? "Details unavailable", comment: row?.shortComment ?? "Provider did not include a short note.", returnDate: typeof row?.details?.returnDate === "string" ? row.details.returnDate : null })) : [];
}
