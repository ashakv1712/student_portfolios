import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Avatar } from "@/components/avatar";
import { BrowserFrame } from "@/components/browser-frame";
import { Screenshot } from "@/components/screenshot";
import { ProjectCard } from "@/components/project-card";
import { CopyLinkButton } from "@/components/copy-link-button";
import { BackIcon, GitHubIcon, OpenIcon } from "@/components/icons";
import { SetupNotice } from "@/components/setup-notice";
import { getProject } from "@/lib/data";
import { firstName, isConfigured, possessive } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ student: string; project: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isConfigured()) return {};
  const { student, project } = await params;
  const found = await getProject(student, project).catch(() => null);
  if (!found) return { title: "Project not found" };
  const { project: p, student: s } = found;
  const description = p.summary || `A project by ${s.name}.`;
  return {
    title: `${p.title} by ${s.name}`,
    description,
    openGraph: { title: `${p.title} by ${s.name}`, description, images: p.image_url ? [p.image_url] : undefined },
    twitter: { card: p.image_url ? "summary_large_image" : "summary" },
  };
}

export default async function ProjectPage({ params }: Props) {
  if (!isConfigured()) return <SetupNotice />;
  const { student: studentSlug, project: projectSlug } = await params;
  const found = await getProject(studentSlug, projectSlug);
  if (!found) notFound();
  const { student, project, others } = found;

  return (
    <>
      <SiteHeader>
        <CopyLinkButton path={`/${student.slug}/${project.slug}`} className="btn-ghost !px-4 !py-2 text-sm" />
      </SiteHeader>
      <main className="flex-1">
        <section className="mat border-b border-line">
          <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20">
            <Link
              href={`/${student.slug}`}
              className="inline-flex items-center gap-2 rounded-full py-1 pr-3 text-[15px] font-semibold text-ink-soft hover:text-ink"
            >
              <BackIcon />
              <Avatar name={student.name} src={student.avatar_url} size={28} className="!border-[1.5px]" />
              {possessive(firstName(student.name))} projects
            </Link>

            <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <h1 className="text-balance font-display text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
                  {project.title}
                </h1>
                {project.summary && (
                  <p className="mt-5 max-w-2xl text-xl leading-relaxed text-slate">{project.summary}</p>
                )}
              </div>
              {(project.live_url || project.github_url) && (
                <div className="flex flex-wrap gap-3">
                  {project.live_url && (
                    <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary !px-6 !py-3">
                      <OpenIcon /> Open the project
                    </a>
                  )}
                  {project.github_url && (
                    <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="btn-ink !px-6 !py-3">
                      <GitHubIcon /> View the code
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="settle mt-12">
              {project.live_url ? (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="group block rounded-xl" aria-label={`Open ${project.title}`}>
                  <BrowserFrame url={project.live_url} size="lg">
                    <Screenshot src={project.image_url} title={project.title} sizes="(min-width: 1152px) 1100px, 95vw" priority zoomOnHover />
                  </BrowserFrame>
                </a>
              ) : (
                <BrowserFrame url={project.github_url} size="lg">
                  <Screenshot src={project.image_url} title={project.title} sizes="(min-width: 1152px) 1100px, 95vw" priority />
                </BrowserFrame>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_300px] lg:gap-16">
          <div>
            <h2 className="font-display text-2xl font-bold">About this project</h2>
            <div className="mt-4 max-w-[65ch] whitespace-pre-line text-[17px] leading-[1.75] text-ink-soft">
              {project.description || project.summary || `${student.name} hasn't written about this one yet.`}
            </div>
          </div>
          <aside className="space-y-8">
            {project.tags.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate">Built with</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((t) => (
                    <li key={t} className="rounded-full border-[1.5px] border-ink bg-white px-3 py-1 text-sm font-semibold">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h2 className="text-sm font-semibold text-slate">Made by</h2>
              <Link href={`/${student.slug}`} className="group mt-3 flex items-center gap-3 rounded-xl border border-line bg-white p-3.5 hover:border-ink">
                <Avatar name={student.name} src={student.avatar_url} size={44} />
                <span className="min-w-0">
                  <span className="block truncate font-display text-lg font-bold leading-tight group-hover:text-cobalt">{student.name}</span>
                  {student.headline && <span className="block truncate text-sm text-slate">{student.headline}</span>}
                </span>
              </Link>
            </div>
          </aside>
        </section>

        {others.length > 0 && (
          <section className="border-t border-line">
            <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
              <h2 className="font-display text-3xl font-bold tracking-tight">More from {firstName(student.name)}</h2>
              <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">
                {others.slice(0, 4).map((p) => (
                  <ProjectCard key={p.id} project={p} href={`/${student.slug}/${p.slug}`} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
