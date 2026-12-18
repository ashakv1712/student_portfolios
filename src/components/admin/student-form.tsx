"use client";

import { useActionState, useState } from "react";
import { saveStudent, type FormState } from "@/app/admin/actions";
import type { Student } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { ImageUpload } from "./image-upload";
import { FormStatus } from "./form-status";

export function StudentForm({ student }: { student?: Student }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveStudent, undefined);
  const [name, setName] = useState(student?.name ?? "");
  const [slug, setSlug] = useState(student?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(student));
  const [avatar, setAvatar] = useState(student?.avatar_url ?? "");
  const shownSlug = slugTouched ? slug : slugify(name);

  return (
    <form action={action} className="space-y-6">
      {student && <input type="hidden" name="id" value={student.id} />}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" required className="field" placeholder="Asha Menon" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="slug">Portfolio link</label>
          <div className="flex items-stretch overflow-hidden rounded-lg border border-line bg-white focus-within:border-cobalt focus-within:ring-4 focus-within:ring-cobalt/15">
            <span className="grid place-items-center bg-chalk px-3 text-sm text-slate">yoursite.com/</span>
            <input
              id="slug"
              name="slug"
              className="min-w-0 flex-1 px-3 py-2.5 text-[15px] outline-none"
              placeholder="asha-menon"
              value={shownSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
              }}
            />
          </div>
          <p className="hint">Lowercase letters, numbers and dashes. Changing it breaks links you’ve already shared.</p>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="headline">Headline</label>
        <input id="headline" name="headline" className="field" defaultValue={student?.headline ?? ""} placeholder="Grade 7, building games in Python" maxLength={90} />
        <p className="hint">One short line under their name.</p>
      </div>

      <div>
        <label className="label" htmlFor="bio">About</label>
        <textarea id="bio" name="bio" rows={4} className="field resize-y" defaultValue={student?.bio ?? ""} placeholder="What they love building, what they’re learning next." />
      </div>

      <div>
        <span className="label">Photo or avatar</span>
        <ImageUpload name="avatar_url" folder="avatars" value={avatar} onChange={setAvatar} variant="avatar" />
        <p className="hint">Optional. Without one, their initials are shown.</p>
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-line bg-white p-4">
        <input type="checkbox" name="listed" defaultChecked={student?.listed ?? true} className="mt-1 size-4 accent-cobalt" />
        <span>
          <span className="block font-semibold">Show on the home page</span>
          <span className="block text-sm text-slate">Turn off to keep the portfolio reachable only by its link.</span>
        </span>
      </label>

      <FormStatus state={state} />

      <button className="btn-primary" disabled={pending}>
        {pending ? "Saving…" : student ? "Save changes" : "Add student"}
      </button>
    </form>
  );
}
