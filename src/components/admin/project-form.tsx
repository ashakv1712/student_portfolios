"use client";

import { useActionState, useState } from "react";
import { saveProject, type FormState } from "@/app/admin/actions";
import type { Project } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { ProjectCard } from "@/components/project-card";
import { ImageUpload } from "./image-upload";
import { FormStatus } from "./form-status";

export function ProjectForm({ studentId, studentSlug, project }: { studentId: string; studentSlug: string; project?: Project }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProject, undefined);
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [image, setImage] = useState(project?.image_url ?? "");
  const [live, setLive] = useState(project?.live_url ?? "");
  const [github, setGithub] = useState(project?.github_url ?? "");
  const [tags, setTags] = useState(project?.tags.join(", ") ?? "");
  const shownSlug = slugTouched ? slug : slugify(title);

  const withScheme = (u: string) => (u && !/^https?:\/\//i.test(u) ? `https://${u}` : u) || null;

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_420px]">
      <form action={action} className="space-y-6">
        {project && <input type="hidden" name="id" value={project.id} />}
        <input type="hidden" name="student_id" value={studentId} />

        <div>
          <span className="label">Screenshot</span>
          <ImageUpload name="image_url" folder="projects" value={image} onChange={setImage} />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="title">Project title</label>
            <input id="title" name="title" required className="field" placeholder="Maze Runner" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="slug">Page link</label>
            <div className="flex items-stretch overflow-hidden rounded-lg border border-line bg-white focus-within:border-cobalt focus-within:ring-4 focus-within:ring-cobalt/15">
              <span className="grid max-w-[45%] place-items-center truncate bg-chalk px-3 text-sm text-slate">/{studentSlug}/</span>
              <input
                id="slug"
                name="slug"
                className="min-w-0 flex-1 px-3 py-2.5 text-[15px] outline-none"
                placeholder="maze-runner"
                value={shownSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                }}
              />
            </div>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="summary">One-line summary</label>
          <input id="summary" name="summary" className="field" maxLength={140} placeholder="A maze game where every level is generated fresh." value={summary} onChange={(e) => setSummary(e.target.value)} />
          <p className="hint">Shown on the card. {140 - summary.length} characters left.</p>
        </div>

        <div>
          <label className="label" htmlFor="description">Full write-up</label>
          <textarea
            id="description"
            name="description"
            rows={7}
            className="field resize-y leading-relaxed"
            defaultValue={project?.description ?? ""}
            placeholder={"What it does, how they built it, what was hardest, and what they’d add next.\n\nLine breaks are kept."}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="live_url">Live link</label>
            <input id="live_url" name="live_url" className="field" inputMode="url" placeholder="scratch.mit.edu/projects/…" value={live} onChange={(e) => setLive(e.target.value)} />
            <p className="hint">Where people can try it: Scratch, Replit, Vercel, itch.io…</p>
          </div>
          <div>
            <label className="label" htmlFor="github_url">GitHub link</label>
            <input id="github_url" name="github_url" className="field" inputMode="url" placeholder="github.com/asha/maze-runner" value={github} onChange={(e) => setGithub(e.target.value)} />
            <p className="hint">Optional. Adds a “View the code” button.</p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-[1fr_140px]">
          <div>
            <label className="label" htmlFor="tags">Built with</label>
            <input id="tags" name="tags" className="field" placeholder="Python, Pygame" value={tags} onChange={(e) => setTags(e.target.value)} />
            <p className="hint">Separate with commas.</p>
          </div>
          <div>
            <label className="label" htmlFor="position">Order</label>
            <input id="position" name="position" type="number" className="field" defaultValue={project?.position ?? 0} />
            <p className="hint">Lower shows first.</p>
          </div>
        </div>

        <FormStatus state={state} />

        <button className="btn-primary" disabled={pending}>
          {pending ? "Saving…" : project ? "Save changes" : "Add project"}
        </button>
      </form>

      <aside className="lg:sticky lg:top-8 lg:self-start">
        <p className="mb-4 text-sm font-semibold text-slate">Card preview</p>
        <div className="rounded-2xl bg-chalk p-6 pb-7 ring-1 ring-line">
          <ProjectCard
            project={{
              title,
              summary: summary || null,
              image_url: image || null,
              live_url: withScheme(live),
              github_url: withScheme(github),
              tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
            }}
          />
        </div>
        <p className="mt-3 text-[13px] text-slate">This is how the card looks on the student’s portfolio.</p>
      </aside>
    </div>
  );
}
