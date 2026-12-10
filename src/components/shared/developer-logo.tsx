"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const TONES = [
  ["#1f4a30", "#0f2618"],
  ["#22433f", "#0e2220"],
  ["#4a3b27", "#231a10"],
  ["#2d3d34", "#141d18"],
  ["#3b2f3a", "#1a141a"],
] as const;

const GLYPHS = [
  "M9 41V23h7v18M20 41V11h8v30M32 41V18h7v23M6 41h36",
  "M10 41V25a14 14 0 0 1 28 0v16M17 41V26a7 7 0 0 1 14 0v15M6 41h36",
  "M7 24L24 9l17 15M12 20v21h24V20M21 41v-9h6v9",
  "M24 7l15 8.5v17L24 41 9 32.5v-17zM24 7v34M9 15.5l15 8.5 15-8.5",
];

const SIZES = {
  xs: { box: "h-5 w-5 rounded-md", text: "text-[8px]" },
  sm: { box: "h-8 w-8 rounded-lg", text: "text-[11px]" },
  md: { box: "h-12 w-12 rounded-xl", text: "text-base" },
  lg: { box: "h-14 w-14 rounded-2xl", text: "text-lg" },
} as const;

function hash(input: string) {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

export function developerMonogram(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const word = words[0] ?? "";
  return (word.length <= 3 ? word : word.slice(0, 2)).toUpperCase();
}

interface DeveloperLogoProps {
  name: string;
  logoUrl?: string | null;
  /** Ảnh đại diện (vd. ảnh dự án) — hiển thị dạng cover khi chưa có logo */
  imageUrl?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}

export function DeveloperLogo({ name, logoUrl, imageUrl, size = "md", className }: DeveloperLogoProps) {
  const s = SIZES[size];
  const [failed, setFailed] = useState<string | null>(null);
  const src = logoUrl || imageUrl;

  if (src && failed !== src) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden",
          logoUrl ? "bg-white ring-1 ring-black/5" : "bg-[#0f2618] ring-1 ring-[#ead8b7]/40 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.6)]",
          s.box,
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setFailed(src)}
          className={cn("h-full w-full", logoUrl ? "object-contain p-1" : "object-cover")}
        />
        {!logoUrl && <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />}
      </span>
    );
  }

  const h = hash(name.toLowerCase());
  const [from, to] = TONES[h % TONES.length];
  const glyph = GLYPHS[(h >>> 3) % GLYPHS.length];

  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden shadow-[inset_0_0_0_1px_rgba(234,216,183,0.28),0_6px_16px_-8px_rgba(0,0,0,0.6)]",
        s.box,
        className,
      )}
      style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
    >
      {(size === "md" || size === "lg") && (
        <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d={glyph} fill="none" stroke="#ead8b7" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent" />
      <span className={cn("relative font-serif font-medium leading-none tracking-tight text-[#ead8b7]", s.text)}>
        {developerMonogram(name)}
      </span>
    </span>
  );
}
