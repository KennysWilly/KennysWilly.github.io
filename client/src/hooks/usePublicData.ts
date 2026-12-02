import { useQuery } from "@tanstack/react-query";
import type { ActivityResponse, MusicResponse, ClipsResponse, TwitchStatusResponse, NBAResponse } from "../../../shared/integrations";
import { NBA_FALLBACK, NBA_SOURCES, parseNbaGameLog, parseNbaInjuries, parseNbaShai, parseNbaTeam } from "@/data/nba";

const isStaticBuild = import.meta.env.VITE_STATIC_BUILD === "true";
const LANYARD_URLS = [
  "https://api.lanyard.rest/v1/users/1181246957390413827",
  "https://lanyard.callen.page/v1/users/1181246957390413827",
];

async function readJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("This feed is taking a breather. Try again soon.");
  return response.json() as Promise<T>;
}

async function readPublicTwitchStatus(): Promise<TwitchStatusResponse> {
  const response = await fetch("https://decapi.me/twitch/uptime/kennyswillyy", { signal: AbortSignal.timeout(10000), cache: "no-store" });
  if (!response.ok) throw new Error("The public Twitch status check is unavailable.");
  const uptime = (await response.text()).trim();
  const live = Boolean(uptime) && !/\boffline\b/i.test(uptime);
  return { status: "connected", username: "kennyswillyy", live, viewerCount: null, followerCount: null, title: live ? "KennysWilly is live on Twitch." : "Twitch is offline.", message: live ? `Live for ${uptime}.` : "Twitch is currently offline.", startedAt: null, updatedAt: new Date().toISOString() };
}

async function readTwitchStatus(): Promise<TwitchStatusResponse> {
  if (!isStaticBuild) return readJson<TwitchStatusResponse>("/api/twitch");
  return readPublicTwitchStatus();
}

async function readNBA(): Promise<NBAResponse> {
  const [team, shai, gamelog, injuries] = await Promise.allSettled([
    readJson<unknown>(NBA_SOURCES.team),
    readJson<unknown>("https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/4278073"),
    readJson<unknown>("https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/4278073/gamelog"),
    readJson<unknown>(NBA_SOURCES.injuries),
  ]);
  const connected = [team, shai, gamelog, injuries].filter(result => result.status === "fulfilled").length;
  const parsedInjuries = injuries.status === "fulfilled" ? parseNbaInjuries(injuries.value) : [];
  return {
    ...NBA_FALLBACK,
    status: connected === 4 ? "connected" : connected ? "error" : "disconnected",
    updatedAt: new Date().toISOString(),
    team: team.status === "fulfilled" ? parseNbaTeam(team.value) : NBA_FALLBACK.team,
    shai: shai.status === "fulfilled" ? { ...parseNbaShai(shai.value), lastGame: gamelog.status === "fulfilled" ? parseNbaGameLog(gamelog.value) : NBA_FALLBACK.shai.lastGame } : NBA_FALLBACK.shai,
    injuries: parsedInjuries.length ? parsedInjuries : NBA_FALLBACK.injuries,
    sources: NBA_SOURCES,
    message: connected === 4 ? "Live ESPN numbers are current. NBA.com editorial lists are refreshed daily and source-linked." : "Some live numbers are taking a breather; the latest valid snapshot remains visible.",
  };
}

function staticActivity(value: unknown): ActivityResponse {
  const body = value && typeof value === "object" ? value as Record<string, any> : {};
  const data = body.data && typeof body.data === "object" ? body.data as Record<string, any> : {};
  const user = data.discord_user && typeof data.discord_user === "object" ? data.discord_user : {};
  const spotify = data.spotify && typeof data.spotify === "object" ? data.spotify : null;
  const timestamps = spotify?.timestamps && typeof spotify.timestamps === "object" ? spotify.timestamps : {};
  const spotifyPresence = spotify?.track_id && spotify?.song && spotify?.artist ? { name: String(spotify.song), artists: String(spotify.artist).split(/\s*[,;]\s*/).map(value => value.trim()).filter(Boolean), album: String(spotify.album ?? ""), image: typeof spotify.album_art_url === "string" ? spotify.album_art_url : "", url: `https://open.spotify.com/track/${spotify.track_id}`, startedAt: typeof timestamps.start === "number" ? timestamps.start : null, endsAt: typeof timestamps.end === "number" ? timestamps.end : null } : null;
  return { status: body.success === true ? "connected" : "error", username: String(user.global_name || user.username || "KennysWilly"), discordStatus: String(data.discord_status || "offline"), activities: [], spotify: spotifyPresence, listeningToSpotify: data.listening_to_spotify === true, updatedAt: new Date().toISOString(), ...(body.success === true ? {} : { message: "Discord activity is temporarily unavailable." }) };
}

async function readStaticActivity(): Promise<ActivityResponse> {
  let lastError: unknown;
  for (const url of LANYARD_URLS) { try { return staticActivity(await readJson<unknown>(url)); } catch (error) { lastError = error; } }
  throw lastError ?? new Error("The Lanyard activity feed is unavailable.");
}

export function useMusic() { return useQuery({ queryKey: ["music"], queryFn: () => readJson<MusicResponse>("/api/music"), refetchInterval: 30000, staleTime: 20000, retry: 1, enabled: !isStaticBuild }); }
export function useActivity() { return useQuery({ queryKey: ["activity"], queryFn: () => isStaticBuild ? readStaticActivity() : readJson<ActivityResponse>("/api/activity"), refetchInterval: 5000, staleTime: 4000, retry: 1 }); }
export function useClips(platform: "youtube" | "twitch") { return useQuery({ queryKey: ["clips", platform], queryFn: () => readJson<ClipsResponse>(`/api/clips?platform=${platform}`), staleTime: 300000, retry: 1, enabled: !isStaticBuild }); }
export function useTwitchStatus() { return useQuery({ queryKey: ["twitch-status"], queryFn: readTwitchStatus, refetchInterval: 15000, staleTime: 12000, retry: 1 }); }
export function useNBA() { return useQuery({ queryKey: ["nba"], queryFn: readNBA, initialData: NBA_FALLBACK, refetchInterval: 60000, staleTime: 45000, retry: 1 }); }
