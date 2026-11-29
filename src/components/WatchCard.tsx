import Image from "next/image";
import { eraLabel, eraOf } from "@/lib/filters";
import { isDone } from "@/lib/progress";
import type { WatchItem } from "@/lib/types";
import { ChevronIcon, FilmIcon, LockIcon, SparkIcon, TvIcon } from "./icons";
import { PRIORITY_STYLE, STATUS_STYLE, TAG_STYLE, formatReleaseDate } from "./meta";

interface WatchCardProps {
  item: WatchItem;
  poster: string | null;
  editable: boolean;
  saving: boolean;
  onStatusClick: (item: WatchItem) => void;
}

export function WatchCard({ item, poster, editable, saving, onStatusClick }: WatchCardProps) {
  const status = STATUS_STYLE[item.status];
  const done = isDone(item);
  const postCreditsOnly = item.tags.includes("post-credits-scene");
  const season = item.seasons?.join(", ");

  return (
    <article
      className={`ticket-notch metal relative flex overflow-hidden rounded-xl [--notch-x:94px] sm:[--notch-x:122px] ${
        postCreditsOnly ? "ring-1 ring-amber/40" : ""
      }`}
    >
      {/* Poster */}
      <div className="relative w-[88px] shrink-0 self-stretch bg-iron-950 sm:w-[116px]">
        {poster ? (
          <Image
            src={poster}
            alt={`${item.title} poster`}
            fill
            unoptimized
            sizes="116px"
            className={`object-cover transition ${done ? "opacity-60 saturate-[0.35]" : ""}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center font-display text-lg leading-tight text-iron-600">
            {item.title}
          </div>
        )}
        {done && (
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded border-2 border-doom bg-void/70 px-1.5 font-display text-lg tracking-widest text-doom glow-doom">
            Seen
          </span>
        )}
      </div>

      {/* Perforation */}
      <div className="perforation w-3 shrink-0" aria-hidden="true" />

      {/* Body */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 py-3 pr-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-[0.15em] text-steel">
          <time dateTime={item.releaseDate}>{formatReleaseDate(item.releaseDate)}</time>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            {item.type === "Series" ? <TvIcon /> : <FilmIcon />}
            {item.type}
            {season && ` ${season}`}
            {item.episodes && ` · ${item.episodes} ep`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{eraLabel(eraOf(item))}</span>
        </p>

        <h3 className="font-display text-[1.6rem] leading-[0.95] tracking-wide text-bone sm:text-3xl">
          {item.title}
          {season && <span className="text-doom"> {season}</span>}
        </h3>

        {postCreditsOnly && (
          <p className="flex items-center gap-1.5 self-start rounded-md border border-amber/50 bg-amber/10 px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-amber">
            <SparkIcon />
            Post-credits scene only
          </p>
        )}

        <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
          <li
            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${PRIORITY_STYLE[item.priority].badge}`}
          >
            {item.priority}
          </li>
          {item.tags.map((tag) => (
            <li
              key={tag}
              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                TAG_STYLE[tag] ?? "border-iron-700 text-steel"
              }`}
            >
              #{tag}
            </li>
          ))}
        </ul>

        {item.note && !postCreditsOnly && (
          <p className="text-xs italic text-steel">{item.note}</p>
        )}

        <button
          type="button"
          onClick={() => onStatusClick(item)}
          className={`mt-auto inline-flex min-h-10 items-center gap-2 self-start rounded-full border px-3 text-sm font-medium transition active:scale-[0.97] ${status.chip} ${
            saving ? "opacity-60" : ""
          }`}
          aria-label={`Status: ${item.status}. ${editable ? "Change status" : "Unlock to change status"}`}
        >
          <span className={`size-2 rounded-full ${status.dot}`} aria-hidden="true" />
          {status.label}
          {editable ? (
            <ChevronIcon className="text-xs opacity-70" />
          ) : (
            <LockIcon className="text-xs opacity-60" />
          )}
        </button>
      </div>
    </article>
  );
}
