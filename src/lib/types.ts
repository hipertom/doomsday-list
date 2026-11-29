export const STATUSES = [
  "To Watch",
  "In Progress",
  "Needs Rewatch",
  "Recently Watched",
  "Tickets Booked",
] as const;
export type Status = (typeof STATUSES)[number];

/** Statuses a regular (non-finale) item can be set to. */
export const EDITABLE_STATUSES = [
  "To Watch",
  "In Progress",
  "Needs Rewatch",
  "Recently Watched",
] as const satisfies readonly Status[];
export type EditableStatus = (typeof EDITABLE_STATUSES)[number];

/** Statuses that count as "still to do" for the What's left view. */
export const REMAINING_STATUSES: readonly Status[] = [
  "To Watch",
  "In Progress",
  "Needs Rewatch",
];

export const PRIORITIES = ["must-watch", "recommended", "optional"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const UNIVERSES = ["Fox X-Men", "MCU"] as const;
export type Universe = (typeof UNIVERSES)[number];

export const TAGS = [
  "pre-endgame",
  "post-endgame",
  "official",
  "optional",
  "post-credits-scene",
  "finale",
] as const;
export type Tag = (typeof TAGS)[number];

export type ItemType = "Film" | "Series" | "Cinema";

export type TmdbRef =
  | { kind: "movie"; id: number }
  | { kind: "tv"; id: number; season: number };

export interface WatchItem {
  id: number;
  releaseDate: string;
  title: string;
  type: ItemType;
  seasons?: string[];
  episodes?: number;
  status: Status;
  priority: Priority;
  universe: Universe;
  phase: number | null;
  tags: Tag[];
  note?: string;
  tmdb: TmdbRef;
}

/** Map of item id → status, as stored centrally. */
export type StatusMap = Record<number, Status>;

export function isEditableStatus(value: unknown): value is EditableStatus {
  return (
    typeof value === "string" &&
    (EDITABLE_STATUSES as readonly string[]).includes(value)
  );
}
