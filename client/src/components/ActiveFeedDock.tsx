import { ArrowUpRight, Headphones, Radio, Twitch } from "lucide-react";
import { useActivity, useTwitchStatus } from "@/hooks/usePublicData";

export default function ActiveFeedDock() {
  const twitch = useTwitchStatus();
  const activity = useActivity();
  const live = twitch.data?.status === "connected" && twitch.data.live;
  const spotify = activity.data?.listeningToSpotify ? activity.data.spotify : null;
  const hasActiveFeed = Boolean(live || spotify);
  if (!hasActiveFeed) return null;

  const twitchParent = typeof window === "undefined" ? "localhost" : window.location.hostname;
  const playerUrl = `https://player.twitch.tv/?channel=kennyswillyy&parent=${encodeURIComponent(twitchParent)}`;

  if (live) {
    return <aside className="active-feed-dock active-feed-twitch" aria-label="KennysWilly live Twitch feed">
      <div className="active-feed-topline"><span><Radio size={13} /> ACTIVE FEED</span><strong><span className="active-feed-pulse" /> LIVE</strong></div>
      <div className="active-feed-label"><Twitch size={15} /> KENNYSWILLY / TWITCH</div>
      <iframe className="active-feed-player" title="KennysWilly live Twitch feed" src={playerUrl} allowFullScreen />
      <div className="active-feed-footer"><span>{twitch.data?.title || "Live on Twitch now."}</span><a href="https://www.twitch.tv/kennyswillyy" target="_blank" rel="noopener noreferrer" aria-label="Open KennysWilly Twitch channel"><ArrowUpRight size={15} /></a></div>
    </aside>;
  }

  return <aside className="active-feed-dock active-feed-spotify" aria-label="KennysWilly active Spotify feed">
    <div className="active-feed-topline"><span><Headphones size={13} /> ACTIVE FEED</span><strong>NOW PLAYING</strong></div>
    <div className="active-feed-spotify-main"><a className="active-feed-vinyl" href={spotify!.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${spotify!.name} on Spotify`}><img src={spotify!.image} alt={`${spotify!.album} album art`} /><span /></a><div><span className="active-feed-label">SPOTIFY / LIVE ROTATION</span><strong>{spotify!.name}</strong><small>{spotify!.artists.join(" / ")}</small></div></div>
    <div className="active-feed-footer"><span>{spotify!.album}</span><a href={spotify!.url} target="_blank" rel="noopener noreferrer" aria-label="Open track on Spotify"><ArrowUpRight size={15} /></a></div>
  </aside>;
}
