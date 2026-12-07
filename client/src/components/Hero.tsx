import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Twitch, Zap } from "lucide-react";
import { socials } from "@/data/content";

export function Navigation() {
  return <header className="site-header">
      <div className="masthead-copy">
        <a href="#top" className="wordmark" aria-label="KennysWilly home">KENNYS<span>WILLY</span><i /></a>
        <p className="masthead-slogan">A moving archive of the live feed, the records, the films, and whatever deserves another look.</p>
      </div>
      <nav className="masthead-socials" aria-label="KennysWilly social links">{socials.map(social => <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer">{social.name === "Support the stream" ? "SUPPORT" : social.name.toUpperCase()}</a>)}</nav>
      <div className="masthead-actions">
        <a className="header-cta" href="https://www.twitch.tv/kennyswillyy" target="_blank" rel="noopener noreferrer"><Twitch size={16} /> FIND ME ON TWITCH <ArrowUpRight size={16} /></a>
      </div>
    </header>;
}

export function TopHotlinks() {
  const [active, setActive] = useState("twitch");
  useEffect(() => {
    const ids = ["twitch", "clips", "forms", "music", "markets", "socials"];
    const update = () => {
      const marker = window.scrollY + Math.min(190, window.innerHeight * .28);
      let reached = ids[0];
      ids.forEach(id => { const section = document.getElementById(id); if (section && section.offsetTop <= marker) reached = id; });
      setActive(current => current === reached ? current : reached);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <div className="top-hotlinks"><nav aria-label="Main navigation">{[["twitch", "THE LIVE"], ["clips", "THE SHORTS"], ["forms", "FORMS"], ["music", "THE MUSIC"], ["markets", "MARKET PULSE"], ["socials", "SOCIALS"]].map(([id, label]) => <a className={active === id ? "is-reached" : ""} href={`#${id}`} key={id}>{label}</a>)}</nav></div>;
}

export default function Hero() {
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-content">
      <div className="eyebrow"><span className="status-dot" /> STREAMS / MUSIC / HOOPS / FILM</div>
      <h1 id="hero-title"><span className="hero-kenny">KENNYS</span><span className="hero-willy">WILLY</span></h1>
      <div className="hero-actions"><a className="brutal-button orange" href="#twitch"><Twitch size={20} /> WATCH THE FEED <ArrowDown size={20} /></a><a className="brutal-button" href="#music">SEE WHAT'S PLAYING <ArrowDown size={19} /></a></div>
      <div className="hero-footnote"><Zap size={17} fill="currentColor" /> MUSIC ON. THUNDER UP. KEEP MOVING.</div>
    </div>
  </section>;
}

export function Ticker() {
  return <div className="ticker" aria-label="KennysWilly streams, music, hoops, and film"><div>{Array.from({ length: 4 }, (_, i) => <span key={i}>KENNYSWILLY / STREAMS / MUSIC / HOOPS / FILM <b>✳</b> THUNDER UP <b>✳</b> </span>)}</div></div>;
}
