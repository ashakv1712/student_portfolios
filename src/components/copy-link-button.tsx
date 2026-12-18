"use client";

import { useState } from "react";
import { LinkIcon } from "./icons";

export function CopyLinkButton({ path, className = "btn-ghost" }: { path: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.origin + path);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          window.prompt("Copy this link", window.location.origin + path);
        }
      }}
    >
      <LinkIcon className="size-4" />
      <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
    </button>
  );
}
