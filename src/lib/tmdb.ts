import "server-only";
import { cacheLife } from "next/cache";
import { WATCHLIST } from "@/data/watchlist";
import type { TmdbRef } from "./types";

export interface Artwork {
  poster: string | null;
  backdrop: string | null;
}
export type ArtworkMap = Record<number, Artwork>;

const API = "https://api.themoviedb.org/3";
const EMPTY: Artwork = { poster: null, backdrop: null };

type TmdbImages = { poster_path?: string | null; backdrop_path?: string | null };

async function tmdbGet(path: string, key: string): Promise<TmdbImages | null> {
  const res = await fetch(`${API}${path}?api_key=${encodeURIComponent(key)}`);
  if (!res.ok) {
    console.warn(`[tmdb] ${path} → ${res.status}`);
    return null;
  }
  return res.json();
}

async function fetchArtwork(ref: TmdbRef, key: string): Promise<Artwork> {
  if (ref.kind === "movie") {
    const movie = await tmdbGet(`/movie/${ref.id}`, key);
    return {
      poster: movie?.poster_path ?? null,
      backdrop: movie?.backdrop_path ?? null,
    };
  }
  // Seasons have their own poster; the backdrop lives on the show.
  const [season, show] = await Promise.all([
    tmdbGet(`/tv/${ref.id}/season/${ref.season}`, key),
    tmdbGet(`/tv/${ref.id}`, key),
  ]);
  return {
    poster: season?.poster_path ?? show?.poster_path ?? null,
    backdrop: show?.backdrop_path ?? null,
  };
}

/** Poster/backdrop paths per item id. Cached for weeks; artwork rarely changes. */
export async function getArtwork(): Promise<ArtworkMap> {
  "use cache";
  cacheLife("weeks");

  const key = process.env.TMDB_API_KEY?.trim().replace(/^["']|["']$/g, "");
  if (!key) return {};

  const entries = await Promise.all(
    WATCHLIST.map(async (item) => {
      try {
        return [item.id, await fetchArtwork(item.tmdb, key)] as const;
      } catch (error) {
        console.warn(`[tmdb] artwork for ${item.title} failed`, error);
        return [item.id, EMPTY] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}
