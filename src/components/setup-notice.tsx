export function SetupNotice({ detail }: { detail?: string }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border-2 border-ink bg-white p-8 shadow-[5px_5px_0_var(--color-ink)]">
      <h2 className="font-display text-2xl font-bold">Connect Supabase to get started</h2>
      <p className="mt-3 leading-relaxed text-slate">
        Copy <code className="rounded bg-chalk px-1.5 py-0.5 text-ink">.env.example</code> to{" "}
        <code className="rounded bg-chalk px-1.5 py-0.5 text-ink">.env.local</code>, add your project URL and anon key,
        run <code className="rounded bg-chalk px-1.5 py-0.5 text-ink">supabase/schema.sql</code> in the SQL Editor, then
        restart the dev server. The README walks through each step.
      </p>
      {detail && <p className="mt-4 rounded-lg bg-chalk p-3 text-sm text-danger">{detail}</p>}
    </div>
  );
}
