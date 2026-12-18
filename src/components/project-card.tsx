import Link from "next/link";
import { BrowserFrame } from "./browser-frame";
import { Screenshot } from "./screenshot";
import { GitHubIcon, OpenIcon } from "./icons";

export type CardProject = {
  title: string;
  summary: string | null;
  image_url: string | null;
  live_url: string | null;
  github_url: string | null;
  tags: string[];
};

export function ProjectCard({
  project,
  href,
  style,
}: {
  project: CardProject;
  href?: string;
  style?: React.CSSProperties;
}) {
  const inner = (
    <>
      <BrowserFrame
        url={project.live_url || project.github_url}
        className="transition-[transform,box-shadow] duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[7px_7px_0_var(--color-ink)]"
      >
        <Screenshot
          src={project.image_url}
          title={project.title}
          sizes="(min-width: 1024px) 560px, (min-width: 768px) 45vw, 92vw"
          zoomOnHover
        />
      </BrowserFrame>
      <div className="mt-5 px-0.5">
        <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.01em] text-ink">
          {project.title || "Untitled project"}
        </h3>
        {project.summary && (
          <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-slate">{project.summary}</p>
        )}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          {project.live_url && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <OpenIcon className="size-3.5" /> Live
            </span>
          )}
          {project.github_url && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <GitHubIcon className="size-3.5" /> Code
            </span>
          )}
          {project.tags.slice(0, 4).map((t) => (
            <span key={t} className="rounded-full bg-white px-2.5 py-0.5 text-[13px] text-ink-soft ring-1 ring-line">
              {t}
            </span>
          ))}
        </div>
      </div>
    </>
  );

  if (!href) return <div style={style}>{inner}</div>;
  return (
    <Link href={href} style={style} className="settle group block rounded-xl focus-visible:outline-offset-8">
      {inner}
    </Link>
  );
}
