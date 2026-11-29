import { DEFAULT_FILTERS, VIEWS, type Era, type Filters, type SortMode, type View } from "./filters";
import { EDITABLE_STATUSES, PRIORITIES, TAGS } from "./types";

/** Per-device view preferences, kept in a cookie so the server renders them. */
export const PREFS_COOKIE = "doomsday_prefs";

export interface Prefs {
  filters: Filters;
  sort: SortMode;
}

export const DEFAULT_PREFS: Prefs = { filters: DEFAULT_FILTERS, sort: "release" };

function only<T>(allowed: readonly T[], value: unknown): T[] {
  return Array.isArray(value) ? value.filter((v): v is T => allowed.includes(v as T)) : [];
}

export function parsePrefs(raw: string | undefined): Prefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const data = JSON.parse(decodeURIComponent(raw)) as {
      filters?: Record<string, unknown>;
      sort?: unknown;
    };
    const f = data.filters ?? {};
    return {
      sort: data.sort === "priority" ? "priority" : "release",
      filters: {
        view: VIEWS.includes(f.view as View) ? (f.view as View) : DEFAULT_FILTERS.view,
        statuses: only(EDITABLE_STATUSES, f.statuses),
        priorities: only(PRIORITIES, f.priorities),
        eras: Array.isArray(f.eras)
          ? f.eras.filter((e): e is Era => typeof e === "string" && /^(Fox X-Men|MCU \d)$/.test(e))
          : [],
        tags: only(TAGS, f.tags),
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function serializePrefs(prefs: Prefs): string {
  return encodeURIComponent(JSON.stringify(prefs));
}
