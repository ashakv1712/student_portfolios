import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/avatar";
import { CopyLinkButton } from "@/components/copy-link-button";
import type { Project, Student } from "@/lib/types";

type Row = Student & { projects: Pick<Project, "id" | "image_url">[] };

export default async function AdminHome() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("students")
    .select("*, projects(id, image_url)")
    .order("created_at", { ascending: false });
  const students = (data ?? []) as Row[];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Students</h1>
          <p className="mt-1 text-slate">
            {students.length} {students.length === 1 ? "portfolio" : "portfolios"}. Each one is public to anyone with its link.
          </p>
        </div>
        <Link href="/admin/students/new" className="btn-primary">Add student</Link>
      </div>

      {error && <p className="mt-6 text-danger">{error.message}</p>}

      {students.length === 0 ? (
        <div className="mt-10 rounded-2xl border-2 border-dashed border-line bg-white p-12 text-center">
          <p className="font-display text-2xl font-bold">Add your first student</p>
          <p className="mx-auto mt-2 max-w-md text-slate">
            You’ll get a shareable portfolio link for them right away, then you can add their projects and screenshots.
          </p>
          <Link href="/admin/students/new" className="btn-primary mt-6">Add student</Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {students.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:px-6">
              <Link href={`/admin/students/${s.id}`} className="group flex min-w-0 flex-1 items-center gap-4">
                <Avatar name={s.name} src={s.avatar_url} size={48} />
                <span className="min-w-0">
                  <span className="block truncate font-display text-lg font-bold leading-tight group-hover:text-cobalt">{s.name}</span>
                  <span className="block truncate text-sm text-slate">
                    /{s.slug} · {s.projects.length} {s.projects.length === 1 ? "project" : "projects"}
                    {!s.listed && " · link only"}
                  </span>
                </span>
              </Link>
              <div className="hidden items-center -space-x-3 md:flex" aria-hidden>
                {s.projects.filter((p) => p.image_url).slice(0, 3).map((p) => (
                  <div key={p.id} className="relative h-10 w-16 overflow-hidden rounded-md border-2 border-white bg-chalk ring-1 ring-line">
                    <Image src={p.image_url!} alt="" fill sizes="64px" className="object-cover object-top" />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <CopyLinkButton path={`/${s.slug}`} className="btn-ghost !px-3.5 !py-2 text-sm" />
                <Link href={`/admin/students/${s.id}`} className="btn-ink !px-4 !py-2 text-sm">Manage</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
