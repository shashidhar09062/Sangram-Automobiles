import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n";
import type { Dictionary } from "@/i18n";
import { siteConfig } from "@/lib/site";
import { Reveal } from "@/components/reveal";
import { ButtonLink } from "@/components/ui";
import { MapPinIcon, WhatsAppIcon } from "@/components/icons";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section className="relative border-b border-cream-300 bg-cream-100">
      <div className="container-site grid items-stretch gap-0 lg:grid-cols-[1fr_1.08fr]">
        <div className="flex flex-col justify-center py-14 md:py-20 lg:py-24 lg:pr-12">
          <Reveal>
            <p className="inline-flex items-center gap-2.5 rounded-sm border border-forest-900/12 bg-white px-3.5 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-forest-700">
              <span className="h-1.5 w-1.5 rounded-full bg-brass-500" aria-hidden="true" />
              {dict.hero.badge}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="display-hero mt-7 text-forest-950">
              <span className="block">{dict.hero.title1}</span>
              <span className="mt-1 block text-forest-600">{dict.hero.title2}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-7 max-w-lg text-[1rem] leading-relaxed text-ink-500">
              {dict.hero.subtitle}
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href={localePath(locale, "/products")} variant="primary">
                {dict.common.exploreProducts}
              </ButtonLink>
              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(dict.whatsapp.defaultMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2.5 rounded-sm border border-forest-900/20 px-6 py-3.5 text-[0.8125rem] font-semibold text-forest-900 transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-cream-50"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {dict.common.requestQuote}
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.32}>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-cream-300 pt-6 text-[0.72rem] text-ink-500">
              <span className="inline-flex items-center gap-2">
                <MapPinIcon className="h-3.5 w-3.5 text-forest-600" />
                Muchandi, Taluka Jat, District Sangli
              </span>
              <span className="hidden h-3 w-px bg-cream-300 sm:inline-block" aria-hidden="true" />
              <span>{siteConfig.regions.join(" · ")}</span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.12} y={16} className="relative min-h-[340px] pb-4 pt-2 sm:min-h-[440px] lg:min-h-[660px] lg:py-8 lg:pl-2">
          <div className="relative h-full min-h-[340px] overflow-hidden rounded-sm bg-cream-200 sm:min-h-[440px]">
            <Image
              src="/images/hero/hero-dozer.webp"
              alt={`${dict.hero.captionTitle} — ${dict.hero.captionBody}`}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover object-[58%_50%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-cream-100/70 to-transparent lg:block"
            />
            <div className="absolute bottom-4 left-4 right-4 max-w-[19rem] rounded-sm border-l-2 border-brass-500 bg-cream-50/95 p-4 shadow-[0_18px_40px_-24px_rgba(7,35,26,0.45)] backdrop-blur-sm sm:bottom-6 sm:left-6">
              <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-forest-600">
                {dict.hero.captionEyebrow}
              </p>
              <p className="mt-1.5 font-display text-xl text-forest-950">
                {dict.hero.captionTitle}
              </p>
              <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-500">
                {dict.hero.captionBody}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
