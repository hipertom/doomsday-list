"use client";

import { useState, type FormEvent } from "react";
import { UnlockIcon } from "./icons";
import { Sheet } from "./Sheet";

interface PinDialogProps {
  onUnlocked: () => void;
  onClose: () => void;
}

export function PinDialog({ onUnlocked, onClose }: PinDialogProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!pin.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        onUnlocked();
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Something went wrong.");
      setPin("");
    } catch {
      setError("No connection. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      title="Unlock editing"
      subtitle="Enter your PIN once — this device will remember it."
      onClose={onClose}
    >
      <form onSubmit={submit} className="grid gap-3">
        <label className="sr-only" htmlFor="pin">
          PIN
        </label>
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className="h-14 w-full rounded-xl border border-iron-600 bg-iron-950 px-4 text-center font-mono text-2xl tracking-[0.5em] text-bone outline-none transition focus:border-doom focus:shadow-[0_0_0_3px_rgb(61_255_127/0.2)]"
          placeholder="••••"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "pin-error" : undefined}
        />
        {error && (
          <p id="pin-error" role="alert" className="text-sm text-blood">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || !pin.trim()}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-doom font-display text-xl tracking-wider text-void shadow-[0_0_20px_rgb(61_255_127/0.35)] transition active:scale-[0.99] disabled:opacity-50"
        >
          <UnlockIcon />
          {busy ? "Checking…" : "Unlock"}
        </button>
      </form>
    </Sheet>
  );
}
