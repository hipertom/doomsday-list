import type { WatchItem } from "@/lib/types";

/** The cinema visit: Wednesday 16 December 2026, 21:00 Amsterdam time (CET, UTC+1). */
export const CINEMA_VISIT = "2026-12-16T21:00:00+01:00";
export const CINEMA_DATE_LABEL = "Wed 16 Dec 2026";
export const CINEMA_TIME_LABEL = "21:00";

export const FINALE_ID = 20;

/**
 * The final, agreed watchlist (release order). The `status` here is only the
 * starting point; live statuses are stored centrally and override it.
 */
export const WATCHLIST: WatchItem[] = [
  { id: 1, releaseDate: "2000-07-14", title: "X-Men", type: "Film", status: "Needs Rewatch", priority: "recommended", universe: "Fox X-Men", phase: null, tags: ["pre-endgame", "official"], tmdb: { kind: "movie", id: 36657 } },
  { id: 2, releaseDate: "2003-05-02", title: "X2: X-Men United", type: "Film", status: "Needs Rewatch", priority: "recommended", universe: "Fox X-Men", phase: null, tags: ["pre-endgame", "official"], tmdb: { kind: "movie", id: 36658 } },
  { id: 3, releaseDate: "2011-07-22", title: "Captain America: The First Avenger", type: "Film", status: "Needs Rewatch", priority: "recommended", universe: "MCU", phase: 1, tags: ["pre-endgame", "official"], tmdb: { kind: "movie", id: 1771 } },
  { id: 4, releaseDate: "2012-05-04", title: "The Avengers", type: "Film", status: "Recently Watched", priority: "recommended", universe: "MCU", phase: 1, tags: ["pre-endgame", "official"], tmdb: { kind: "movie", id: 24428 } },
  { id: 5, releaseDate: "2018-04-27", title: "Avengers: Infinity War", type: "Film", status: "Recently Watched", priority: "must-watch", universe: "MCU", phase: 3, tags: ["pre-endgame", "official"], tmdb: { kind: "movie", id: 299536 } },
  { id: 6, releaseDate: "2019-03-08", title: "Captain Marvel", type: "Film", status: "Needs Rewatch", priority: "optional", universe: "MCU", phase: 3, tags: ["pre-endgame", "optional"], tmdb: { kind: "movie", id: 299537 } },
  { id: 7, releaseDate: "2019-04-26", title: "Avengers: Endgame", type: "Film", status: "Recently Watched", priority: "must-watch", universe: "MCU", phase: 3, tags: ["pre-endgame", "official"], tmdb: { kind: "movie", id: 299534 } },
  { id: 8, releaseDate: "2021-01-15", title: "WandaVision", type: "Series", seasons: ["S1"], episodes: 9, status: "To Watch", priority: "optional", universe: "MCU", phase: 4, tags: ["post-endgame", "optional"], tmdb: { kind: "tv", id: 85271, season: 1 } },
  { id: 9, releaseDate: "2021-06-09", title: "Loki", type: "Series", seasons: ["S1"], episodes: 6, status: "In Progress", priority: "must-watch", universe: "MCU", phase: 4, tags: ["post-endgame", "official"], tmdb: { kind: "tv", id: 84958, season: 1 } },
  { id: 10, releaseDate: "2021-09-03", title: "Shang-Chi and the Legend of the Ten Rings", type: "Film", status: "To Watch", priority: "recommended", universe: "MCU", phase: 4, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 566525 } },
  { id: 11, releaseDate: "2021-12-17", title: "Spider-Man: No Way Home", type: "Film", status: "To Watch", priority: "must-watch", universe: "MCU", phase: 4, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 634649 } },
  { id: 12, releaseDate: "2022-05-06", title: "Doctor Strange in the Multiverse of Madness", type: "Film", status: "To Watch", priority: "must-watch", universe: "MCU", phase: 4, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 453395 } },
  { id: 13, releaseDate: "2022-11-11", title: "Black Panther: Wakanda Forever", type: "Film", status: "Recently Watched", priority: "recommended", universe: "MCU", phase: 4, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 505642 } },
  { id: 14, releaseDate: "2023-10-05", title: "Loki", type: "Series", seasons: ["S2"], episodes: 6, status: "Recently Watched", priority: "must-watch", universe: "MCU", phase: 5, tags: ["post-endgame", "official"], tmdb: { kind: "tv", id: 84958, season: 2 } },
  { id: 15, releaseDate: "2023-11-10", title: "The Marvels", type: "Film", status: "To Watch", priority: "optional", universe: "MCU", phase: 5, tags: ["post-endgame", "optional", "post-credits-scene"], note: "Only the post-credits scene is needed, not the whole film.", tmdb: { kind: "movie", id: 609681 } },
  { id: 16, releaseDate: "2024-07-26", title: "Deadpool & Wolverine", type: "Film", status: "In Progress", priority: "must-watch", universe: "MCU", phase: 5, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 533535 } },
  { id: 17, releaseDate: "2025-02-14", title: "Captain America: Brave New World", type: "Film", status: "To Watch", priority: "must-watch", universe: "MCU", phase: 5, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 822119 } },
  { id: 18, releaseDate: "2025-05-02", title: "Thunderbolts*", type: "Film", status: "To Watch", priority: "must-watch", universe: "MCU", phase: 5, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 986056 } },
  { id: 19, releaseDate: "2025-07-25", title: "The Fantastic Four: First Steps", type: "Film", status: "To Watch", priority: "must-watch", universe: "MCU", phase: 6, tags: ["post-endgame", "official"], tmdb: { kind: "movie", id: 617126 } },
  { id: 20, releaseDate: "2026-12-18", title: "Avengers: Doomsday", type: "Cinema", status: "Tickets Booked", priority: "must-watch", universe: "MCU", phase: 6, tags: ["finale"], note: "Cinema visit on 2026-12-16. Not a to-do item; show as the finish line.", tmdb: { kind: "movie", id: 1003596 } },
];

export const WATCH_ITEMS = WATCHLIST.filter((i) => i.id !== FINALE_ID);
export const FINALE = WATCHLIST.find((i) => i.id === FINALE_ID)!;

export function isWatchItemId(id: number): boolean {
  return WATCH_ITEMS.some((i) => i.id === id);
}
