import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mat grid flex-1 place-items-center px-5 py-24 text-center">
        <div>
          <p className="font-display text-8xl font-extrabold tracking-tight text-ink/15">404</p>
          <h1 className="mt-2 font-display text-3xl font-bold">This page isn’t here</h1>
          <p className="mt-3 text-slate">The link may have a typo, or the portfolio was renamed.</p>
          <Link href="/" className="btn-primary mt-8">See all students</Link>
        </div>
      </main>
    </>
  );
}
