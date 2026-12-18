import Image from "next/image";

/** 16:10 screenshot area. Falls back to a title card when no image is uploaded. */
export function Screenshot({
  src,
  title,
  sizes,
  priority,
  zoomOnHover,
}: {
  src: string | null;
  title: string;
  sizes: string;
  priority?: boolean;
  zoomOnHover?: boolean;
}) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-chalk">
      {src ? (
        <Image
          src={src}
          alt={`Screenshot of ${title}`}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover object-top ${
            zoomOnHover ? "transition-transform duration-500 group-hover:scale-[1.03]" : ""
          }`}
        />
      ) : (
        <div className="mat absolute inset-0 grid place-items-center p-6">
          <span className="text-balance text-center font-display text-2xl font-bold leading-tight text-ink/25 sm:text-3xl">
            {title || "Your project"}
          </span>
        </div>
      )}
    </div>
  );
}
