import { ArrowDown, ArrowUpRight, Pause, Play, Twitch, Zap } from "lucide-react";

export function Navigation() {
  return <>
    <header className="site-header">
      <div className="masthead-copy">
        <a href="#top" className="wordmark" aria-label="KennysWilly home">KENNYS<span>WILLY</span><i /></a>
        <p className="masthead-slogan">THE FEED IS THE BRAND. PULL UP. TAKE A LOOK AT THE MIND BEHIND THE MAN.</p>
      </div>
      <div className="masthead-actions">
        <a className="header-cta" href="https://www.twitch.tv/kennyswillyy" target="_blank" rel="noopener noreferrer"><Twitch size={16} /> FIND ME ON TWITCH <ArrowUpRight size={16} /></a>
      </div>
    </header>
    <div className="top-hotlinks"><nav aria-label="Main navigation"><a href="#twitch">THE LIVE</a><a href="#clips">THE SHORTS</a><a href="#forms">FORMS</a><a href="#music">THE MUSIC</a><a href="#markets">MARKET PULSE</a><a href="#socials">SOCIALS</a></nav></div>
  </>;
}

export default function Hero({ paused, setPaused }: { paused: boolean; setPaused: (value: boolean) => void }) {
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-content">
      <div className="eyebrow"><span className="status-dot" /> STREAMS / MUSIC / HOOPS / FILM</div>
      <h1 id="hero-title"><span className="hero-kenny">KENNYS</span><span className="hero-willy">WILLY</span><span className="hero-asterisk" aria-hidden="true">✳</span></h1>
      <p>A moving archive of the live feed, the records, the films, and whatever deserves another look.</p>
      <div className="hero-actions"><a className="brutal-button orange" href="#twitch"><Twitch size={20} /> WATCH THE FEED <ArrowDown size={20} /></a><a className="brutal-button" href="#music">SEE WHAT'S PLAYING <ArrowDown size={19} /></a></div>
      <div className="hero-footnote"><Zap size={17} fill="currentColor" /> MUSIC ON. THUNDER UP. KEEP MOVING.</div>
      <div className="wall-caption"><span>MEDIA FIELD / 01</span><button onClick={() => setPaused(!paused)} aria-label={paused ? "Resume media field animation" : "Pause media field animation"}>{paused ? <Play size={15} /> : <Pause size={15} />}</button></div>
    </div>
  </section>;
}

export function Ticker() {
  return <div className="ticker" aria-label="KennysWilly streams, music, hoops, and film"><div>{Array.from({ length: 4 }, (_, i) => <span key={i}>KENNYSWILLY / STREAMS / MUSIC / HOOPS / FILM <b>✳</b> THUNDER UP <b>✳</b> </span>)}</div></div>;
}
