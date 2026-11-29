import {
  PRIORITIES,
  type Priority,
  type StatusMap,
  type WatchItem,
} from "./types";

export interface ProgressCount {
  done: number;
  /** Seen before but long ago: partial credit, shown as a second bar segment. */
  rewatch: number;
  total: number;
}

export interface Progress extends ProgressCount {
  remaining: number;
  inProgress: number;
  byPriority: Record<Priority, ProgressCount>;
}

/** Apply central status overrides on top of the seed statuses. */
export function withStatuses<T extends WatchItem>(
  items: T[],
  statuses: StatusMap,
): T[] {
  return items.map((item) =>
    statuses[item.id] ? { ...item, status: statuses[item.id] } : item,
  );
}

export function isDone(item: Pick<WatchItem, "status">): boolean {
  return item.status === "Recently Watched";
}

export function computeProgress(items: WatchItem[]): Progress {
  const byPriority = Object.fromEntries(
    PRIORITIES.map((p) => [p, { done: 0, rewatch: 0, total: 0 }]),
  ) as Record<Priority, ProgressCount>;

  let done = 0;
  let rewatch = 0;
  let inProgress = 0;
  for (const item of items) {
    const bucket = byPriority[item.priority];
    bucket.total++;
    if (isDone(item)) {
      done++;
      bucket.done++;
    } else if (item.status === "Needs Rewatch") {
      rewatch++;
      bucket.rewatch++;
    } else if (item.status === "In Progress") {
      inProgress++;
    }
  }

  return {
    done,
    rewatch,
    total: items.length,
    remaining: items.length - done,
    inProgress,
    byPriority,
  };
}
