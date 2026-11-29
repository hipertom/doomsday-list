"use client";

import { VIEWS, type View } from "@/lib/filters";
import { FilterIcon, LockIcon, UnlockIcon } from "./icons";

export const VIEW_LABEL: Record<View, string> = {
  essentials: "Essentials",
  optional: "Optional",
  all: "All",
};

interface ToolbarProps {
  view: View;
  counts: Record<View, number>;
  filterCount: number;
  authorized: boolean;
  onView: (view: View) => void;
  onOpenFilters: () => void;
  onLockClick: () => void;
}

const iconButton =
  "relative grid size-11 shrink-0 place-items-center rounded-xl border border-iron-700 bg-iron-900/80 text-lg text-steel-light transition hover:border-iron-600 active:scale-95";

export function Toolbar({
  view,
  counts,
  filterCount,
  authorized,
  onView,
  onOpenFilters,
  onLockClick,
}: ToolbarProps) {
  return (
    <div className="sticky top-0 z-30 border-b border-iron-700/60 bg-void/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-2.5 sm:px-6">
        <div
          role="tablist"
          aria-label="View"
          className="flex min-w-0 flex-1 rounded-xl border border-iron-700 bg-iron-950 p-1"
        >
          {VIEWS.map((value) => (
            <button
              key={value}
              role="tab"
              type="button"
              aria-selected={view === value}
              onClick={() => onView(value)}
              className={`flex h-9 min-w-0 flex-auto items-center justify-center gap-1 rounded-lg px-1.5 font-display text-base tracking-wide transition sm:px-2 sm:text-lg sm:tracking-wider ${
                view === value
                  ? "bg-doom text-void shadow-[0_0_14px_rgb(61_255_127/0.35)]"
                  : "text-steel hover:text-bone"
              }`}
            >
              <span className="truncate">{VIEW_LABEL[value]}</span>
              <span
                className={`font-mono text-[10px] sm:text-xs ${view === value ? "text-void/70" : "text-iron-600"}`}
              >
                {counts[value]}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenFilters}
          className={`${iconButton} ${filterCount ? "border-doom/60 text-doom" : ""}`}
          aria-label={filterCount ? `Filters and sorting (${filterCount} active)` : "Filters and sorting"}
        >
          <FilterIcon />
          {filterCount > 0 && (
            <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-doom font-mono text-[10px] font-bold text-void">
              {filterCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onLockClick}
          className={`${iconButton} ${authorized ? "text-doom" : ""}`}
          aria-label={authorized ? "Editing unlocked. Lock this device" : "Unlock editing"}
          title={authorized ? "Editing unlocked" : "Unlock editing"}
        >
          {authorized ? <UnlockIcon /> : <LockIcon />}
        </button>
      </div>
    </div>
  );
}
