"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CINEMA_VISIT } from "@/data/watchlist";
import {
  DEFAULT_FILTERS,
  VIEWS,
  activeFilterCount,
  applyFilters,
  eraOf,
  inView,
  sortItems,
  type Era,
  type Filters,
  type SortMode,
  type View,
} from "@/lib/filters";
import { tmdbImage } from "@/lib/images";
import { PREFS_COOKIE, serializePrefs, type Prefs } from "@/lib/prefs";
import { computeProgress, withStatuses } from "@/lib/progress";
import type { ArtworkMap } from "@/lib/tmdb";
import {
  TAGS,
  type EditableStatus,
  type StatusMap,
  type Tag,
  type WatchItem,
} from "@/lib/types";
import { FilterSheet } from "./FilterSheet";
import { FinishLine } from "./FinishLine";
import { Hero } from "./Hero";
import { PinDialog } from "./PinDialog";
import { StatusPicker } from "./StatusPicker";
import { Timeline } from "./Timeline";
import { Toolbar, VIEW_LABEL } from "./Toolbar";

interface WatchlistAppProps {
  items: WatchItem[];
  finale: WatchItem;
  artwork: ArtworkMap;
  initialStatuses: StatusMap;
  initialAuthorized: boolean;
  initialPrefs: Prefs;
}

interface Toast {
  id: number;
  message: string;
  tone: "info" | "error";
  undo?: () => void;
}

const REFRESH_MS = 30_000;

export function WatchlistApp({
  items,
  finale,
  artwork,
  initialStatuses,
  initialAuthorized,
  initialPrefs,
}: WatchlistAppProps) {
  const [statuses, setStatuses] = useState<StatusMap>(initialStatuses);
  const [authorized, setAuthorized] = useState(initialAuthorized);
  const [filters, setFilters] = useState<Filters>(initialPrefs.filters);
  const [sort, setSort] = useState<SortMode>(initialPrefs.sort);
  const [picking, setPicking] = useState<WatchItem | null>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savingIds, setSavingIds] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<Toast | null>(null);
  const pendingAfterUnlock = useRef<WatchItem | null>(null);
  const inFlight = useRef(0);

  // Per-device view preferences (filters, sort) live in a cookie; statuses live on the server.
  useEffect(() => {
    document.cookie = `${PREFS_COOKIE}=${serializePrefs({ filters, sort })}; path=/; max-age=31536000; samesite=lax`;
  }, [filters, sort]);

  const showToast = useCallback((t: Omit<Toast, "id">) => {
    setToast({ ...t, id: Date.now() });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), toast.undo ? 8000 : 3000);
    return () => clearTimeout(id);
  }, [toast]);

  // Keep in sync with other devices: refresh on focus and periodically while visible.
  const refresh = useCallback(async () => {
    if (inFlight.current > 0) return;
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { statuses: StatusMap };
      if (inFlight.current === 0) setStatuses(data.statuses);
    } catch {
      /* offline — try again later */
    }
  }, []);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    const id = setInterval(onVisible, REFRESH_MS);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
      clearInterval(id);
    };
  }, [refresh]);

  const liveItems = useMemo(() => withStatuses(items, statuses), [items, statuses]);
  const progress = useMemo(() => computeProgress(liveItems), [liveItems]);
  const visible = useMemo(
    () => sortItems(applyFilters(liveItems, filters), sort),
    [liveItems, filters, sort],
  );
  const counts = useMemo(
    () =>
      Object.fromEntries(
        VIEWS.map((view) => [view, applyFilters(liveItems, { ...filters, view }).length]),
      ) as Record<View, number>,
    [liveItems, filters],
  );
  const eras = useMemo(() => [...new Set(items.map(eraOf))] as Era[], [items]);
  const tags = useMemo(
    () => TAGS.filter((t) => items.some((i) => i.tags.includes(t))) as Tag[],
    [items],
  );

  async function saveStatus(item: WatchItem, status: EditableStatus) {
    const previous = item.status;
    if (previous === status) return;

    setStatuses((s) => ({ ...s, [item.id]: status }));
    setSavingIds((s) => new Set(s).add(item.id));
    inFlight.current++;

    const revert = () =>
      setStatuses((s) => (s[item.id] === status ? { ...s, [item.id]: previous } : s));

    try {
      const res = await fetch(`/api/status/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        revert();
        setAuthorized(false);
        pendingAfterUnlock.current = item;
        setPinOpen(true);
        return;
      }
      if (!res.ok) throw new Error(String(res.status));

      const label = item.seasons ? `${item.title} ${item.seasons.join(", ")}` : item.title;
      const leavesView = !inView(status, filters.view);
      showToast({
        tone: "info",
        message:
          (status === "Recently Watched" ? `${label} — watched` : `${label} → ${status}`) +
          (leavesView ? `, moved out of ${VIEW_LABEL[filters.view]}` : ""),
        undo: () => saveStatus({ ...item, status }, previous as EditableStatus),
      });
    } catch {
      revert();
      showToast({ tone: "error", message: "Couldn't save. Check your connection and try again." });
    } finally {
      inFlight.current--;
      setSavingIds((s) => {
        const next = new Set(s);
        next.delete(item.id);
        return next;
      });
    }
  }

  function handleStatusClick(item: WatchItem) {
    if (authorized) {
      setPicking(item);
    } else {
      pendingAfterUnlock.current = item;
      setPinOpen(true);
    }
  }

  async function handleLockClick() {
    if (!authorized) {
      pendingAfterUnlock.current = null;
      setPinOpen(true);
      return;
    }
    await fetch("/api/auth", { method: "DELETE" }).catch(() => null);
    setAuthorized(false);
    showToast({ tone: "info", message: "Editing locked on this device." });
  }

  const finaleArt = artwork[finale.id];

  return (
    <>
      <Hero
        backdrop={tmdbImage(finaleArt?.backdrop, "w1280")}
        target={CINEMA_VISIT}
        progress={progress}
      />

      <Toolbar
        view={filters.view}
        counts={counts}
        filterCount={activeFilterCount(filters) + (sort === "priority" ? 1 : 0)}
        authorized={authorized}
        onView={(view) => setFilters((f) => ({ ...f, view }))}
        onOpenFilters={() => setFiltersOpen(true)}
        onLockClick={handleLockClick}
      />

      <main className="mx-auto max-w-2xl px-4 pb-16 pt-6 sm:px-6">
        <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-steel">
          {sort === "release" ? "Release order" : "Priority first"} · {visible.length}{" "}
          {visible.length === 1 ? "title" : "titles"}
          {activeFilterCount(filters) > 0 && (
            <>
              {" · "}
              <button
                type="button"
                className="text-doom underline-offset-2 hover:underline"
                onClick={() => setFilters({ ...DEFAULT_FILTERS, view: filters.view })}
              >
                Clear filters
              </button>
            </>
          )}
        </p>

        {visible.length > 0 ? (
          <Timeline
            items={visible}
            sort={sort}
            artwork={artwork}
            editable={authorized}
            savingIds={savingIds}
            onStatusClick={handleStatusClick}
          />
        ) : (
          <div className="metal rounded-xl px-6 py-10 text-center">
            <p className="font-display text-3xl tracking-wide text-doom glow-doom">
              {filters.view !== "all" && activeFilterCount(filters) === 0
                ? "All caught up"
                : "Nothing here"}
            </p>
            <p className="mt-2 text-sm text-steel">
              {filters.view === "essentials" && activeFilterCount(filters) === 0
                ? "Every essential is done. Rewatches live under Optional."
                : filters.view === "optional" && activeFilterCount(filters) === 0
                  ? "Nothing left to watch or rewatch. See you at the cinema."
                  : "No titles match these filters."}
            </p>
          </div>
        )}

        <FinishLine
          item={finale}
          target={CINEMA_VISIT}
          backdrop={tmdbImage(finaleArt?.backdrop, "w1280")}
          poster={tmdbImage(finaleArt?.poster, "w342")}
          remaining={progress.remaining}
        />

        <footer className="mt-12 space-y-1 text-center text-[11px] text-iron-600">
          <p>Posters and artwork via TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          <p>A personal fan watchlist. Not affiliated with Marvel Studios or Disney.</p>
        </footer>
      </main>

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="sheet-up fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-iron-700 bg-iron-900/95 px-4 py-3 text-sm shadow-2xl backdrop-blur"
        >
          <span className={`flex-1 ${toast.tone === "error" ? "text-blood" : "text-bone"}`}>
            {toast.message}
          </span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="font-display text-lg tracking-wider text-doom"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {picking && (
        <StatusPicker
          item={withStatuses([picking], statuses)[0]}
          onClose={() => setPicking(null)}
          onPick={(status) => {
            const item = withStatuses([picking], statuses)[0];
            setPicking(null);
            saveStatus(item, status);
          }}
        />
      )}

      {filtersOpen && (
        <FilterSheet
          filters={filters}
          eras={eras}
          tags={tags}
          resultCount={visible.length}
          sort={sort}
          onSort={setSort}
          onChange={setFilters}
          onClose={() => setFiltersOpen(false)}
        />
      )}

      {pinOpen && (
        <PinDialog
          onClose={() => setPinOpen(false)}
          onUnlocked={() => {
            setAuthorized(true);
            setPinOpen(false);
            const next = pendingAfterUnlock.current;
            pendingAfterUnlock.current = null;
            if (next) setPicking(next);
            else showToast({ tone: "info", message: "Editing unlocked on this device." });
          }}
        />
      )}
    </>
  );
}
