"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n";
import { siteConfig } from "@/lib/site";
import { Logo } from "./logo";
import { LanguageSwitcher } from "./language-switcher";
import { CloseIcon, InstagramIcon, MenuIcon, PhoneIcon } from "./icons";

type HeaderLabels = {
  home: string;
  products: string;
  about: string;
  manufacturing: string;
  gallery: string;
  contact: string;
  requestQuote: string;
  language: string;
  openMenu: string;
  closeMenu: string;
};

export function Header({ locale, labels }: { locale: Locale; labels: HeaderLabels }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const nav = [
    { label: labels.home, href: localePath(locale) },
    { label: labels.products, href: localePath(locale, "/products") },
    { label: labels.about, href: localePath(locale, "/about") },
    { label: labels.manufacturing, href: localePath(locale, "/manufacturing") },
    { label: labels.gallery, href: localePath(locale, "/gallery") },
    { label: labels.contact, href: localePath(locale, "/contact") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function isActive(href: string) {
    if (href === localePath(locale)) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <>
      <div className="hidden bg-forest-950 text-cream-100 md:block">
        <div className="container-site flex h-9 items-center justify-between text-[0.68rem] tracking-[0.04em]">
          <p className="text-forest-200/90">
            {siteConfig.address.line1} · {siteConfig.address.line2}
          </p>
          <div className="flex items-center gap-5">
            <a
              href={`tel:${siteConfig.phoneE164}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <PhoneIcon className="h-3 w-3" />
              {siteConfig.phoneDisplay}
            </a>
            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <InstagramIcon className="h-3 w-3" />
              Instagram
            </a>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b bg-cream-50/95 backdrop-blur-md transition-shadow ${
          scrolled ? "border-cream-300 shadow-[0_10px_30px_-24px_rgba(7,35,26,0.4)]" : "border-transparent"
        }`}
      >
        <div className="container-site flex h-[4.5rem] items-center justify-between gap-4 md:h-20">
          <Logo locale={locale} />

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`relative py-2 text-[0.8rem] font-medium tracking-[0.01em] transition-colors ${
                  isActive(item.href)
                    ? "text-forest-900"
                    : "text-ink-500 hover:text-forest-900"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0.5 left-0 h-px bg-brass-500 transition-all duration-300 ${
                    isActive(item.href) ? "w-full" : "w-0"
                  }`}
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <LanguageSwitcher locale={locale} label={labels.language} />
            </div>
            <Link
              href={localePath(locale, "/quote")}
              className="hidden rounded-sm bg-forest-900 px-5 py-2.5 text-[0.75rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800 sm:inline-flex"
            >
              {labels.requestQuote}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={labels.openMenu}
              aria-expanded={open}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-forest-900/15 text-forest-900 lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-forest-950 text-cream-50 lg:hidden">
          <div className="container-site flex h-[4.5rem] shrink-0 items-center justify-between">
            <Logo locale={locale} tone="light" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={labels.closeMenu}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 text-cream-50"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="container-site flex flex-1 flex-col justify-center gap-1 py-8">
            {nav.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="group flex items-baseline justify-between border-b border-white/10 py-4"
              >
                <span className="font-display text-3xl text-cream-50">{item.label}</span>
                <span className="text-[0.65rem] tracking-[0.2em] text-forest-300">
                  0{index + 1}
                </span>
              </Link>
            ))}
          </nav>
          <div className="container-site space-y-4 pb-10">
            <Link
              href={localePath(locale, "/quote")}
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center rounded-sm bg-cream-50 px-6 py-4 text-sm font-semibold text-forest-950"
            >
              {labels.requestQuote}
            </Link>
            <div className="flex items-center justify-between">
              <a href={`tel:${siteConfig.phoneE164}`} className="text-sm text-forest-100">
                {siteConfig.phoneDisplay}
              </a>
              <LanguageSwitcher locale={locale} label={labels.language} tone="light" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
