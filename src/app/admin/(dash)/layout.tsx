import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { SetupNotice } from "@/components/setup-notice";
import { isConfigured } from "@/lib/utils";
import { signOut } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isConfigured()) return <main className="px-5 py-20"><SetupNotice /></main>;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin, error } = await supabase.rpc("is_admin");

  const nav = (
    <nav className="flex items-center gap-1 text-[15px] sm:gap-2">
      <Link href="/admin" className="rounded-full px-3 py-1.5 font-semibold hover:bg-white">Students</Link>
      <Link href="/" className="rounded-full px-3 py-1.5 font-semibold hover:bg-white">View site</Link>
      <form action={signOut}>
        <button className="rounded-full px-3 py-1.5 font-semibold text-slate hover:bg-white hover:text-ink">Sign out</button>
      </form>
    </nav>
  );

  return (
    <>
      <SiteHeader>{nav}</SiteHeader>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        {isAdmin ? (
          children
        ) : (
          <div className="mx-auto max-w-2xl rounded-2xl border-2 border-ink bg-white p-8 shadow-[5px_5px_0_var(--color-ink)]">
            <h1 className="font-display text-2xl font-bold">One more step: make yourself an admin</h1>
            <p className="mt-3 leading-relaxed text-slate">
              You’re signed in as <strong className="text-ink">{user.email}</strong>, but this account isn’t on the admin
              list yet. In Supabase, open <strong className="text-ink">SQL Editor</strong>, run this, then refresh this page.
            </p>
            <pre className="mt-5 overflow-x-auto rounded-lg bg-ink p-4 text-sm leading-relaxed text-white">
              {`insert into public.admins (user_id)\nvalues ('${user.id}');`}
            </pre>
            {error && (
              <p className="mt-4 text-sm text-danger">
                Supabase said: {error.message}. If it mentions <code>is_admin</code>, run <code>supabase/schema.sql</code> first.
              </p>
            )}
          </div>
        )}
      </main>
    </>
  );
}
