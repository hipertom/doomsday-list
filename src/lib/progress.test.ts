import { describe, expect, it } from "vitest";
import { WATCH_ITEMS, WATCHLIST, FINALE } from "@/data/watchlist";
import { computeProgress, withStatuses } from "./progress";

describe("watchlist seed", () => {
  it("has 20 items in release order with unique ids", () => {
    expect(WATCHLIST).toHaveLength(20);
    expect(new Set(WATCHLIST.map((i) => i.id)).size).toBe(20);
    const dates = WATCHLIST.map((i) => i.releaseDate);
    expect(dates).toEqual([...dates].sort());
  });

  it("keeps the finale out of the to-do items", () => {
    expect(WATCH_ITEMS).toHaveLength(19);
    expect(FINALE.title).toBe("Avengers: Doomsday");
    expect(FINALE.status).toBe("Tickets Booked");
  });
});

describe("withStatuses", () => {
  it("overrides seed statuses and leaves the rest untouched", () => {
    const items = withStatuses(WATCH_ITEMS, { 11: "Recently Watched" });
    expect(items.find((i) => i.id === 11)?.status).toBe("Recently Watched");
    expect(items.find((i) => i.id === 12)?.status).toBe("To Watch");
  });
});

describe("computeProgress", () => {
  it("counts Recently Watched as done, per priority", () => {
    const p = computeProgress(WATCH_ITEMS);
    expect(p.total).toBe(19);
    expect(p.done).toBe(5); // ids 4, 5, 7, 13, 14
    expect(p.remaining).toBe(10); // To Watch + In Progress
    expect(p.seen).toBe(9);
    expect(p.inProgress).toBe(2); // ids 9, 16
    expect(p.rewatch).toBe(4); // ids 1, 2, 3, 6
    expect(p.byPriority["must-watch"]).toEqual({ done: 3, rewatch: 0, seen: 3, total: 10 });
    expect(p.byPriority.recommended).toEqual({ done: 2, rewatch: 3, seen: 5, total: 6 });
    expect(p.byPriority.optional).toEqual({ done: 0, rewatch: 1, seen: 1, total: 3 });
  });

  it("updates when statuses change", () => {
    const p = computeProgress(
      withStatuses(WATCH_ITEMS, { 11: "Recently Watched", 4: "To Watch" }),
    );
    expect(p.done).toBe(5);
    expect(p.byPriority["must-watch"].done).toBe(4);
    expect(p.byPriority.recommended.done).toBe(1);
    expect(p.rewatch).toBe(4);
  });
});
