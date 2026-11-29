"use client";

import { useEffect, useState } from "react";

export function useNow(intervalMs = 1000): number | null {
  // null until mounted, so server and client markup match.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ target }: { target: string }) {
  const now = useNow();
  const targetMs = new Date(target).getTime();
  const parts = now === null ? null : split(targetMs - now);
  const done = now !== null && now >= targetMs;

  const cells: [string, string][] = [
    ["Days", parts ? String(parts.days) : "--"],
    ["Hrs", parts ? pad(parts.hours) : "--"],
    ["Min", parts ? pad(parts.minutes) : "--"],
    ["Sec", parts ? pad(parts.seconds) : "--"],
  ];

  if (done) {
    return (
      <p className="font-display text-3xl tracking-wider text-doom glow-doom">
        Showtime. Enjoy the film.
      </p>
    );
  }

  return (
    <div
      className="grid grid-cols-4 gap-2"
      role="timer"
      aria-label={
        parts
          ? `${parts.days} days, ${parts.hours} hours and ${parts.minutes} minutes until the cinema visit`
          : "Countdown to the cinema visit"
      }
    >
      {cells.map(([label, value]) => (
        <div
          key={label}
          className="metal rounded-lg px-1 py-2 text-center"
          aria-hidden="true"
        >
          <div className="font-mono text-2xl font-semibold tabular-nums text-bone sm:text-3xl">
            {value}
          </div>
          <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-steel">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
