import { useEffect, useMemo, useState } from "react";
import Hero, { Navigation, Ticker, TopHotlinks } from "@/components/Hero";
import MusicSection from "@/components/MusicSection";
import Highlights from "@/components/Highlights";
import MarketsSection from "@/components/MarketsSection";
import { Footer, Socials, StreamForms, TwitchSection } from "@/components/AboutSocial";
import MediaWall, { useReducedMotion } from "@/components/MediaWall";
import { useActivity, useMusic } from "@/hooks/usePublicData";
import snapshot from "@/data/spotify-snapshot.json";
import { titleCardWallItems } from "@/data/media-wall";

export default function Home() {
  const music = useMusic();
  const activity = useActivity();
  const reduced = useReducedMotion();
  const [scrollProgress, setScrollProgress] = useState(0);
  const listeningSeed = music.data?.nowPlaying?.name ?? activity.data?.spotify?.name ?? "kennyswilly";
  const listeningHue = [...listeningSeed].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 360;
  useEffect(() => {
    let frame = 0;
    const updateScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrollProgress(Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)));
        frame = 0;
      });
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => { window.removeEventListener("scroll", updateScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const root = document.querySelector<HTMLElement>(".site");
    if (!root) return;
    const selector = ".brutal-button,.header-cta,.top-hotlinks a,.text-link,.network-link,.platform-link,.form-dock-tabs button,.market-tabs button,.beyond-stream-tabs button,.social-card,.clip-card,.twitch-panel,.form-dock,.markets-panel,.nba-panel,.playlist-card,.listening-card,.youtube-featured,.shorts-archive-copy,.shorts-archive-link";
    const clear = (element: HTMLElement) => {
      element.classList.remove("weighted-hover");
      element.style.removeProperty("--hover-rx");
      element.style.removeProperty("--hover-ry");
      element.style.removeProperty("--hover-tx");
      element.style.removeProperty("--hover-ty");
    };
    const move = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;
      root.querySelectorAll<HTMLElement>(".weighted-hover").forEach(element => { if (element !== target) clear(element); });
      if (!target) return;
      const bounds = target.getBoundingClientRect();
      const x = (event.clientX - (bounds.left + bounds.width / 2)) / Math.max(bounds.width / 2, 1);
      const y = (event.clientY - (bounds.top + bounds.height / 2)) / Math.max(bounds.height / 2, 1);
      target.classList.add("weighted-hover");
      target.style.setProperty("--hover-rx", `${Math.max(-4, Math.min(4, y * -3))}deg`);
      target.style.setProperty("--hover-ry", `${Math.max(-4, Math.min(4, x * 3))}deg`);
      target.style.setProperty("--hover-tx", `${x * 2}px`);
      target.style.setProperty("--hover-ty", `${y * 2}px`);
    };
    const leave = () => root.querySelectorAll<HTMLElement>(".weighted-hover").forEach(clear);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => { root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave); };
  }, []);
  const albums = useMemo(() => {
    const source = music.data?.albums.length ? music.data.albums : snapshot.albums;
    return [...source].sort(() => Math.random() - 0.5);
  }, [music.data?.albums]);
  return <div id="top" className={reduced ? "site motion-paused" : "site"} style={{ "--scroll-progress": scrollProgress, "--listening-hue": listeningHue, "--listening-hue-2": (listeningHue + 74) % 360 } as React.CSSProperties}>
    <MediaWall albums={albums} media={titleCardWallItems} paused={reduced} interactive={false} className="full-page-media-wall" />
    <a href="#twitch" className="skip-link">Skip to the live feed</a>
    <Navigation />
    <main><Hero /><TopHotlinks /><Ticker /><TwitchSection /><Highlights /><StreamForms /><MusicSection data={music.data} loading={music.isLoading} error={music.isError} retry={() => void music.refetch()} activity={activity.data} activityLoading={activity.isLoading} activityError={activity.isError} retryActivity={() => void activity.refetch()} /><MarketsSection /><Socials /></main>
    <Footer />
  </div>;
}
