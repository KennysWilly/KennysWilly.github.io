import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { Album } from "../../../shared/integrations";
import type { WallMedia } from "@/data/media-wall";

const TILE_COUNT = 96;
const COMPACT_TILE_COUNT = 30;
const MAX_RECENT = 96;
type MinimumVisible = { album: number; movie: number; show: number };
const MINIMUM_VISIBLE: MinimumVisible = { album: 8, movie: 8, show: 3 };
const COMPACT_MINIMUM_VISIBLE: MinimumVisible = { album: 4, movie: 4, show: 2 };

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
function createRotation(source: MediaItem[], tileCount = TILE_COUNT, minimumVisible = MINIMUM_VISIBLE): RotationState {
  const albums = shuffled(source.filter(item => item.kind === "album"));
  const movies = shuffled(source.filter(item => item.kind === "movie"));
  const shows = shuffled(source.filter(item => item.kind === "show"));
  const guaranteed = [...albums.slice(0, minimumVisible.album), ...movies.slice(0, minimumVisible.movie), ...shows.slice(0, minimumVisible.show)];
  const remaining = shuffled(source.filter(item => !guaranteed.some(selected => keyOf(selected) === keyOf(item))));
  const visible = [...guaranteed, ...remaining].slice(0, tileCount);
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

function Tile({ item, index, paused, rotate, interactive, eagerLimit }: { item?: MediaItem; index: number; paused: boolean; rotate: (index: number) => void; interactive: boolean; eagerLimit: number }) {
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
    <div className="album-package"><img decoding="async" src={interactive ? item.image : item.alternateImage ?? item.image} alt={`${item.name} by ${item.artist}`} loading={index < eagerLimit ? "eager" : "lazy"} /><i aria-hidden="true" /></div>
  ) : (
    <div className={`title-card title-card-${item.palette}`}>
      {item.image && <img decoding="async" className="title-card-art" src={item.image} alt="" loading={index < eagerLimit ? "eager" : "lazy"} />}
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
  const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 700px), (pointer: coarse)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px), (pointer: coarse)");
    const update = () => setCompact(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const tileCount = compact ? COMPACT_TILE_COUNT : TILE_COUNT;
  const minimumVisible = compact ? COMPACT_MINIMUM_VISIBLE : MINIMUM_VISIBLE;
  const [rotation, setRotation] = useState<RotationState>(() => createRotation(source, tileCount, minimumVisible));
  useEffect(() => setRotation(createRotation(source, tileCount, minimumVisible)), [source, tileCount]);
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
      const neededKind = (Object.keys(minimumVisible) as Array<keyof typeof minimumVisible>).find(kind => afterOutgoing[kind] < minimumVisible[kind]);
      if (neededKind) candidates = candidates.filter(item => item.kind === neededKind);
      if (!candidates.length) candidates = source.filter(item => !visible.has(keyOf(item)));
      const incoming = shuffled(candidates)[0];
      if (!incoming || keyOf(incoming) === keyOf(outgoing)) return current;
      return { visible: current.visible.map((item, slot) => slot === index ? incoming : item), recent: [...current.recent.filter(key => key !== keyOf(incoming)), keyOf(outgoing)].slice(-(compact ? COMPACT_TILE_COUNT : MAX_RECENT)) };
    });
  }, [source, minimumVisible, compact]);
  return <div className={`media-wall ${className}`} aria-hidden="true">
    <div className="media-mosaic">{rotation.visible.map((item, index) => <div className={`media-mosaic-scatter media-mosaic-scatter-${item.kind}`} style={tileLayout(index)} key={`${index}-${keyOf(item)}`}><Tile index={index} item={item} paused={paused} rotate={rotate} interactive={interactive} eagerLimit={compact ? 4 : 16} /></div>)}</div>
    <div className="wall-illustration wall-illustration-one" />
    <div className="wall-illustration wall-illustration-two" />
    <div className="wall-cinema-light" />
    <div className="wall-grain" />
  </div>;
}
