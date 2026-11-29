import {
  PRIORITIES,
  type Priority,
  type Status,
  type Tag,
  type Universe,
  type WatchItem,
} from "./types";

/**
 * View presets:
 * - essentials: what you still have to watch (To Watch + In Progress)
 * - optional:   essentials plus titles that could use a refresh (Needs Rewatch)
 * - all:        every title, no status restriction
 */
export const VIEWS = ["essentials", "optional", "all"] as const;
export type View = (typeof VIEWS)[number];

export const VIEW_STATUSES: Record<View, readonly Status[] | null> = {
  essentials: ["To Watch", "In Progress"],
  optional: ["To Watch", "In Progress", "Needs Rewatch"],
  all: null,
};

export function inView(status: Status, view: View): boolean {
  const allowed = VIEW_STATUSES[view];
  return allowed === null || allowed.includes(status);
}
export type SortMode = "release" | "priority";

/** A group key for universe/phase filtering: "Fox X-Men" or "MCU 1".."MCU 6". */
export type Era = "Fox X-Men" | `MCU ${number}`;

export interface Filters {
  view: View;
  statuses: Status[];
  priorities: Priority[];
  eras: Era[];
  tags: Tag[];
}

export const DEFAULT_FILTERS: Filters = {
  view: "essentials",
  statuses: [],
  priorities: [],
  eras: [],
  tags: [],
};

export function eraOf(item: Pick<WatchItem, "universe" | "phase">): Era {
  return item.universe === ("Fox X-Men" satisfies Universe)
    ? "Fox X-Men"
    : `MCU ${item.phase ?? 0}`;
}

export function eraLabel(era: Era): string {
  return era === "Fox X-Men" ? "Fox X-Men" : `Phase ${era.slice(4)}`;
}

/** Empty selection in a group means "no filter" for that group. */
function matches<T>(selected: T[], value: T): boolean {
  return selected.length === 0 || selected.includes(value);
}

export function applyFilters<T extends WatchItem>(
  items: T[],
  filters: Filters,
): T[] {
  return items.filter(
    (item) =>
      inView(item.status, filters.view) &&
      matches(filters.statuses, item.status) &&
      matches(filters.priorities, item.priority) &&
      matches(filters.eras, eraOf(item)) &&
      (filters.tags.length === 0 ||
        filters.tags.some((t) => item.tags.includes(t))),
  );
}

export function activeFilterCount(filters: Filters): number {
  return (
    filters.statuses.length +
    filters.priorities.length +
    filters.eras.length +
    filters.tags.length
  );
}

export function sortItems<T extends WatchItem>(items: T[], mode: SortMode): T[] {
  const byRelease = (a: T, b: T) => a.releaseDate.localeCompare(b.releaseDate);
  const sorted = [...items];
  if (mode === "release") return sorted.sort(byRelease);
  return sorted.sort(
    (a, b) =>
      PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) ||
      byRelease(a, b),
  );
}

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}
