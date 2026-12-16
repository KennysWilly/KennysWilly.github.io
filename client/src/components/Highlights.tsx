import { useEffect, useState } from "react";
import { ArrowUpRight, Eye, Instagram, Play, Youtube } from "lucide-react";
import { publicHighlights } from "@/data/content";
import youtubeSnapshot from "@/data/youtube-snapshot.json";
import { useClips } from "@/hooks/usePublicData";
import type { Clip } from "../../../shared/integrations";

type DisplayClip = Clip & { category?: string };
type Platform = "youtube" | "tiktok";

function TikTokMark({ size = 16 }: { size?: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h3c.4 2.6 2 4.2 4 4.5v3.1a8 8 0 0 1-4-1.5v7a5.2 5.2 0 1 1-5.2-5.2h1.1v3.1a2.1 2.1 0 1 0 1.1 2V3Z" fill="currentColor" /></svg>; }

export default function Highlights() {
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [selected, setSelected] = useState<DisplayClip | null>(null);
  const query = useClips("youtube");
  const live = query.data?.status === "connected";
  const staticClips: DisplayClip[] = youtubeSnapshot.clips.length ? youtubeSnapshot.clips.map(clip => ({ ...clip, platform: "youtube" as const })) : publicHighlights;
  const clips: DisplayClip[] = platform === "youtube" ? (live ? query.data!.clips : staticClips) : [];

  useEffect(() => {
    if (platform === "youtube") setSelected(current => clips.find(clip => clip.id === current?.id) ?? clips[0] ?? null);
  }, [platform, live, clips.length]);

  const chooseClip = (clip: DisplayClip) => setSelected(clip);
  const playerClip = selected ?? clips[0];

  return <section className="section highlights-section" id="clips" aria-labelledby="clips-title">
    <div className="section-top"><div><div className="eyebrow">02 / THE GOOD STUFF</div><h2 id="clips-title">YOU HAD TO<br />BE THERE<span className="orange-text">.</span></h2></div><div className="clips-intro"><p>No filler. Just the clips worth opening.<br />Hoops takes, gaming, and whatever happened on stream.</p><div className="platform-tabs" role="group" aria-label="Video platform"><button className={platform === "youtube" ? "selected" : ""} aria-pressed={platform === "youtube"} onClick={() => setPlatform("youtube")}><Youtube size={16} /> YOUTUBE</button><button className={platform === "tiktok" ? "selected" : ""} aria-pressed={platform === "tiktok"} onClick={() => setPlatform("tiktok")}><TikTokMark /> TIKTOK</button><a className="platform-link" href="https://instagram.com/kennyswilly" target="_blank" rel="noopener noreferrer"><Instagram size={16} /> INSTAGRAM <ArrowUpRight size={14} /></a></div></div></div>
    {platform === "youtube" && playerClip ? <div className="youtube-featured"><div className="youtube-featured-copy"><span className="tiny-label">NOW LOADED / CHOOSE A CLIP BELOW</span><h3>{playerClip.title}</h3><p>Pick any clip in the archive and it replaces this player.</p><a className="text-link" href={playerClip.url} target="_blank" rel="noopener noreferrer">OPEN ON YOUTUBE <ArrowUpRight size={16} /></a></div><iframe loading="lazy" key={playerClip.id} title={playerClip.title} src={`${playerClip.embedUrl}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div> : null}
    {platform === "tiktok" ? <div className="tiktok-featured"><div className="tiktok-featured-copy"><span className="tiktok-stamp"><TikTokMark /> TIKTOK / QUICK CUTS</span><h3>THE SHORT<br />VERSION<span className="orange-text">.</span></h3><p>Open the KennysWilly TikTok feed for the latest cuts. TikTok’s public player needs a specific video URL and its generic profile embed has been unreliable in static browsers, so this panel keeps the link clean instead of faking a player.</p><a className="brutal-button purple" href="https://www.tiktok.com/@kennyswilly9" target="_blank" rel="noopener noreferrer">OPEN TIKTOK <ArrowUpRight size={18} /></a></div><div className="tiktok-profile-card"><TikTokMark size={68} /><strong>@kennyswilly9</strong><span>THE LATEST CUTS LIVE HERE</span><a href="https://www.tiktok.com/@kennyswilly9" target="_blank" rel="noopener noreferrer">VIEW PROFILE <ArrowUpRight size={16} /></a></div></div> : clips.length ? <div className="clip-grid" aria-label="Choose a clip for the player">{clips.slice(0, 3).map((clip, index) => <article className={`clip-card ${playerClip?.id === clip.id ? "is-selected" : ""}`} key={clip.id}><button className="clip-image" onClick={() => chooseClip(clip)} aria-label={`Load ${clip.title} in the main player`} aria-pressed={playerClip?.id === clip.id}><img src={clip.thumbnail} alt="" loading="lazy" /><span className="clip-number">0{index + 1}</span><span className="play-circle"><Play size={24} fill="currentColor" /></span><span className="clip-platform"><Youtube size={15} /> {playerClip?.id === clip.id ? "LOADED" : "LOAD PLAYER"}</span></button><div className="clip-body"><span className="tiny-label">{clip.category ?? "FROM THE STREAM"}</span><h3><button onClick={() => chooseClip(clip)}>{clip.title}</button></h3><div><span><Eye size={15} />{clip.views === null ? "Views unavailable" : `${!live ? "~" : ""}${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(clip.views)} views`}</span><a href={clip.url} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${clip.title} on YouTube`}><ArrowUpRight size={20} /></a></div></div></article>)}</div> : <div className="clips-empty"><Youtube size={44} /><div><h3>{query.isLoading ? "Checking the clips…" : live ? "No public highlights returned." : "The archive is taking a breather."}</h3><p>{live ? "No public clips were returned in the current window." : "The public YouTube picks are unavailable right now. Head to the channel for the full archive."}</p></div><a className="brutal-button purple" href="https://youtube.com/@kennyswillyy" target="_blank" rel="noopener noreferrer">EXPLORE YOUTUBE <ArrowUpRight size={18} /></a></div>}
    <div className="clips-footer"><p className="source-note">{platform === "tiktok" ? "TikTok profile link provided by KennysWilly. Specific-video embeds are not shown without a verified video URL." : live ? query.data?.rankingLabel : `${youtubeSnapshot.rankingLabel} · last checked ${new Date(youtubeSnapshot.updatedAt).toLocaleDateString()}.`}{query.isError ? " Live refresh unavailable; the newest saved uploads remain accessible." : ""}</p><a className="text-link" href={platform === "tiktok" ? "https://www.tiktok.com/@kennyswilly9" : "https://youtube.com/@kennyswillyy"} target="_blank" rel="noopener noreferrer">{platform === "tiktok" ? "OPEN TIKTOK" : "THERE’S MORE OVER HERE"} <ArrowUpRight size={18} /></a></div>
  </section>;
}
