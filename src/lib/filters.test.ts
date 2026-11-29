import { describe, expect, it } from "vitest";
import { WATCH_ITEMS } from "@/data/watchlist";
import {
  DEFAULT_FILTERS,
  applyFilters,
  eraLabel,
  eraOf,
  sortItems,
  toggle,
} from "./filters";
import { isEditableStatus } from "./types";

const ids = (items: { id: number }[]) => items.map((i) => i.id);

describe("applyFilters", () => {
  it("Essentials (default) shows only To Watch and In Progress", () => {
    const essentials = applyFilters(WATCH_ITEMS, DEFAULT_FILTERS);
    expect(essentials).toHaveLength(10);
    expect(essentials.every((i) => i.status === "To Watch" || i.status === "In Progress")).toBe(true);
  });

  it("Optional adds Needs Rewatch", () => {
    const optional = applyFilters(WATCH_ITEMS, { ...DEFAULT_FILTERS, view: "optional" });
    expect(optional).toHaveLength(14);
    expect(optional.some((i) => i.status === "Needs Rewatch")).toBe(true);
    expect(optional.every((i) => i.status !== "Recently Watched")).toBe(true);
  });

  it("All view shows everything", () => {
    expect(applyFilters(WATCH_ITEMS, { ...DEFAULT_FILTERS, view: "all" })).toHaveLength(19);
  });

  it("combines groups with AND and values within a group with OR", () => {
    const result = applyFilters(WATCH_ITEMS, {
      ...DEFAULT_FILTERS,
      view: "all",
      priorities: ["must-watch"],
      eras: ["MCU 5", "MCU 6"],
    });
    expect(ids(result)).toEqual([14, 16, 17, 18, 19]);
  });

  it("filters by tag and status", () => {
    expect(
      ids(applyFilters(WATCH_ITEMS, { ...DEFAULT_FILTERS, tags: ["post-credits-scene"] })),
    ).toEqual([15]);
    expect(
      ids(applyFilters(WATCH_ITEMS, { ...DEFAULT_FILTERS, statuses: ["In Progress"] })),
    ).toEqual([9, 16]);
  });

  it("filters Fox X-Men by era", () => {
    expect(
      ids(applyFilters(WATCH_ITEMS, { ...DEFAULT_FILTERS, eras: ["Fox X-Men"] })),
    ).toEqual([]); // both are Needs Rewatch, so not essentials
    expect(
      ids(applyFilters(WATCH_ITEMS, { ...DEFAULT_FILTERS, view: "optional", eras: ["Fox X-Men"] })),
    ).toEqual([1, 2]);
  });
});

describe("eras", () => {
  it("derives and labels eras", () => {
    expect(eraOf({ universe: "Fox X-Men", phase: null })).toBe("Fox X-Men");
    expect(eraOf({ universe: "MCU", phase: 4 })).toBe("MCU 4");
    expect(eraLabel("MCU 4")).toBe("Phase 4");
  });
});

describe("sortItems", () => {
  it("sorts by priority first, then release date", () => {
    const sorted = sortItems(WATCH_ITEMS, "priority");
    expect(sorted[0].priority).toBe("must-watch");
    expect(sorted.at(-1)?.priority).toBe("optional");
    expect(ids(sorted.slice(0, 3))).toEqual([5, 7, 9]);
  });

  it("does not mutate the input", () => {
    const before = ids(WATCH_ITEMS);
    sortItems(WATCH_ITEMS, "priority");
    expect(ids(WATCH_ITEMS)).toEqual(before);
  });
});

describe("helpers", () => {
  it("toggles values", () => {
    expect(toggle([1, 2], 2)).toEqual([1]);
    expect(toggle([1], 2)).toEqual([1, 2]);
  });

  it("only accepts editable statuses", () => {
    expect(isEditableStatus("Recently Watched")).toBe(true);
    expect(isEditableStatus("Tickets Booked")).toBe(false);
    expect(isEditableStatus("Done")).toBe(false);
    expect(isEditableStatus(3)).toBe(false);
  });
});
