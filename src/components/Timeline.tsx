import type { SortMode } from "@/lib/filters";
import type { ArtworkMap } from "@/lib/tmdb";
import type { WatchItem } from "@/lib/types";
import { tmdbImage } from "@/lib/images";
import { STATUS_STYLE } from "./meta";
import { WatchCard } from "./WatchCard";

interface TimelineProps {
  items: WatchItem[];
  sort: SortMode;
  artwork: ArtworkMap;
  editable: boolean;
  savingIds: Set<number>;
  onStatusClick: (item: WatchItem) => void;
}

/** Marker shown whenever the group (year or priority) changes. */
function groupOf(item: WatchItem, sort: SortMode): string {
  return sort === "release" ? item.releaseDate.slice(0, 4) : item.priority;
}

export function Timeline({
  items,
  sort,
  artwork,
  editable,
  savingIds,
  onStatusClick,
}: TimelineProps) {
  return (
    <ol className="relative">
      {/* The spine */}
      <div
        className="absolute bottom-0 left-[11px] top-2 w-0.5 bg-gradient-to-b from-doom/70 via-doom/25 to-doom/70"
        aria-hidden="true"
      />
      {items.map((item, index) => {
        const group = groupOf(item, sort);
        const showMarker = index === 0 || groupOf(items[index - 1], sort) !== group;
        const status = STATUS_STYLE[item.status];
        return (
          <li key={item.id} className="relative pl-9">
            {showMarker && (
              <div className="relative -ml-9 mb-3 mt-6 flex items-center gap-3 first:mt-0">
                <span className="relative z-10 grid h-6 min-w-6 place-items-center rounded-md border border-doom/60 bg-void px-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-doom shadow-[0_0_12px_rgb(61_255_127/0.35)]">
                  {group}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-iron-700 to-transparent" />
              </div>
            )}
            <span
              className={`absolute left-[6px] top-7 z-10 size-3 rounded-full ring-4 ring-void ${status.dot} ${
                item.status === "In Progress" ? "pulse-doom" : ""
              }`}
              aria-hidden="true"
            />
            <div className="mb-3">
              <WatchCard
                item={item}
                poster={tmdbImage(artwork[item.id]?.poster, "w342")}
                editable={editable}
                saving={savingIds.has(item.id)}
                onStatusClick={onStatusClick}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
