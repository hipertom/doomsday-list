import Image from "next/image";
import type { Progress } from "@/lib/progress";
import { PRIORITIES } from "@/lib/types";
import { Countdown } from "./Countdown";
import { PRIORITY_STYLE } from "./meta";

interface HeroProps {
  backdrop: string | null;
  target: string;
  progress: Progress;
}

export function Hero({ backdrop, target, progress }: HeroProps) {
  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <header className="relative overflow-hidden border-b border-iron-700/60">
      <div className="scanlines absolute inset-0">
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            unoptimized
            className="object-cover object-top opacity-35 saturate-50"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-void/40 via-void/75 to-void" />
        <div className="absolute inset-x-0 top-0 h-1 bg-doom/70 shadow-[0_0_24px_4px_rgb(61_255_127/0.45)]" />
      </div>

      <div className="relative mx-auto max-w-2xl px-4 pb-6 pt-10 sm:px-6 sm:pt-14">
        <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-doom glow-doom">
          Catch-up protocol
        </p>
        <h1 className="mt-1 font-display text-[19vw] leading-[0.82] tracking-wide sm:text-8xl">
          <span className="title-metal">Doomsday</span>
        </h1>
        <p className="mt-2 text-sm text-steel">
          Everything to watch before{" "}
          <span className="text-bone">Avengers: Doomsday</span> ·{" "}
          <span className="font-mono text-bone">Fri 19 Dec 2026 · 20:00</span>
        </p>

        <div className="mt-5">
          <Countdown target={target} />
        </div>

        <section aria-label="Progress" className="metal mt-4 rounded-xl p-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-steel">
                Watched
              </p>
              <p className="font-display text-4xl leading-none tracking-wide">
                <span className="text-doom glow-doom">{progress.done}</span>
                <span className="text-steel"> / {progress.total}</span>
              </p>
            </div>
            <p className="text-right text-sm text-steel">
              <span className="text-bone">{progress.remaining}</span> left
              {progress.inProgress > 0 && (
                <>
                  {" · "}
                  <span className="text-amber">{progress.inProgress}</span> in progress
                </>
              )}
            </p>
          </div>

          <div
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-iron-950 ring-1 ring-iron-700"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.done}
            aria-label={`${progress.done} of ${progress.total} watched`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-doom-dim to-doom shadow-[0_0_12px_rgb(61_255_127/0.6)] transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <dl className="mt-4 grid grid-cols-3 gap-3">
            {PRIORITIES.map((p) => {
              const { done, total } = progress.byPriority[p];
              return (
                <div key={p}>
                  <dt className="truncate font-mono text-[10px] uppercase tracking-[0.15em] text-steel">
                    {p}
                  </dt>
                  <dd className="mt-1">
                    <span className="font-display text-xl tracking-wide text-bone">
                      {done}/{total}
                    </span>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-iron-950">
                      <div
                        className={`h-full rounded-full ${PRIORITY_STYLE[p].bar} transition-[width] duration-500`}
                        style={{ width: `${total ? (done / total) * 100 : 0}%` }}
                      />
                    </div>
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      </div>
    </header>
  );
}
