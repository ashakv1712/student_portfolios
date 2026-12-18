import { LockIcon } from "./icons";
import { prettyUrl } from "@/lib/utils";

/**
 * A small browser window around a screenshot, with the project's real address
 * in the bar. The hard ink shadow is the site's signature.
 */
export function BrowserFrame({
  url,
  children,
  size = "md",
  className = "",
}: {
  url?: string | null;
  children: React.ReactNode;
  size?: "md" | "lg";
  className?: string;
}) {
  const address = prettyUrl(url) ?? "not published yet";
  const lg = size === "lg";
  return (
    <div
      className={`overflow-hidden rounded-xl border-2 border-ink bg-white ${
        lg ? "shadow-[8px_8px_0_var(--color-ink)]" : "shadow-[5px_5px_0_var(--color-ink)]"
      } ${className}`}
    >
      <div
        className={`flex items-center gap-3 border-b-2 border-ink bg-chalk ${
          lg ? "px-4 py-2.5" : "px-3 py-2"
        }`}
      >
        <div className="flex shrink-0 gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full border-[1.5px] border-ink bg-[#ff6b5e]" />
          <span className="size-2.5 rounded-full border-[1.5px] border-ink bg-marker" />
          <span className="size-2.5 rounded-full border-[1.5px] border-ink bg-mint" />
        </div>
        <div
          className={`flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-white px-2.5 text-slate ring-1 ring-line ${
            lg ? "py-1 text-[13px]" : "py-0.5 text-xs"
          }`}
        >
          <LockIcon className="size-3 shrink-0" />
          <span className="truncate">{address}</span>
        </div>
      </div>
      {children}
    </div>
  );
}
