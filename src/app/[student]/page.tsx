import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Avatar } from "@/components/avatar";
import { ProjectCard } from "@/components/project-card";
import { CopyLinkButton } from "@/components/copy-link-button";
import { SetupNotice } from "@/components/setup-notice";
import { getStudentBySlug } from "@/lib/data";
import { firstName, isConfigured, possessive } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ student: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isConfigured()) return {};
  const { student: slug } = await params;
  const student = await getStudentBySlug(slug).catch(() => null);
  if (!student) return { title: "Portfolio not found" };
  const cover = student.projects.find((p) => p.image_url)?.image_url;
  const description =
    student.bio?.slice(0, 160) ||
    `${student.projects.length} ${student.projects.length === 1 ? "project" : "projects"} by ${student.name}.`;
  return {
    title: `${possessive(student.name)} portfolio`,
    description,
    openGraph: { title: `${possessive(student.name)} portfolio`, description, images: cover ? [cover] : undefined },
    twitter: { card: cover ? "summary_large_image" : "summary" },
  };
}

export default async function StudentPage({ params }: Props) {
  if (!isConfigured()) return <SetupNotice />;
  const { student: slug } = await params;
  const student = await getStudentBySlug(slug);
  if (!student) notFound();

  const count = student.projects.length;

  return (
    <>
      <SiteHeader>
        <CopyLinkButton path={`/${student.slug}`} className="btn-ghost !px-4 !py-2 text-sm" />
      </SiteHeader>
      <main className="flex-1">
        <section className="mat border-b border-line">
          <div className="mx-auto max-w-6xl px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
            <Avatar name={student.name} src={student.avatar_url} size={88} className="shadow-[3px_3px_0_var(--color-ink)]" />
            <h1 className="mt-7 text-balance font-display text-[clamp(3rem,9vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.035em] text-ink">
              {student.name}
            </h1>
            {student.headline && (
              <p className="mt-5 text-xl font-semibold text-ink-soft sm:text-2xl">{student.headline}</p>
            )}
            {student.bio && (
              <p className="mt-4 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-slate">{student.bio}</p>
            )}
            <p className="mt-8 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-[15px] font-semibold">
              <span className="font-display text-lg leading-none">{count}</span>
              {count === 1 ? "project" : "projects"}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          {count === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-line p-12 text-center">
              <p className="font-display text-2xl font-bold">Projects are on the way</p>
              <p className="mt-2 text-slate">{firstName(student.name)} is still building. Check back soon.</p>
            </div>
          ) : (
            <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
              {student.projects.map((p, i) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  href={`/${student.slug}/${p.slug}`}
                  style={{ animationDelay: `${Math.min(i, 6) * 90}ms` }}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
