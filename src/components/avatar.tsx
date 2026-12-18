import Image from "next/image";
import { initials } from "@/lib/utils";

const tints = ["#2f54eb", "#22a57a", "#e0662f", "#8a4fff", "#d13f7a", "#1c8fb5"];

function tintFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return tints[h % tints.length];
}

export function Avatar({
  name,
  src,
  size = 48,
  className = "",
}: {
  name: string;
  src: string | null;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={size * 2}
        height={size * 2}
        style={style}
        className={`shrink-0 rounded-full border-2 border-ink object-cover ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ ...style, background: tintFor(name || "?"), fontSize: size * 0.38 }}
      className={`grid shrink-0 place-items-center rounded-full border-2 border-ink font-display font-bold text-white ${className}`}
    >
      {initials(name || "?")}
    </span>
  );
}
