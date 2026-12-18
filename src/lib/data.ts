import { createPublicClient } from "@/lib/supabase/public";
import type { Project, Student, StudentWithProjects } from "@/lib/types";

const byPosition = (a: Project, b: Project) =>
  a.position - b.position || b.created_at.localeCompare(a.created_at);

export async function getListedStudents(): Promise<StudentWithProjects[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("students")
    .select("*, projects(*)")
    .eq("listed", true)
    .order("name");
  if (error) throw error;
  return (data ?? []).map((s) => ({ ...s, projects: [...s.projects].sort(byPosition) }));
}

export async function getStudentBySlug(slug: string): Promise<StudentWithProjects | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("students")
    .select("*, projects(*)")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { ...data, projects: [...data.projects].sort(byPosition) };
}

export async function getProject(
  studentSlug: string,
  projectSlug: string,
): Promise<{ student: Student; project: Project; others: Project[] } | null> {
  const student = await getStudentBySlug(studentSlug);
  if (!student) return null;
  const project = student.projects.find((p) => p.slug === projectSlug);
  if (!project) return null;
  const { projects, ...rest } = student;
  return { student: rest, project, others: projects.filter((p) => p.id !== project.id) };
}
