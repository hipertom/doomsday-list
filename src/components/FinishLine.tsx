"use client";

import Image from "next/image";
import { CINEMA_DATE_LABEL, CINEMA_TIME_LABEL } from "@/data/watchlist";
import type { WatchItem } from "@/lib/types";
import { useNow } from "./Countdown";

interface FinishLineProps {
  item: WatchItem;
  target: string;
  backdrop: string | null;
  poster: string | null;
  remaining: number;
}

export function FinishLine({ item, target, backdrop, poster, remaining }: FinishLineProps) {
  const now = useNow(60_000);
  const targetMs = new Date(target).getTime();
  const complete = now !== null && now >= targetMs;
  const daysLeft =
    now === null ? null : Math.max(0, Math.floor((targetMs - now) / 86_400_000));

  return (
    <section aria-labelledby="finish-title" className="relative mt-4 pl-9">
      <span
        className="absolute left-[3px] top-8 z-10 size-[18px] rounded-full bg-doom ring-4 ring-void shadow-[0_0_20px_4px_rgb(61_255_127/0.6)]"
        aria-hidden="true"
      />
      <p className="mb-3 -ml-9 flex items-center gap-3">
        <span className="relative z-10 rounded-md bg-doom px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-void">
          Finish line
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-doom/60 to-transparent" />
      </p>

      <div className="relative overflow-hidden rounded-2xl border border-doom/40 shadow-[0_0_40px_-8px_rgb(61_255_127/0.45)]">
        <div className="scanlines absolute inset-0">
          {backdrop && (
            <Image src={backdrop} alt="" fill unoptimized className="object-cover opacity-45" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/80 to-void/30" />
        </div>

        <div className="relative flex gap-4 p-4 sm:p-6">
          {poster && (
            <div className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-lg ring-1 ring-doom/40 sm:w-32">
              <Image src={poster} alt={`${item.title} poster`} fill unoptimized className="object-cover" />
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-doom glow-doom">
              {complete ? "Mission complete" : "Admit one · Cinema"}
            </p>
            <h2
              id="finish-title"
              className="mt-1 font-display text-4xl leading-[0.9] tracking-wide sm:text-5xl"
            >
              <span className="title-metal">{item.title}</span>
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-wider">
              <div>
                <dt className="text-steel">Date</dt>
                <dd className="text-bone">{CINEMA_DATE_LABEL}</dd>
              </div>
              <div>
                <dt className="text-steel">Time</dt>
                <dd className="text-bone">{CINEMA_TIME_LABEL}</dd>
              </div>
              <div>
                <dt className="text-steel">Status</dt>
                <dd className="text-doom">{item.status}</dd>
              </div>
              <div>
                <dt className="text-steel">{complete ? "Result" : "Days to go"}</dt>
                <dd className="text-bone">
                  {complete ? "Caught up" : daysLeft ?? "--"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="relative flex items-center gap-4 border-t border-dashed border-doom/30 bg-void/70 px-4 py-3 sm:px-6">
          <div className="barcode h-8 w-28 opacity-80" aria-hidden="true" />
          <p className="flex-1 text-right text-sm text-steel">
            {complete ? (
              <span className="text-doom">Hope it was worth the wait.</span>
            ) : remaining === 0 ? (
              <span className="text-doom">All caught up. You&apos;re ready.</span>
            ) : (
              <>
                <span className="text-bone">{remaining}</span>{" "}
                {remaining === 1 ? "essential" : "essentials"} to go before the lights go down.
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
