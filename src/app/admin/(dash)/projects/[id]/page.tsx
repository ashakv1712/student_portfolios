import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProjectForm } from "@/components/admin/project-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { BackIcon, OpenIcon } from "@/components/icons";
import { deleteProject } from "@/app/admin/actions";
import type { Project } from "@/lib/types";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("*, students(id, name, slug)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const { students: student, ...project } = data as Project & { students: { id: string; name: string; slug: string } };

  return (
    <>
      <Link href={`/admin/students/${student.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-slate hover:text-ink">
        <BackIcon /> {student.name}
      </Link>
      <div className="mt-4 mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">{project.title}</h1>
        <a href={`/${student.slug}/${project.slug}`} target="_blank" rel="noopener noreferrer" className="btn-ink">
          <OpenIcon /> Open project page
        </a>
      </div>
      <ProjectForm studentId={student.id} studentSlug={student.slug} project={project} />
      <section className="mt-14 border-t border-line pt-10">
        <h2 className="font-display text-xl font-bold">Delete this project</h2>
        <p className="mt-1 mb-4 text-sm text-slate">Removes it and its screenshot from {student.name}’s portfolio.</p>
        <DeleteButton action={deleteProject.bind(null, project.id)} label="Delete project" confirmText={`Delete “${project.title}”?`} />
      </section>
    </>
  );
}
