"use client";

import { useState, useTransition } from "react";

export function DeleteButton({
  action,
  label,
  confirmText,
}: {
  action: () => Promise<void>;
  label: string;
  confirmText: string;
}) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!asking) {
    return (
      <button type="button" className="btn border border-danger/30 bg-white text-danger hover:bg-danger/5" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-ink">{confirmText}</span>
      <button
        type="button"
        className="btn bg-danger text-white hover:bg-danger/90"
        disabled={pending}
        onClick={() =>
          start(async () => {
            try {
              await action();
            } catch (e) {
              if (e instanceof Error && !e.message.includes("NEXT_REDIRECT")) setError(e.message);
              else throw e;
            }
          })
        }
      >
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button type="button" className="btn-ghost" onClick={() => setAsking(false)} disabled={pending}>
        Keep it
      </button>
      {error && <p className="w-full text-sm text-danger">{error}</p>}
    </div>
  );
}
