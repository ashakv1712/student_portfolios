"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RESERVED_SLUGS, normaliseUrl, slugify } from "@/lib/utils";

export type FormState = { error?: string; saved?: boolean } | undefined;

const BUCKET = "portfolio";
const PUBLIC_MARKER = `/storage/v1/object/public/${BUCKET}/`;

function storagePath(url: string | null | undefined) {
  if (!url) return null;
  const i = url.indexOf(PUBLIC_MARKER);
  return i === -1 ? null : decodeURIComponent(url.slice(i + PUBLIC_MARKER.length));
}

async function removeImages(supabase: Awaited<ReturnType<typeof createClient>>, urls: (string | null)[]) {
  const paths = urls.map(storagePath).filter((p): p is string => Boolean(p));
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) throw new Error("Your account isn’t on the admin list yet.");
  return supabase;
}

const text = (fd: FormData, key: string) => {
  const v = String(fd.get(key) ?? "").trim();
  return v.length ? v : null;
};

function friendly(error: { code?: string; message: string }, what: string) {
  if (error.code === "23505") return `That ${what} link is already taken. Try a different one.`;
  if (error.code === "23514") return `The ${what} link can only use lowercase letters, numbers and dashes.`;
  if (error.code === "42501") return "Your account doesn’t have permission to do that.";
  return error.message;
}

// ---------- Auth -------------------------------------------------------

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (error) return { error: "That email and password don’t match an admin account." };
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- Students ---------------------------------------------------

export async function saveStudent(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await requireAdmin();
  const id = text(formData, "id");
  const name = text(formData, "name");
  if (!name) return { error: "Add the student’s name." };

  const slug = slugify(text(formData, "slug") || name);
  if (!slug) return { error: "Add a link name using letters or numbers." };
  if (RESERVED_SLUGS.has(slug)) return { error: `“${slug}” is reserved. Pick another link name.` };

  const row = {
    name,
    slug,
    headline: text(formData, "headline"),
    bio: text(formData, "bio"),
    avatar_url: text(formData, "avatar_url"),
    listed: formData.get("listed") === "on",
  };

  let studentId = id;
  if (id) {
    const { data: before } = await supabase.from("students").select("slug, avatar_url").eq("id", id).single();
    const { error } = await supabase.from("students").update(row).eq("id", id);
    if (error) return { error: friendly(error, "student") };
    if (before && before.avatar_url !== row.avatar_url) await removeImages(supabase, [before.avatar_url]);
    if (before) revalidatePath(`/${before.slug}`, "layout");
  } else {
    const { data, error } = await supabase.from("students").insert(row).select("id").single();
    if (error) return { error: friendly(error, "student") };
    studentId = data.id;
  }

  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/students/${studentId}?created=1`);
  return { saved: true };
}

export async function deleteStudent(id: string) {
  const supabase = await requireAdmin();
  const { data: student } = await supabase
    .from("students")
    .select("avatar_url, projects(image_url)")
    .eq("id", id)
    .single();
  const { error } = await supabase.from("students").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (student) {
    await removeImages(supabase, [student.avatar_url, ...student.projects.map((p: { image_url: string | null }) => p.image_url)]);
  }
  revalidatePath("/", "layout");
  redirect("/admin");
}

// ---------- Projects ---------------------------------------------------

export async function saveProject(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await requireAdmin();
  const id = text(formData, "id");
  const studentId = text(formData, "student_id");
  const title = text(formData, "title");
  if (!studentId) return { error: "Missing student." };
  if (!title) return { error: "Give the project a title." };

  const liveUrl = normaliseUrl(formData.get("live_url"));
  const githubUrl = normaliseUrl(formData.get("github_url"));
  for (const u of [liveUrl, githubUrl]) {
    if (u) {
      try {
        new URL(u);
      } catch {
        return { error: `“${u}” doesn’t look like a web address.` };
      }
    }
  }

  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 12);

  const row = {
    student_id: studentId,
    title,
    slug: slugify(text(formData, "slug") || title) || "project",
    summary: text(formData, "summary"),
    description: text(formData, "description"),
    image_url: text(formData, "image_url"),
    live_url: liveUrl,
    github_url: githubUrl,
    tags,
    position: Number(formData.get("position") ?? 0) || 0,
  };

  if (id) {
    const { data: before } = await supabase.from("projects").select("image_url").eq("id", id).single();
    const { error } = await supabase.from("projects").update(row).eq("id", id);
    if (error) return { error: friendly(error, "project") };
    if (before && before.image_url !== row.image_url) await removeImages(supabase, [before.image_url]);
  } else {
    const { error } = await supabase.from("projects").insert(row);
    if (error) return { error: friendly(error, "project") };
  }

  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/students/${studentId}?added=1`);
  return { saved: true };
}

export async function deleteProject(id: string) {
  const supabase = await requireAdmin();
  const { data: project } = await supabase.from("projects").select("student_id, image_url").eq("id", id).single();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (project) await removeImages(supabase, [project.image_url]);
  revalidatePath("/", "layout");
  redirect(project ? `/admin/students/${project.student_id}` : "/admin");
}
