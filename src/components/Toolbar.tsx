"use client";

import type { SortMode, View } from "@/lib/filters";
import { FilterIcon, LockIcon, SortIcon, UnlockIcon } from "./icons";

interface ToolbarProps {
  view: View;
  leftCount: number;
  allCount: number;
  filterCount: number;
  sort: SortMode;
  authorized: boolean;
  onView: (view: View) => void;
  onOpenFilters: () => void;
  onToggleSort: () => void;
  onLockClick: () => void;
}

const iconButton =
  "relative grid size-11 shrink-0 place-items-center rounded-xl border border-iron-700 bg-iron-900/80 text-lg text-steel-light transition hover:border-iron-600 active:scale-95";

export function Toolbar({
  view,
  leftCount,
  allCount,
  filterCount,
  sort,
  authorized,
  onView,
  onOpenFilters,
  onToggleSort,
  onLockClick,
}: ToolbarProps) {
  const tabs: [View, string, string, number][] = [
    ["left", "To go", "What's left", leftCount],
    ["all", "All", "All titles", allCount],
  ];

  return (
    <div className="sticky top-0 z-30 border-b border-iron-700/60 bg-void/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-2.5 sm:px-6">
        <div
          role="tablist"
          aria-label="View"
          className="flex min-w-0 flex-1 rounded-xl border border-iron-700 bg-iron-950 p-1"
        >
          {tabs.map(([value, short, label, count]) => (
            <button
              key={value}
              role="tab"
              type="button"
              aria-selected={view === value}
              onClick={() => onView(value)}
              className={`flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 font-display text-lg tracking-wider transition ${
                view === value
                  ? "bg-doom text-void shadow-[0_0_14px_rgb(61_255_127/0.35)]"
                  : "text-steel hover:text-bone"
              }`}
            >
              <span className="truncate">
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </span>
              <span
                className={`font-mono text-xs ${view === value ? "text-void/70" : "text-iron-600"}`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenFilters}
          className={`${iconButton} ${filterCount ? "border-doom/60 text-doom" : ""}`}
          aria-label={filterCount ? `Filters (${filterCount} active)` : "Filters"}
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
          onClick={onToggleSort}
          className={`${iconButton} ${sort === "priority" ? "border-doom/60 text-doom" : ""}`}
          aria-label={
            sort === "priority"
              ? "Sorted by priority. Switch to release order"
              : "Sorted by release date. Switch to priority first"
          }
          title={sort === "priority" ? "Priority first" : "Release order"}
        >
          <SortIcon />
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
