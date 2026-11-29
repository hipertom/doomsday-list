"use client";

import { EDITABLE_STATUSES, type EditableStatus, type WatchItem } from "@/lib/types";
import { CheckIcon } from "./icons";
import { STATUS_STYLE } from "./meta";
import { Sheet } from "./Sheet";

interface StatusPickerProps {
  item: WatchItem;
  onPick: (status: EditableStatus) => void;
  onClose: () => void;
}

export function StatusPicker({ item, onPick, onClose }: StatusPickerProps) {
  const season = item.seasons?.join(", ");
  return (
    <Sheet
      title={season ? `${item.title} ${season}` : item.title}
      subtitle="Set status"
      onClose={onClose}
    >
      <ul className="grid gap-2">
        {EDITABLE_STATUSES.map((status) => {
          const style = STATUS_STYLE[status];
          const current = item.status === status;
          return (
            <li key={status}>
              <button
                type="button"
                onClick={() => onPick(status)}
                data-autofocus={current ? "" : undefined}
                aria-pressed={current}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl border px-4 text-left transition active:scale-[0.99] ${
                  current
                    ? style.chip
                    : "border-iron-700 bg-iron-950/60 text-bone hover:border-iron-600"
                }`}
              >
                <span className={`size-3 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
                <span className="flex-1">
                  <span className="block font-medium">{style.label}</span>
                  <span className="block text-xs text-steel">{style.hint}</span>
                </span>
                {current && <CheckIcon className="text-lg" />}
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
