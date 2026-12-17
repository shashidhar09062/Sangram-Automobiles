"use client";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { siteConfig } from "@/lib/site";
import { PhoneIcon, WhatsAppIcon, ArrowUpRightIcon } from "./icons";

export function ContactCTA({ locale: _locale, dict }: { locale: Locale; dict: Dictionary }) {
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(dict.whatsapp.defaultMessage)}`;
  const phoneUrl = `tel:${siteConfig.phoneE164}`;

  return (
    <section className="relative overflow-hidden bg-forest-900 text-cream-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 h-[26rem] w-[26rem] rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 rounded-full border border-brass-400/20"
      />
      <div className="container-site relative grid gap-12 py-16 md:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-20">
        <div>
          <p className="kicker kicker-light">{dict.home.ctaKicker}</p>
          <h2 className="display-section mt-5 max-w-xl text-cream-50">{dict.home.ctaTitle}</h2>
          <p className="mt-5 max-w-lg text-[0.95rem] leading-relaxed text-forest-100/80">
            {dict.home.ctaBody}
          </p>
          <ul className="mt-8 space-y-3">
            {[
              dict.home.ctaPoints1,
              dict.home.ctaPoints2,
              dict.home.ctaPoints3,
            ].map((point) => (
              <li key={point} className="flex items-start gap-3 text-[0.85rem] text-forest-100/90">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-brass-400/50 text-brass-300">
                  <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-sm border border-white/12 bg-white p-6 text-ink-900 shadow-[0_36px_80px_-40px_rgba(0,0,0,0.6)] md:p-8">
          <p className="font-display text-2xl text-forest-950">{dict.quotePage.sidebarTitle}</p>
          <p className="mt-2 text-[0.82rem] leading-relaxed text-ink-500">
            {dict.quotePage.sidebarBody}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-sm bg-forest-900 px-6 py-3.5 text-[0.8125rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {dict.common.whatsapp}
            </a>
            <a
              href={phoneUrl}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-forest-900/20 px-6 py-3.5 text-[0.8125rem] font-semibold text-forest-900 transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-cream-50"
            >
              <PhoneIcon className="h-4 w-4" />
              {dict.common.callUs}
            </a>
          </div>
          <div className="mt-6 space-y-3 border-t border-cream-300 pt-5 text-[0.8rem] text-ink-700">
            <a href={phoneUrl} className="flex items-center gap-3 hover:text-forest-800">
              <PhoneIcon className="h-4 w-4 text-forest-600" />
              {siteConfig.phoneDisplay}
            </a>
            <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-3 break-all hover:text-forest-800">
              <svg className="h-4 w-4 shrink-0 text-forest-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              {siteConfig.email}
            </a>
            <p className="flex items-start gap-3">
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <span>
                {siteConfig.address.line1}, {siteConfig.address.line2}
              </span>
            </p>
          </div>
          <div className="mt-5 flex items-center gap-4 border-t border-cream-300 pt-4 text-[0.72rem]">
            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-forest-700 hover:text-forest-900"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.047 1.024.06 1.378.06 3.808s-.013 2.784-.06 3.808c-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.024.047-1.378.06-3.808.06s-2.784-.013-3.808-.06c-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.378-.06-3.808s.013-2.784.06-3.808c.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.192 2.06c.636-.246 1.363-.416 2.427-.465C6.192 1.987 6.546 2 7.57 2h4.745zm-2.167 10.193a5.378 5.378 0 01-1.442-.95 3.375 3.375 0 114.897 4.688 5.386 5.386 0 01-1.71 1.168 5.366 5.366 0 01-1.745-.212 5.386 5.386 0 01-1.71-1.168 3.375 3.375 0 114.897-4.688 5.378 5.378 0 01-1.442.95 5.366 5.366 0 01-1.745.212 5.386 5.386 0 01-1.71 1.168z" clipRule="evenodd" />
                <path fillRule="evenodd" d="M10 2a8 8 0 110 16 8 8 0 010-16zm0 2a6 6 0 100 12 6 6 0 000-12z" clipRule="evenodd" />
              </svg>
              Instagram
              <ArrowUpRightIcon className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}