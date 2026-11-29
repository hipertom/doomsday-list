import type { Priority, Status, Tag } from "@/lib/types";

export const STATUS_STYLE: Record<
  Status,
  { dot: string; chip: string; label: string; hint: string }
> = {
  "To Watch": {
    dot: "bg-steel",
    chip: "border-iron-600 bg-iron-800 text-steel-light",
    label: "To Watch",
    hint: "Not started yet",
  },
  "In Progress": {
    dot: "bg-amber",
    chip: "border-amber/40 bg-amber/10 text-amber",
    label: "In Progress",
    hint: "Currently watching",
  },
  "Needs Rewatch": {
    dot: "bg-ice",
    chip: "border-ice/40 bg-ice/10 text-ice",
    label: "Needs Rewatch",
    hint: "Seen long ago — could use a refresh",
  },
  "Recently Watched": {
    dot: "bg-doom",
    chip: "border-doom/50 bg-doom/10 text-doom",
    label: "Recently Watched",
    hint: "Fresh in memory — done",
  },
  "Tickets Booked": {
    dot: "bg-doom",
    chip: "border-doom/60 bg-doom/15 text-doom",
    label: "Tickets Booked",
    hint: "See you at the cinema",
  },
};

export const PRIORITY_STYLE: Record<Priority, { badge: string; bar: string }> = {
  "must-watch": {
    badge: "bg-doom text-void border-doom",
    bar: "bg-doom",
  },
  recommended: {
    badge: "border-doom/50 text-doom bg-transparent",
    bar: "bg-doom-dim",
  },
  optional: {
    badge: "border-iron-600 text-steel bg-transparent",
    bar: "bg-iron-600",
  },
};

export const TAG_STYLE: Partial<Record<Tag, string>> = {
  "post-credits-scene": "border-amber/50 text-amber",
  finale: "border-doom/60 text-doom",
};

export function formatReleaseDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
