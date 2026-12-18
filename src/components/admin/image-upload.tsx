"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { UploadIcon } from "@/components/icons";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/**
 * Uploads straight to Supabase Storage from the browser (no server size limits),
 * then puts the public URL in a hidden input so the form saves it.
 */
export function ImageUpload({
  name,
  folder,
  value,
  onChange,
  variant = "screenshot",
}: {
  name: string;
  folder: "projects" | "avatars";
  value: string;
  onChange: (url: string) => void;
  variant?: "screenshot" | "avatar";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function upload(file: File) {
    setError(null);
    if (!TYPES.includes(file.type)) return setError("Use a PNG, JPG, WebP or GIF image.");
    if (file.size > MAX_BYTES) return setError("That image is over 5 MB. Try a smaller screenshot.");
    setBusy(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const supabase = createClient();
    const { error: upErr } = await supabase.storage
      .from("portfolio")
      .upload(path, file, { cacheControl: "31536000", contentType: file.type });
    setBusy(false);
    if (upErr) return setError(`Upload failed: ${upErr.message}`);
    onChange(supabase.storage.from("portfolio").getPublicUrl(path).data.publicUrl);
  }

  const pick = () => input.current?.click();
  const fileInput = (
    <input
      ref={input}
      type="file"
      accept={TYPES.join(",")}
      className="sr-only"
      tabIndex={-1}
      onChange={(e) => {
        const f = e.target.files?.[0];
        if (f) upload(f);
        e.target.value = "";
      }}
    />
  );

  if (variant === "avatar") {
    return (
      <div className="flex items-center gap-4">
        <input type="hidden" name={name} value={value} />
        {fileInput}
        <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-ink bg-chalk">
          {value && <Image src={value} alt="" fill sizes="80px" className="object-cover" />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost !px-4 !py-2 text-sm" onClick={pick} disabled={busy}>
            {busy ? "Uploading…" : value ? "Change photo" : "Upload photo"}
          </button>
          {value && (
            <button type="button" className="btn !px-3 !py-2 text-sm text-slate hover:text-danger" onClick={() => onChange("")}>
              Remove
            </button>
          )}
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      {fileInput}
      <div
        role="button"
        tabIndex={0}
        onClick={pick}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick())}
        onDragOver={(e) => (e.preventDefault(), setDragging(true))}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) upload(f);
        }}
        onPaste={(e) => {
          const f = e.clipboardData.files?.[0];
          if (f) upload(f);
        }}
        className={`relative grid aspect-[16/10] cursor-pointer place-items-center overflow-hidden rounded-xl border-2 border-dashed transition ${
          dragging ? "border-cobalt bg-cobalt/5" : "border-line bg-white hover:border-ink/40"
        }`}
      >
        {value ? (
          <>
            <Image src={value} alt="Screenshot preview" fill sizes="600px" className="object-cover object-top" />
            <span className="absolute bottom-3 right-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-white">
              Click or drop to replace
            </span>
          </>
        ) : (
          <div className="px-6 text-center text-slate">
            <UploadIcon className="mx-auto size-8 text-ink/50" />
            <p className="mt-3 font-semibold text-ink">Drop a screenshot here, or click to choose</p>
            <p className="mt-1 text-[13px]">You can also paste an image. PNG, JPG or WebP, up to 5 MB.</p>
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-white/80 font-semibold text-ink">Uploading…</div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[13px] text-slate">Best at 1600 × 1000 (16:10). The top of the image is kept when cropping.</p>
        {value && (
          <button type="button" className="text-sm font-semibold text-slate hover:text-danger" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
