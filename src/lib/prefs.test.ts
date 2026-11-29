import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS } from "./filters";
import { DEFAULT_PREFS, parsePrefs, serializePrefs } from "./prefs";

describe("prefs cookie", () => {
  it("round-trips", () => {
    const prefs = {
      sort: "priority" as const,
      filters: { ...DEFAULT_FILTERS, view: "all" as const, eras: ["MCU 4" as const], tags: ["official" as const] },
    };
    expect(parsePrefs(serializePrefs(prefs))).toEqual(prefs);
  });

  it("falls back to defaults on junk and drops unknown values", () => {
    expect(parsePrefs(undefined)).toEqual(DEFAULT_PREFS);
    expect(parsePrefs("%%%")).toEqual(DEFAULT_PREFS);
    const parsed = parsePrefs(
      encodeURIComponent(JSON.stringify({ filters: { statuses: ["To Watch", "Bogus"], eras: ["MCU 9x"] } })),
    );
    expect(parsed.filters.statuses).toEqual(["To Watch"]);
    expect(parsed.filters.eras).toEqual([]);
  });

  it("maps the old What's left view to the Essentials default", () => {
    const old = encodeURIComponent(JSON.stringify({ filters: { view: "left" } }));
    expect(parsePrefs(old).filters.view).toBe("essentials");
  });
});
