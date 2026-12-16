export type IntegrationStatus = "connected" | "disconnected" | "error";
export type ClipPlatform = "youtube" | "twitch";

export interface Album {
  id: string;
  name: string;
  artist: string;
  image: string;
  alternateImage?: string;
  url: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  image: string;
  url: string;
  /** null means the provider did not supply a total; never a guessed count. */
  totalTracks: number | null;
}

export interface NowPlaying {
  name: string;
  artists: string[];
  album: string;
  image: string;
  url: string;
  progressMs: number;
  durationMs: number;
  isPlaying: boolean;
}

export interface RecentTrack extends NowPlaying {
  /** Provider timestamp for when the track was played, when supplied. */
  playedAt: string | null;
}

export interface MusicResponse {
  status: IntegrationStatus;
  albums: Album[];
  playlists: Playlist[];
  nowPlaying: NowPlaying | null;
  recentlyPlayed: RecentTrack[];
  topArtists: string[];
  playbackStatus: "playing" | "paused" | "inactive" | "disconnected" | "error";
  message?: string;
  /** UTC timestamp of this server snapshot, not the track's release date. */
  updatedAt: string;
}

export interface LiveActivity {
  id: string;
  name: string;
  type: number;
  details: string;
  state: string;
  platform: string;
  largeImage: string;
  largeText: string;
  smallImage: string;
  smallText: string;
  url: string;
  startedAt: number | null;
  endsAt: number | null;
}

export interface PresenceSpotify {
  name: string;
  artists: string[];
  album: string;
  image: string;
  url: string;
  startedAt: number | null;
  endsAt: number | null;
}

export interface ActivityResponse {
  status: IntegrationStatus;
  username: string;
  discordStatus: string;
  activities: LiveActivity[];
  spotify: PresenceSpotify | null;
  listeningToSpotify: boolean;
  updatedAt: string;
  message?: string;
}

export interface Clip {
  id: string;
  platform: ClipPlatform;
  title: string;
  publishedAt?: string;
  thumbnail: string;
  url: string;
  /** Twitch embeds require the frontend to append parent=window.location.hostname. */
  embedUrl: string;
  views: number | null;
  /** Display duration, such as 2:34 or 1:02:34; omitted when unavailable. */
  duration?: string;
}

export interface ClipsResponse {
  status: IntegrationStatus;
  clips: Clip[];
  message?: string;
  rankingLabel: string;
}

export interface TwitchStatusResponse {
  status: IntegrationStatus;
  username: string;
  live: boolean;
  viewerCount: number | null;
  followerCount: number | null;
  title: string;
  startedAt: string | null;
  updatedAt: string;
  message?: string;
}

export interface NBAListEntry { rank: number; name: string; team: string; detail: string; }
export interface NBAInjury { name: string; status: string; detail: string; comment: string; returnDate: string | null; }
export interface NBAResponse {
  status: IntegrationStatus;
  updatedAt: string;
  sourceUpdatedAt: string;
  team: { name: string; abbreviation: string; record: string; standing: string; logo: string };
  shai: { name: string; seasonStats: Array<{ label: string; value: string }>; lastGame: { opponent: string; result: string; date: string; stats: Array<{ label: string; value: string }> } };
  injuries: NBAInjury[];
  mvpLadder: NBAListEntry[];
  powerRankings: NBAListEntry[];
  highlightVideoId?: string;
  sources: { team: string; shai: string; injuries: string; mvp: string; power: string };
  message?: string;
}
