import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { Album } from "../../../shared/integrations";
import type { WallMedia } from "@/data/media-wall";

const TILE_COUNT = 96;
const MAX_RECENT = 96;
const MINIMUM_VISIBLE = { album: 8, movie: 8, show: 3 } as const;

type MediaItem = (Album & { kind: "album" }) | WallMedia;
type RotationState = { visible: MediaItem[]; recent: string[] };

function shuffled<T>(items: T[]) { return [...items].sort(() => Math.random() - 0.5); }
function unique(items: MediaItem[]) {
  const seen = new Set<string>();
  return items.filter(item => {
    const key = item.kind === "album" ? `album:${item.image}` : item.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function createRotation(source: MediaItem[]): RotationState {
  const albums = shuffled(source.filter(item => item.kind === "album"));
  const movies = shuffled(source.filter(item => item.kind === "movie"));
  const shows = shuffled(source.filter(item => item.kind === "show"));
  const guaranteed = [...albums.slice(0, MINIMUM_VISIBLE.album), ...movies.slice(0, MINIMUM_VISIBLE.movie), ...shows.slice(0, MINIMUM_VISIBLE.show)];
  const remaining = shuffled(source.filter(item => !guaranteed.some(selected => keyOf(selected) === keyOf(item))));
  const visible = [...guaranteed, ...remaining].slice(0, TILE_COUNT);
  return { visible, recent: visible.map(item => item.kind === "album" ? item.image : item.id) };
}
function keyOf(item: MediaItem) { return item.kind === "album" ? item.image : item.id; }
function countKinds(items: MediaItem[]) {
  return items.reduce((counts, item) => ({ ...counts, [item.kind]: counts[item.kind] + 1 }), { album: 0, movie: 0, show: 0 });
}
function tileLayout(index: number): CSSProperties {
  const jitter = (seed: number) => (Math.sin(seed * 12.9898) * 43758.5453) % 1;
  const column = index % 12;
  const row = Math.floor(index / 12);
  return {
    "--tile-x": `${column * 9.1 - 8 + jitter(index + 1) * 5}vw`,
    "--tile-y": `${row * 15.5 - 10 + jitter(index + 31) * 7}vh`,
    "--tile-rotate": `${-4 + jitter(index + 61) * 8}deg`,
    "--tile-scale": `${0.82 + Math.abs(jitter(index + 91)) * 0.28}`,
    "--tile-depth": `${Math.round(jitter(index + 121) * 90)}px`,
    "--tile-delay": `${Math.round(Math.abs(jitter(index + 151)) * -7000)}ms`,
    "--tile-fade-delay": `${Math.round(Math.abs(jitter(index + 181)) * 1300)}ms`,
  } as CSSProperties;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

function Tile({ item, index, paused, rotate, interactive }: { item?: MediaItem; index: number; paused: boolean; rotate: (index: number) => void; interactive: boolean }) {
  useEffect(() => {
    if (paused) return;
    let timer: ReturnType<typeof setTimeout>;
    let active = true;
    const change = () => {
      if (!active) return;
      rotate(index);
      timer = setTimeout(change, 10000 + Math.random() * 28000);
    };
    timer = setTimeout(change, 6500 + Math.random() * 23000);
    return () => { active = false; clearTimeout(timer); };
  }, [paused, index, rotate]);

  if (!item) return null;
  const content = item.kind === "album" ? (
    <div className="album-package"><img src={interactive ? item.image : item.alternateImage ?? item.image} alt={`${item.name} by ${item.artist}`} loading={index < 16 ? "eager" : "lazy"} /><div className="album-package-label"><strong>{item.name}</strong><span>{item.artist}</span></div><i aria-hidden="true" /></div>
  ) : (
    <div className={`title-card title-card-${item.palette}`}>
      {item.image && <img className="title-card-art" src={item.image} alt="" loading={index < 16 ? "eager" : "lazy"} />}
      <span className="title-card-mark">{item.kind === "show" ? "TV" : "FILM"}</span>
      <strong>{item.title}</strong>
      <small>{item.subtitle}</small>
      <i aria-hidden="true" />
    </div>
  );
  const className = `media-tile media-tile-${item.kind}`;
  if (!interactive) return <div className={className} aria-hidden="true">{content}</div>;
  const href = item.kind === "album" ? item.url : item.href;
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer" aria-hidden="true" tabIndex={-1}>{content}</a>;
}

export default function MediaWall({ albums, media, paused, interactive = false, className = "" }: { albums: Album[]; media: WallMedia[]; paused: boolean; interactive?: boolean; className?: string }) {
  const source = useMemo(() => unique([
    ...albums.map(album => ({ ...album, kind: "album" as const })),
    ...media,
  ]), [albums, media]);
  const [rotation, setRotation] = useState<RotationState>(() => createRotation(source));
  useEffect(() => setRotation(createRotation(source)), [source]);
  const rotate = useCallback((index: number) => {
    setRotation(current => {
      const outgoing = current.visible[index];
      if (!outgoing || source.length <= 1) return current;
      const visible = new Set(current.visible.map(keyOf));
      const recent = new Set(current.recent);
      let candidates = source.filter(item => !visible.has(keyOf(item)) && !recent.has(keyOf(item)));
      const counts = countKinds(current.visible);
      const outgoingKind = outgoing.kind;
      const afterOutgoing = { ...counts, [outgoingKind]: counts[outgoingKind] - 1 };
      const neededKind = (Object.keys(MINIMUM_VISIBLE) as Array<keyof typeof MINIMUM_VISIBLE>).find(kind => afterOutgoing[kind] < MINIMUM_VISIBLE[kind]);
      if (neededKind) candidates = candidates.filter(item => item.kind === neededKind);
      if (!candidates.length) candidates = source.filter(item => !visible.has(keyOf(item)));
      const incoming = shuffled(candidates)[0];
      if (!incoming || keyOf(incoming) === keyOf(outgoing)) return current;
      return { visible: current.visible.map((item, slot) => slot === index ? incoming : item), recent: [...current.recent.filter(key => key !== keyOf(incoming)), keyOf(outgoing)].slice(-MAX_RECENT) };
    });
  }, [source]);
  return <div className={`media-wall ${className}`} aria-hidden="true">
    <div className="media-mosaic">{rotation.visible.map((item, index) => <div className={`media-mosaic-scatter media-mosaic-scatter-${item.kind}`} style={tileLayout(index)} key={`${index}-${keyOf(item)}`}><Tile index={index} item={item} paused={paused} rotate={rotate} interactive={interactive} /></div>)}</div>
    <div className="wall-illustration wall-illustration-one" />
    <div className="wall-illustration wall-illustration-two" />
    <div className="wall-cinema-light" />
    <div className="wall-grain" />
  </div>;
}
