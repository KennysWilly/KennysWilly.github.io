import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart, Instagram, Radio, Twitch, Youtube } from "lucide-react";
import { socials } from "@/data/content";
import { useTwitchStatus } from "@/hooks/usePublicData";

function SocialIcon({ id, size = 30 }: { id: string; size?: number }) {
  if (id === "twitch") return <Twitch size={size} />;
  if (id === "youtube") return <Youtube size={size} />;
  if (id === "instagram") return <Instagram size={size} />;
  if (id === "tip") return <Heart size={size} />;
  if (id === "x") return <span className="x-icon">𝕏</span>;
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3h3c.4 2.7 2 4.3 4 4.5v3a8 8 0 0 1-4-1.5v7a5 5 0 1 1-5-5h1v3a2 2 0 1 0 1 2Z" fill="currentColor" /></svg>;
}

export function BasketballSection() {
  return <section className="section basketball-section" id="basketball" aria-labelledby="basketball-title">
    <div className="section-top"><div><div className="eyebrow">02 / THE SHORT FORM</div><h2 id="basketball-title">YOUTUBE<br />SHORTS<span className="orange-text">.</span></h2></div><div className="basketball-intro"><p>Hoops takes, gaming, and the clips worth opening.<br />Play them here or take the long way to YouTube.</p><a className="text-link" href="https://youtube.com/@kennyswillyy" target="_blank" rel="noopener noreferrer">OPEN YOUTUBE <ArrowUpRight size={17} /></a></div></div>
    <div className="shorts-archive"><div className="shorts-archive-copy"><span className="tiktok-stamp">YOUTUBE / SHORTS</span><h3>THE QUICK<br />ARCHIVE<span className="orange-text">.</span></h3><p>Real public uploads, real thumbnails, and a player that already works with the site.</p><div className="tiktok-meta"><span><Youtube size={15} /> VERIFIED SHORTS</span><span>OPEN / WATCH / REPEAT</span></div></div><div className="shorts-archive-link"><Youtube size={52} /><strong>THE CLIPS ARE<br />RIGHT THIS WAY.</strong><a className="text-link" href="https://youtube.com/@kennyswillyy" target="_blank" rel="noopener noreferrer">BROWSE SHORTS <ArrowUpRight size={17} /></a></div></div>
  </section>;
}

export function TwitchSection() {
  const query = useTwitchStatus();
  const status = query.data;
  const connected = status?.status === "connected";
  const live = connected && status.live;
  const trailerRef = useRef<HTMLVideoElement>(null);
  const playerTimeoutRef = useRef<number | null>(null);
  const [trailerStarted, setTrailerStarted] = useState(false);
  const [streamPlayerFailed, setStreamPlayerFailed] = useState(false);
  const twitchParent = typeof window === "undefined" ? "localhost" : window.location.hostname || "localhost";
  const playerUrl = `https://player.twitch.tv/?channel=kennyswillyy&parent=${encodeURIComponent(twitchParent)}&autoplay=true&muted=true`;

  useEffect(() => {
    if (playerTimeoutRef.current !== null) window.clearTimeout(playerTimeoutRef.current);
    setStreamPlayerFailed(false);
    if (!live) return;
    playerTimeoutRef.current = window.setTimeout(() => setStreamPlayerFailed(true), 9000);
    return () => {
      if (playerTimeoutRef.current !== null) window.clearTimeout(playerTimeoutRef.current);
    };
  }, [live, playerUrl]);

  const markStreamPlayerReady = () => {
    if (playerTimeoutRef.current !== null) window.clearTimeout(playerTimeoutRef.current);
    setStreamPlayerFailed(false);
  };

  const turnTrailerSoundOn = () => {
    const trailer = trailerRef.current;
    if (!trailer) return;
    trailer.muted = false;
    trailer.volume = 1;
    setTrailerStarted(true);
    void trailer.play();
  };

  const showTrailer = !live || streamPlayerFailed;
  return <section className="section twitch-section" id="twitch" aria-labelledby="twitch-title">
    <div className={`twitch-panel ${live ? "is-live" : ""}`}>
      <div className="twitch-copy"><div className="eyebrow"><Twitch size={15} /> 01 / THE MAIN STAGE <span className="console-slash">///</span> FIRST STOP</div><h2 id="twitch-title">WHERE THE<br />MAGIC HAPPENS<span className="orange-text">.</span></h2><p>{live ? status.title || "KennysWilly is live on Twitch." : "KennysWilly is not live right now."}</p><a className={`brutal-button purple ${live ? "twitch-watch-live" : ""}`} href="https://www.twitch.tv/kennyswillyy" target="_blank" rel="noopener noreferrer">{live ? "WATCH LIVE NOW" : "OPEN CHANNEL TRAILER"} <ArrowUpRight size={18} /></a></div>
      <div className="twitch-console"><div className="twitch-console-top"><span className={`twitch-live-badge ${live ? "is-live" : ""}`}><Radio size={17} /> {query.isLoading ? "CHECKING STATUS" : live ? "LIVE NOW" : "NOT LIVE"}</span><span className="console-code">KW—01 / {live ? "ON AIR" : "STANDBY"}</span></div><div className={`twitch-player-stage ${live ? "is-live" : "is-offline"}`}>{showTrailer ? <div className="trailer-shell"><video ref={trailerRef} className="twitch-live-player twitch-trailer-video" title="KennysWilly channel trailer" autoPlay muted loop playsInline controls={trailerStarted} preload="auto" onPlay={() => setTrailerStarted(true)}><source src="/twitch-trailer.mp4" type="video/mp4" />Your browser does not support the channel trailer video.</video>{!trailerStarted && <button className="trailer-play" type="button" onClick={() => void trailerRef.current?.play()} aria-label="Play channel trailer"><span>PLAY</span></button>}{trailerStarted && <button className="trailer-sound" type="button" onClick={turnTrailerSoundOn} aria-label="Turn on channel trailer sound"><span>SOUND ON</span></button>}</div> : <iframe loading="eager" className="twitch-live-player" title="KennysWilly live on Twitch" src={playerUrl} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen onLoad={markStreamPlayerReady} onError={() => setStreamPlayerFailed(true)} />}</div><div className="twitch-channel-line"><span>@kennyswillyy</span><span>{live ? "TRANSMITTING" : "NOT LIVE"}</span></div><p className="twitch-note">{live ? (streamPlayerFailed ? "The live player could not load here. Playing the channel trailer instead." : "Live on Twitch now. Open the channel for full chat and controls.") : status?.message ?? "KennysWilly is not live right now. The trailer is ready below."}</p><div className="twitch-network-links"><a className="text-link twitch-primary-link" href="https://www.twitch.tv/kennyswillyy" target="_blank" rel="noopener noreferrer"><Twitch size={15} /> {live ? "OPEN THE LIVE CHANNEL" : "OPEN TWITCH CHANNEL"} <ArrowUpRight size={17} /></a><a className="network-link" href="https://youtube.com/@kennyswillyy" target="_blank" rel="noopener noreferrer"><Youtube size={15} /> YOUTUBE</a><a className="network-link" href="https://kick.com/kennyswilly" target="_blank" rel="noopener noreferrer">KICK <ArrowUpRight size={14} /></a></div></div>
    </div>
  </section>;
}
export function StreamForms() {
  const forms = [
    { id: "kenfessions", label: "KENFESSIONS", eyebrow: "KENNYSWILLY KENFESSIONS", url: "https://app.youform.com/forms/bcyxlxpr" },
    { id: "hot-takes", label: "HOT TAKES", eyebrow: "HOT TAKES", url: "https://app.youform.com/forms/r6kg1fd0" },
    { id: "ideas", label: "STREAM IDEAS", eyebrow: "IDEAS FOR STREAM", url: "https://app.youform.com/forms/ovdj0zhb" },
    { id: "mods", label: "MOD APPLICATION", eyebrow: "MOD APPLICATION", url: "https://app.youform.com/forms/atybmmih" },
  ];
  const [selected, setSelected] = useState(forms[0]);
  return <section className="section stream-forms-section" id="forms" aria-labelledby="forms-title"><div className="section-top"><div><div className="eyebrow">03 / THE SUBMISSIONS</div><h2 id="forms-title">SEND IT<br />IN<span className="orange-text">.</span></h2></div><p>Pick an inbox.<br />Step into the dock.</p></div><div className="form-dock"><div className="form-dock-tabs" role="tablist" aria-label="KennysWilly forms">{forms.map(form => <button key={form.id} role="tab" aria-selected={selected.id === form.id} className={selected.id === form.id ? "selected" : ""} onClick={() => setSelected(form)}><span>0{forms.indexOf(form) + 1}</span>{form.label}</button>)}</div><div className="stream-form-card confession-form-card"><div className="card-overline"><span>{selected.eyebrow}</span><span>YOUFORM / LIVE INBOX</span></div><div className="confession-reveal"><div className="confession-cover"><strong>{selected.label}</strong><span>HOVER TO OPEN THE FORM</span></div><iframe key={selected.id} title={selected.eyebrow} src={selected.url} loading="lazy">Loading the {selected.label} form…</iframe></div><div className="form-dock-footer"><span>FORM {forms.indexOf(selected) + 1} / {forms.length}</span><a href={selected.url} target="_blank" rel="noopener noreferrer">OPEN IN NEW TAB <ArrowUpRight size={14} /></a></div></div></div></section>;
}

const socialKickers: Record<string, string> = { twitch: "THE MAIN STAGE", youtube: "THE ARCHIVE", instagram: "THE LOOKS", tiktok: "THE QUICK CUTS", x: "THE RUNNING COMMENTARY", tip: "THE LOVE OFFERING" };

export function Socials() {
  return <section className="section socials-section" id="socials" aria-labelledby="social-title"><div className="socials-heading"><div><div className="eyebrow">06 / THE OUTBOUND</div><h2 id="social-title">EVERYWHERE ELSE.<br />STILL KW<span className="orange-text">.</span></h2></div><div className="socials-heading-note"><span>SAME SIGNAL. DIFFERENT CHANNEL.</span><p>Six ways out.<br />Pick a lane.</p></div></div><div className="social-wall">{socials.map((social, index) => <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer" className={`social-card social-card-${social.id}`} style={{ "--social-color": social.color } as React.CSSProperties}><div className="social-card-index">0{index + 1}</div><div className="social-art"><SocialIcon id={social.id} size={52} /></div><div className="social-card-copy"><span className="social-kicker">{socialKickers[social.id]}</span><h3>{social.name}</h3><span className="social-handle">{social.handle}</span><p>{social.description}</p></div><ArrowUpRight className="social-arrow" size={28} /><span className="social-card-mark">KW / {String(index + 1).padStart(2, "0")}</span></a>)}</div></section>;
}

export function Footer() {
  return <footer className="site-footer"><div className="tutto-lockup"><span className="tutto-mark" aria-hidden="true"><i /><b /></span><blockquote className="tutto-passa">TUTTO PASSA</blockquote></div><a href="#top" className="wordmark">KENNYS<span>WILLY</span><i /></a><p>Streams first. Music, hoops, and whatever is next.</p><a href="#top">BACK TO TOP ↑</a><div>© {new Date().getFullYear()} KENNETH WILLIAMS <span>KENNYSWILLY / STREAMS, MUSIC & HOOPS.</span></div></footer>;
}
