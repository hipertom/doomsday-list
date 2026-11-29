"use client";

import type { ReactNode } from "react";
import {
  DEFAULT_FILTERS,
  VIEWS,
  activeFilterCount,
  eraLabel,
  toggle,
  type Era,
  type Filters,
  type SortMode,
} from "@/lib/filters";
import { EDITABLE_STATUSES, PRIORITIES, type Tag } from "@/lib/types";
import { STATUS_STYLE } from "./meta";
import { Sheet } from "./Sheet";
import { VIEW_LABEL } from "./Toolbar";

const PRESET_HINT = {
  essentials: "to watch + in progress",
  optional: "+ needs rewatch",
  all: "every title",
} as const;

interface FilterSheetProps {
  filters: Filters;
  eras: Era[];
  tags: Tag[];
  resultCount: number;
  sort: SortMode;
  onSort: (sort: SortMode) => void;
  onChange: (filters: Filters) => void;
  onClose: () => void;
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition active:scale-[0.97] ${
        active
          ? "border-doom bg-doom/15 text-doom"
          : "border-iron-700 bg-iron-950/60 text-steel-light hover:border-iron-600"
      }`}
    >
      {children}
    </button>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="mb-5">
      <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-steel">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export function FilterSheet({
  filters,
  eras,
  tags,
  resultCount,
  sort,
  onSort,
  onChange,
  onClose,
}: FilterSheetProps) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <Sheet title="Filters" subtitle="Combine to narrow down the list" onClose={onClose}>
      <Group label="Preset">
        {VIEWS.map((view) => (
          <Chip key={view} active={filters.view === view} onClick={() => set({ view })}>
            {VIEW_LABEL[view]}
            <span className="text-[11px] opacity-70">· {PRESET_HINT[view]}</span>
          </Chip>
        ))}
      </Group>

      <Group label="Sort">
        <Chip active={sort === "release"} onClick={() => onSort("release")}>
          Release order
        </Chip>
        <Chip active={sort === "priority"} onClick={() => onSort("priority")}>
          Priority first
        </Chip>
      </Group>

      <Group label="Status">
        {EDITABLE_STATUSES.map((s) => (
          <Chip
            key={s}
            active={filters.statuses.includes(s)}
            onClick={() => set({ statuses: toggle(filters.statuses, s) })}
          >
            <span className={`size-2 rounded-full ${STATUS_STYLE[s].dot}`} aria-hidden="true" />
            {s}
          </Chip>
        ))}
      </Group>

      <Group label="Priority">
        {PRIORITIES.map((p) => (
          <Chip
            key={p}
            active={filters.priorities.includes(p)}
            onClick={() => set({ priorities: toggle(filters.priorities, p) })}
          >
            {p}
          </Chip>
        ))}
      </Group>

      <Group label="Universe / phase">
        {eras.map((era) => (
          <Chip
            key={era}
            active={filters.eras.includes(era)}
            onClick={() => set({ eras: toggle(filters.eras, era) })}
          >
            {era === "Fox X-Men" ? era : `MCU ${eraLabel(era)}`}
          </Chip>
        ))}
      </Group>

      <Group label="Tag">
        {tags.map((tag) => (
          <Chip
            key={tag}
            active={filters.tags.includes(tag)}
            onClick={() => set({ tags: toggle(filters.tags, tag) })}
          >
            #{tag}
          </Chip>
        ))}
      </Group>

      <div className="sticky bottom-0 -mx-4 flex gap-2 bg-gradient-to-t from-iron-900 via-iron-900 to-transparent px-4 pt-4">
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_FILTERS, view: filters.view })}
          disabled={activeFilterCount(filters) === 0}
          className="h-12 rounded-xl border border-iron-600 px-4 text-sm text-steel-light disabled:opacity-40"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-12 flex-1 rounded-xl bg-doom font-display text-xl tracking-wider text-void"
        >
          Show {resultCount} {resultCount === 1 ? "title" : "titles"}
        </button>
      </div>
    </Sheet>
  );
}
