export type WallMedia = {
  id: string;
  kind: "movie" | "show";
  title: string;
  subtitle: string;
  href: string;
  palette: string;
  image?: string;
};

import { mediaWallArt } from "@/data/media-wall-art";

const letterboxd = "https://letterboxd.com/kennyswilly/films/";

export const mediaWallItems: WallMedia[] = [
  ["How to Make a Killing", "2025"], ["Obsession", "2024"], ["Barbie", "2023"], ["They Cloned Tyrone", "2023"],
  ["Late Night with the Devil", "2023"], ["Magazine Dreams", "2023"], ["Don't Worry Darling", "2022"], ["Terrifier 2", "2022"],
  ["Barbarian", "2022"], ["Don't Look Up", "2021"], ["Queen & Slim", "2019"], ["Uncut Gems", "2019"],
  ["Midsommar", "2019"], ["Vivarium", "2019"], ["Us", "2019"], ["Hereditary", "2018"],
  ["Sorry to Bother You", "2018"], ["The Killing of a Sacred Deer", "2017"], ["Get Out", "2017"], ["War Dogs", "2016"],
  ["ERASED", "2016"], ["The Interview", "2014"], ["Nightcrawler", "2014"], ["End of Watch", "2012"],
  ["Eden Lake", "2008"], ["Tropic Thunder", "2008"], ["Pineapple Express", "2008"], ["Funny Games", "2007"],
  ["Before the Devil Knows You're Dead", "2007"], ["Superbad", "2007"], ["No Country for Old Men", "2007"], ["Collateral", "2004"],
  ["Vanilla Sky", "2001"], ["Bamboozled", "2000"], ["Memento", "2000"], ["Requiem for a Dream", "2000"],
  ["Fight Club", "1999"], ["Eyes Wide Shut", "1999"], ["The Truman Show", "1998"], ["He Got Game", "1998"],
  ["Dark City", "1998"], ["The Devil's Advocate", "1997"], ["The Game", "1997"], ["Trainspotting", "1996"],
  ["Dead Presidents", "1995"], ["Se7en", "1995"], ["Natural Born Killers", "1994"], ["The Silence of the Lambs", "1991"], ["Taxi Driver", "1976"],
].map(([title, subtitle], index) => ({
  id: `movie-${index}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  kind: "movie" as const,
  title,
  subtitle: `LETTERBOXD / ${subtitle}`,
  href: letterboxd,
  palette: ["ember", "plum", "ink", "clay", "violet"][index % 5],
  image: mediaWallArt[title],
}));

const shows = [
  "Atlanta", "How I Met Your Mother", "Fresh Prince Of Bel Air", "A Different World", "Boondocks",
  "Samurai Champloo", "The Wire", "The Sopranos", "Regular Show",
];

export const showWallItems: WallMedia[] = shows.map((title, index) => ({
  id: `show-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  kind: "show",
  title,
  subtitle: `ALTERNATE TITLE CARD / ${String(index + 1).padStart(2, "0")}`,
  href: `https://www.google.com/search?q=${encodeURIComponent(title + " TV show")}`,
  palette: ["lime", "rust", "blue", "gold", "pink"][index % 5],
  image: mediaWallArt[title === "Atlanta" ? "Atlanta (TV series)" : title === "Fresh Prince Of Bel Air" ? "The Fresh Prince of Bel-Air" : title === "Boondocks" ? "The Boondocks (TV series)" : title],
}));

export const titleCardWallItems = [...showWallItems, ...mediaWallItems];
