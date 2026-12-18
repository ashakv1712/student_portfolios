"use client";

import type { FormState } from "@/app/admin/actions";

export function FormStatus({ state, savedText = "Changes saved." }: { state: FormState; savedText?: string }) {
  if (state?.error)
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">
        {state.error}
      </p>
    );
  if (state?.saved)
    return (
      <p role="status" className="rounded-lg border border-mint/30 bg-mint/10 px-4 py-3 text-sm font-medium text-ink">
        {savedText}
      </p>
    );
  return null;
}
