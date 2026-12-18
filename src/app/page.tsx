import Link from "next/link";
import Image from "next/image";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Avatar } from "@/components/avatar";
import { SetupNotice } from "@/components/setup-notice";
import { getListedStudents } from "@/lib/data";
import { isConfigured } from "@/lib/utils";
import type { StudentWithProjects } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  let students: StudentWithProjects[] = [];
  let problem: string | null = null;
  if (!isConfigured()) problem = "";
  else {
    try {
      students = await getListedStudents();
    } catch (e) {
      problem = e instanceof Error ? e.message : "Could not load students.";
    }
  }

  const projectCount = students.reduce((n, s) => n + s.projects.length, 0);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mat border-b border-line">
          <div className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 sm:pb-20 sm:pt-24">
            <h1 className="max-w-3xl text-balance font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] text-ink sm:text-7xl">
              Real things, built by students.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate">
              Pick a student to see their portfolio. Every project opens to a screenshot, a write-up, and a link to try
              it or read the code.
            </p>
            {students.length > 0 && (
              <p className="mt-8 text-[15px] font-semibold text-ink">
                {students.length} {students.length === 1 ? "student" : "students"}, {projectCount}{" "}
                {projectCount === 1 ? "project" : "projects"}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          {problem !== null ? (
            <SetupNotice detail={problem || undefined} />
          ) : students.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-line p-12 text-center">
              <p className="font-display text-2xl font-bold">No portfolios yet</p>
              <p className="mt-2 text-slate">
                Sign in to the{" "}
                <Link href="/admin" className="font-semibold text-cobalt underline underline-offset-4">
                  admin area
                </Link>{" "}
                and add your first student.
              </p>
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((s, i) => (
                <li key={s.id} className="settle" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  <StudentTile student={s} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function StudentTile({ student }: { student: StudentWithProjects }) {
  const shots = student.projects.filter((p) => p.image_url).slice(0, 3);
  return (
    <Link
      href={`/${student.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition hover:border-ink"
    >
      <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-lg border border-line bg-chalk">
        {shots.length === 0 ? (
          <div className="mat absolute inset-0" />
        ) : (
          shots.map((p, i) => (
            <div
              key={p.id}
              className="absolute overflow-hidden rounded-md border-2 border-ink bg-white shadow-[3px_3px_0_var(--color-ink)] transition-transform duration-300"
              style={{
                width: "62%",
                aspectRatio: "16 / 10",
                left: `${8 + i * 13}%`,
                top: `${12 + i * 12}%`,
                zIndex: 3 - i,
                transform: `rotate(${[-3, 2, -1][i]}deg)`,
              }}
            >
              <Image src={p.image_url!} alt="" fill sizes="240px" className="object-cover object-top" />
            </div>
          ))
        )}
      </div>
      <div className="flex items-center gap-3.5">
        <Avatar name={student.name} src={student.avatar_url} size={44} />
        <div className="min-w-0">
          <p className="truncate font-display text-xl font-bold leading-tight text-ink group-hover:text-cobalt">
            {student.name}
          </p>
          <p className="truncate text-sm text-slate">
            {student.headline || `${student.projects.length} ${student.projects.length === 1 ? "project" : "projects"}`}
          </p>
        </div>
      </div>
    </Link>
  );
}
