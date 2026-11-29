import {
  PRIORITIES,
  REMAINING_STATUSES,
  type Priority,
  type Status,
  type Tag,
  type Universe,
  type WatchItem,
} from "./types";

export type View = "left" | "all";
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
  view: "left",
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
      (filters.view === "all" || REMAINING_STATUSES.includes(item.status)) &&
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
