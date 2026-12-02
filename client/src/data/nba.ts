import type { NBAResponse } from "../../../shared/integrations";
import snapshot from "./nba-snapshot.json";

export const NBA_SOURCES = snapshot.sources;
export const NBA_FALLBACK: NBAResponse = snapshot as NBAResponse;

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
  return { ...NBA_FALLBACK.shai, name: typeof body.athlete?.displayName === "string" ? body.athlete.displayName : NBA_FALLBACK.shai.name, seasonStats: [{ label: "PTS", value: find("avgPoints", NBA_FALLBACK.shai.seasonStats[0]?.value ?? "—") }, { label: "REB", value: find("avgRebounds", NBA_FALLBACK.shai.seasonStats[1]?.value ?? "—") }, { label: "AST", value: find("avgAssists", NBA_FALLBACK.shai.seasonStats[2]?.value ?? "—") }, { label: "FG%", value: find("fieldGoalPct", NBA_FALLBACK.shai.seasonStats[3]?.value ?? "—") }] };
}

export function parseNbaGameLog(value: unknown): NBAResponse["shai"]["lastGame"] {
  const body = value && typeof value === "object" ? value as Record<string, any> : {};
  const labels = Array.isArray(body.labels) ? body.labels : [];
  const events = body.events && typeof body.events === "object" ? body.events as Record<string, any> : {};
  const categories = Array.isArray(body.seasonTypes?.[0]?.categories) ? body.seasonTypes[0].categories : [];
  const category = categories.find((row: any) => /regular/i.test(row?.displayName ?? "")) ?? categories[0];
  const latest = category?.events?.[0];
  const event = latest ? events[String(latest.eventId)] ?? {} : {};
  const values = Array.isArray(latest?.stats) ? latest.stats : [];
  const stats = Object.fromEntries(values.map((entry: string, index: number) => [labels[index], entry]));
  const date = typeof event.gameDate === "string" ? new Date(event.gameDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : NBA_FALLBACK.shai.lastGame.date;
  const score = typeof event.score === "string" ? ` ${event.score}` : "";
  return { opponent: typeof event.opponent?.displayName === "string" ? event.opponent.displayName : NBA_FALLBACK.shai.lastGame.opponent, result: `${event.gameResult ?? NBA_FALLBACK.shai.lastGame.result}${score}`, date, stats: [{ label: "PTS", value: stats.PTS ?? "—" }, { label: "REB", value: stats.REB ?? "—" }, { label: "AST", value: stats.AST ?? "—" }, { label: "MIN", value: stats.MIN ?? "—" }] };
}

export function parseNbaInjuries(value: unknown): NBAResponse["injuries"] {
  const body = value && typeof value === "object" ? value as Record<string, any> : {};
  const group = Array.isArray(body.injuries) ? body.injuries.find((row: any) => row?.id === "25" || /oklahoma city/i.test(row?.displayName ?? "")) : null;
  return Array.isArray(group?.injuries) ? group.injuries.map((row: any) => ({ name: row?.athlete?.displayName ?? "Unknown player", status: row?.status ?? "Status unavailable", detail: row?.details?.detail ?? row?.details?.type ?? "Details unavailable", comment: row?.shortComment ?? "Provider did not include a short note.", returnDate: typeof row?.details?.returnDate === "string" ? row.details.returnDate : null })) : [];
}
