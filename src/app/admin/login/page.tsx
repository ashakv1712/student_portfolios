import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="mat grid flex-1 place-items-center px-5 py-16">
        <div className="w-full max-w-sm rounded-2xl border-2 border-ink bg-white p-8 shadow-[6px_6px_0_var(--color-ink)]">
          <h1 className="font-display text-3xl font-bold tracking-tight">Admin sign in</h1>
          <p className="mt-2 text-[15px] text-slate">Add students, projects and screenshots.</p>
          <LoginForm />
        </div>
      </main>
    </>
  );
}
