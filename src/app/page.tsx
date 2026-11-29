import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { FINALE, WATCH_ITEMS } from "@/data/watchlist";
import { WatchlistApp } from "@/components/WatchlistApp";
import { AUTH_COOKIE, isAuthorized } from "@/lib/auth";
import { PREFS_COOKIE, parsePrefs } from "@/lib/prefs";
import { getStore } from "@/lib/store";
import { getArtwork, type ArtworkMap } from "@/lib/tmdb";

export default async function Page() {
  const artwork = await getArtwork();
  return (
    <Suspense fallback={<Loading />}>
      <LiveWatchlist artwork={artwork} />
    </Suspense>
  );
}

/** Request-time part: live statuses and whether this device may edit. */
async function LiveWatchlist({ artwork }: { artwork: ArtworkMap }) {
  await connection();
  const [cookieStore, statuses] = await Promise.all([
    cookies(),
    getStore().getStatuses(),
  ]);
  return (
    <WatchlistApp
      items={WATCH_ITEMS}
      finale={FINALE}
      artwork={artwork}
      initialStatuses={statuses}
      initialAuthorized={isAuthorized(cookieStore.get(AUTH_COOKIE)?.value)}
      initialPrefs={parsePrefs(cookieStore.get(PREFS_COOKIE)?.value)}
    />
  );
}

function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="text-center">
        <p className="font-display text-6xl tracking-wide">
          <span className="title-metal">Doomsday</span>
        </p>
        <p className="mt-2 animate-pulse font-mono text-[11px] uppercase tracking-[0.35em] text-doom">
          Warming up the projector…
        </p>
      </div>
    </div>
  );
}
