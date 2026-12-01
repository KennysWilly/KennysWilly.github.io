import { ArrowDown, ArrowUpRight, Pause, Play, Twitch, Zap } from "lucide-react";
import type { Album } from "../../../shared/integrations";
import AlbumWall from "./AlbumWall";
import { TwitchSection } from "./AboutSocial";

export function Navigation() {
  return <header className="site-header">
    <a href="#top" className="wordmark" aria-label="KennysWilly home">KENNYS<span>WILLY</span><i /></a>
    <nav aria-label="Main navigation"><a href="#twitch">THE LIVE</a><a href="#clips">THE SHORTS</a><a href="#forms">FORMS</a><a href="#music">THE MUSIC</a><a href="#markets">MARKET PULSE</a><a href="#socials">SOCIALS</a></nav>
    <a className="header-cta" href="https://www.twitch.tv/kennyswillyy" target="_blank" rel="noopener noreferrer"><Twitch size={16} /> FIND ME ON TWITCH <ArrowUpRight size={16} /></a>
  </header>;
}

export default function Hero({ albums, paused, setPaused }: { albums: Album[]; paused: boolean; setPaused: (value: boolean) => void }) {
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-stage">
      <div className="hero-left-stage">
        <AlbumWall albums={albums} paused={paused} />
        <div className="hero-content">
          <div className="eyebrow"><span className="status-dot" /> STREAMS / MUSIC / HOOPS</div>
          <h1 id="hero-title"><span className="hero-kenny">KENNYS</span><span className="hero-willy">WILLY</span><span className="hero-asterisk" aria-hidden="true">✳</span></h1>
          <p>The live feed, music, and hoops.</p>
          <div className="hero-actions"><a className="brutal-button orange" href="https://www.twitch.tv/kennyswillyy" target="_blank" rel="noopener noreferrer"><Twitch size={20} /> WATCH LIVE <ArrowUpRight size={20} /></a><a className="brutal-button" href="#music">SEE WHAT'S PLAYING <ArrowDown size={19} /></a></div>
          <div className="hero-footnote"><Zap size={17} fill="currentColor" /> MUSIC ON. THUNDER UP.</div>
        </div>
        <div className="wall-sticker"><span>NO SKIPS.</span><strong>MY<br />ROTATION.</strong><span>KENNYSWILLY</span></div>
        <div className="wall-caption"><span>MY SPOTIFY WALL</span><button onClick={() => setPaused(!paused)} aria-label={paused ? "Resume album wallpaper animation" : "Pause album wallpaper animation"}>{paused ? <Play size={15} /> : <Pause size={15} />}</button></div>
      </div>
      <div className="hero-live-dock"><TwitchSection /></div>
    </div>
  </section>;
}

export function Ticker() {
  return <div className="ticker" aria-label="KennysWilly streams, music and hoops"><div>{Array.from({ length: 4 }, (_, i) => <span key={i}>KENNYSWILLY / STREAMS / MUSIC / HOOPS <b>✳</b> THUNDER UP <b>✳</b> </span>)}</div></div>;
}
