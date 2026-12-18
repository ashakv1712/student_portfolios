import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProjectForm } from "@/components/admin/project-form";
import { BackIcon } from "@/components/icons";

export default async function NewProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: student } = await supabase.from("students").select("id, name, slug").eq("id", id).maybeSingle();
  if (!student) notFound();
  return (
    <>
      <Link href={`/admin/students/${student.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-slate hover:text-ink">
        <BackIcon /> {student.name}
      </Link>
      <h1 className="mt-4 mb-10 font-display text-4xl font-extrabold tracking-tight">New project for {student.name}</h1>
      <ProjectForm studentId={student.id} studentSlug={student.slug} />
    </>
  );
}
