"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { locales, localeNames, localeShort, type Locale } from "@/i18n/config";
import { ChevronDownIcon, GlobeIcon } from "./icons";

export function LanguageSwitcher({
  locale,
  label,
  tone = "dark",
}: {
  locale: Locale;
  label: string;
  tone?: "dark" | "light";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function switchTo(next: Locale) {
    const segments = (pathname || `/${locale}`).split("/");
    segments[1] = next;
    const search = typeof window !== "undefined" ? window.location.search : "";
    router.push(`${segments.join("/")}${search}`);
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-2 text-[0.7rem] font-semibold transition-colors ${
          tone === "light"
            ? "border-white/20 text-cream-100 hover:border-white/40"
            : "border-forest-900/15 text-forest-800 hover:border-forest-900/35"
        }`}
      >
        <GlobeIcon className="h-3.5 w-3.5" />
        <span>{localeShort[locale]}</span>
        <ChevronDownIcon className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-sm border border-cream-300 bg-white py-1 shadow-[0_18px_50px_-24px_rgba(7,35,26,0.35)]"
        >
          {locales.map((item) => (
            <li key={item} role="option" aria-selected={item === locale}>
              <button
                type="button"
                onClick={() => switchTo(item)}
                className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-[0.8rem] transition-colors hover:bg-cream-100 ${
                  item === locale ? "font-semibold text-forest-900" : "text-ink-700"
                }`}
              >
                <span>{localeNames[item]}</span>
                <span className="text-[0.65rem] uppercase tracking-wider text-ink-400">
                  {item}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
