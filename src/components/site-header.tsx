import Link from "next/link";
import { siteName } from "@/lib/utils";

export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b border-line bg-chalk/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-ink">
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-lg border-2 border-ink bg-marker text-sm shadow-[2px_2px_0_var(--color-ink)]"
          >
            {"</>"}
          </span>
          {siteName}
        </Link>
        {children}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-8 text-sm text-slate sm:px-8">
        {siteName}. Every project here was designed and built by a student.
      </div>
    </footer>
  );
}
