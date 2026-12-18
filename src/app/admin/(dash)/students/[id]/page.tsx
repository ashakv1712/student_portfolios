import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StudentForm } from "@/components/admin/student-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { CopyLinkButton } from "@/components/copy-link-button";
import { BackIcon, OpenIcon } from "@/components/icons";
import { deleteStudent } from "@/app/admin/actions";
import type { Project, StudentWithProjects } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; added?: string }>;
};

export default async function EditStudentPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { created, added } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("students").select("*, projects(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const student = data as StudentWithProjects;
  const projects = [...student.projects].sort(
    (a: Project, b: Project) => a.position - b.position || b.created_at.localeCompare(a.created_at),
  );

  return (
    <>
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-semibold text-slate hover:text-ink">
        <BackIcon /> Students
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">{student.name}</h1>
        <div className="flex flex-wrap gap-2">
          <CopyLinkButton path={`/${student.slug}`} />
          <a href={`/${student.slug}`} target="_blank" rel="noopener noreferrer" className="btn-ink">
            <OpenIcon /> Open portfolio
          </a>
        </div>
      </div>

      {(created || added) && (
        <p role="status" className="mt-6 rounded-lg border border-mint/30 bg-mint/10 px-4 py-3 text-sm font-medium">
          {created ? `${student.name} is added. Their portfolio is live at /${student.slug}. Add a project below.` : "Project added. It’s on the portfolio now."}
        </p>
      )}

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">Projects</h2>
          <Link href={`/admin/students/${student.id}/projects/new`} className="btn-primary">Add project</Link>
        </div>
        {projects.length === 0 ? (
          <div className="mt-5 rounded-2xl border-2 border-dashed border-line bg-white p-10 text-center text-slate">
            No projects yet. Add one with a screenshot and links, and it appears on the portfolio straight away.
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/projects/${p.id}`} className="group block overflow-hidden rounded-xl border border-line bg-white hover:border-ink">
                  <div className="relative aspect-[16/10] bg-chalk">
                    {p.image_url ? (
                      <Image src={p.image_url} alt="" fill sizes="360px" className="object-cover object-top" />
                    ) : (
                      <span className="mat absolute inset-0 grid place-items-center text-sm font-semibold text-danger">No screenshot yet</span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="truncate font-display text-lg font-bold group-hover:text-cobalt">{p.title}</p>
                    <p className="truncate text-sm text-slate">
                      {[p.live_url && "Live link", p.github_url && "GitHub"].filter(Boolean).join(" and ") || "No links yet"}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14 grid gap-10 border-t border-line pt-10 lg:grid-cols-[240px_1fr]">
        <div>
          <h2 className="font-display text-2xl font-bold">Profile</h2>
          <p className="mt-1 text-sm text-slate">Shown at the top of their portfolio.</p>
        </div>
        <div className="max-w-3xl">
          <StudentForm student={student} />
        </div>
      </section>

      <section className="mt-14 border-t border-line pt-10">
        <h2 className="font-display text-xl font-bold">Delete this student</h2>
        <p className="mt-1 mb-4 text-sm text-slate">Removes their portfolio, every project and every screenshot. This can’t be undone.</p>
        <DeleteButton
          action={deleteStudent.bind(null, student.id)}
          label="Delete student"
          confirmText={`Delete ${student.name} and ${projects.length} ${projects.length === 1 ? "project" : "projects"}?`}
        />
      </section>
    </>
  );
}
