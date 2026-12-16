import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n";

export function Logo({
  locale,
  tone = "dark",
  compact = false,
}: {
  locale: Locale;
  tone?: "dark" | "light";
  compact?: boolean;
}) {
  const primary = tone === "light" ? "text-white" : "text-forest-950";
  const secondary = tone === "light" ? "text-forest-200" : "text-forest-600";
  return (
    <Link
      href={localePath(locale)}
      className="group inline-flex items-center gap-3"
      aria-label="Sangram Automobiles — home"
    >
      <span
        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border ${
          tone === "light" ? "border-brass-400/50 bg-white/5" : "border-forest-900/15 bg-forest-900"
        }`}
      >
        <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
          <path
            d="M9 23c2.2 1.6 4.4 2.4 7 2.4 4 0 6.8-2 6.8-5.2 0-3-2.1-4.4-6.2-5.4-3.2-.8-4.3-1.4-4.3-2.7 0-1.2 1.2-2 3.1-2 2 0 3.9.7 5.6 2l2.2-3.2C21.2 7.1 18.8 6.2 16 6.2c-4 0-6.8 2.2-6.8 5.4 0 3.1 2.1 4.6 6.4 5.6 3.1.7 4.1 1.3 4.1 2.6 0 1.3-1.3 2.1-3.4 2.1-2.2 0-4.3-.9-6.1-2.4L9 23Z"
            fill={tone === "light" ? "#f6f7f2" : "#f6f7f2"}
          />
          <path d="M8 27.5h16" stroke="#a89668" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.35rem] tracking-tight ${primary}`}>Sangram</span>
        {!compact && (
          <span className={`mt-1 text-[0.55rem] font-semibold uppercase tracking-[0.24em] ${secondary}`}>
            Automobiles · Agro Engineering
          </span>
        )}
      </span>
    </Link>
  );
}
