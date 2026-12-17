import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n";
import type { Dictionary } from "@/i18n";
import type { GalleryItem } from "@/lib/types";
import { siteConfig } from "@/lib/site";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { ArrowUpRightIcon, CheckIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";

export function ManufacturingStory({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section className="section bg-white">
      <div className="container-site grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-20">
        <Reveal className="order-2 lg:order-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-cream-200">
              <Image
                src="/images/products/tractor-trolley/workshop.webp"
                alt={dict.about.workshopCaption}
                fill
                sizes="(max-width: 1024px) 45vw, 22vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col gap-4 pt-10">
              <div className="relative aspect-square overflow-hidden rounded-sm bg-cream-200">
                <Image
                  src="/images/products/tractor-front-dozer/red-variant.webp"
                  alt={dict.hero.captionTitle}
                  fill
                  sizes="(max-width: 1024px) 45vw, 22vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-cream-200">
                <Image
                  src="/images/products/tractor-cultivator/primary.webp"
                  alt="Sangram tractor cultivator"
                  fill
                  sizes="(max-width: 1024px) 45vw, 22vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[0.72rem] text-ink-400">
            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brass-500" aria-hidden="true" />
            {dict.about.workshopCaption}
          </p>
        </Reveal>

        <div className="order-1 lg:order-2">
          <SectionHeading
            kicker={dict.home.mfgKicker}
            title={dict.home.mfgTitle}
          />
          <div className="prose-site mt-6 max-w-xl">
            <p>{dict.home.mfgBody1}</p>
            <p>{dict.home.mfgBody2}</p>
          </div>
          <ul className="mt-8 space-y-3.5">
            {[dict.home.mfgPoint1, dict.home.mfgPoint2, dict.home.mfgPoint3].map((point) => (
              <li key={point} className="flex items-start gap-3 text-[0.88rem] text-ink-700">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-9">
            <ButtonLink href={localePath(locale, "/manufacturing")} variant="secondary">
              {dict.home.mfgCta}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GalleryMosaic({
  gallery,
  locale,
  dict,
}: {
  gallery: GalleryItem[];
  locale: Locale;
  dict: Dictionary;
}) {
  const items = gallery.slice(0, 5);
  if (items.length === 0) return null;

  return (
    <section className="section bg-cream-50">
      <div className="container-site">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            kicker={dict.home.galleryKicker}
            title={dict.home.galleryTitle}
            intro={dict.home.gallerySub}
          />
          <ButtonLink
            href={localePath(locale, "/gallery")}
            variant="secondary"
            className="shrink-0"
          >
            {dict.home.galleryCta}
          </ButtonLink>
        </div>

        <div className="mt-12 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] md:auto-rows-[210px] md:grid-cols-4 md:gap-4">
          {items.map((item, index) => (
            <Link
              key={item.id}
              href={localePath(locale, "/gallery")}
              className={`group relative overflow-hidden rounded-sm bg-cream-200 ${
                index === 0
                  ? "col-span-2 row-span-2"
                  : index === 1
                    ? "md:col-span-2"
                    : ""
              }`}
            >
              <Image
                src={item.url}
                alt={item.alt[locale]}
                fill
                sizes={index === 0 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-forest-950/50 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute bottom-3 left-3 translate-y-2 text-[0.68rem] font-medium text-cream-50 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {item.alt[locale]}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutIntro({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section className="section bg-white">
      <div className="container-site grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
        <div>
          <SectionHeading
            kicker={dict.home.aboutKicker}
            title={dict.home.aboutTitle}
          />
          <div className="prose-site mt-6 max-w-xl">
            <p>{dict.home.aboutBody1}</p>
            <p>{dict.home.aboutBody2}</p>
          </div>
          <dl className="mt-8 grid gap-x-8 gap-y-5 border-t border-cream-300 pt-7 sm:grid-cols-2">
            <div>
              <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-forest-600">
                {dict.home.aboutRegionLabel}
              </dt>
              <dd className="mt-1.5 font-display text-xl text-forest-950">
                {dict.home.aboutRegionValue}
              </dd>
            </div>
            <div>
              <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-forest-600">
                {dict.home.aboutAddressLabel}
              </dt>
              <dd className="mt-1.5 text-[0.85rem] leading-relaxed text-ink-700">
                {dict.home.aboutAddressValue}
              </dd>
            </div>
          </dl>
          <div className="mt-9">
            <ButtonLink href={localePath(locale, "/about")} variant="secondary">
              {dict.home.aboutCta}
            </ButtonLink>
          </div>
        </div>

        <Reveal>
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-sm border border-brass-400/50 sm:block"
            />
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-cream-200">
              <Image
                src="/images/products/tractor-trolley/side.webp"
                alt={dict.about.workshopCaption}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-4 left-4 rounded-sm bg-cream-50/95 px-4 py-2.5 text-[0.68rem] font-medium text-forest-900 shadow-sm">
              Muchandi · Taluka Jat · District Sangli
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function EnquiryCTA({ locale: _locale, dict }: { locale: Locale; dict: Dictionary }) {
  const points = [dict.home.ctaPoints1, dict.home.ctaPoints2, dict.home.ctaPoints3];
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
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[0.85rem] text-forest-100/90">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-brass-400/50 text-brass-300">
                  <CheckIcon className="h-3 w-3" />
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
              href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(dict.whatsapp.defaultMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-sm bg-forest-900 px-6 py-3.5 text-[0.8125rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {dict.common.requestQuote}
            </a>
            <a
              href={`tel:${siteConfig.phoneE164}`}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-forest-900/20 px-6 py-3.5 text-[0.8125rem] font-semibold text-forest-900 transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-cream-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
              {dict.common.callUs}
            </a>
          </div>
          <div className="mt-6 space-y-3 border-t border-cream-300 pt-5 text-[0.8rem] text-ink-700">
            <a href={`tel:${siteConfig.phoneE164}`} className="flex items-center gap-3 hover:text-forest-800">
              <PhoneIcon className="h-4 w-4 text-forest-600" />
              {siteConfig.phoneDisplay}
            </a>
            <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-3 break-all hover:text-forest-800">
              <MailIcon className="h-4 w-4 shrink-0 text-forest-600" />
              {siteConfig.email}
            </a>
            <p className="flex items-start gap-3">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
              <span>
                {siteConfig.address.line1}, {siteConfig.address.line2}
              </span>
            </p>
          </div>
          <div className="mt-5 flex items-center gap-4 border-t border-cream-300 pt-4 text-[0.72rem]">
            <Link
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-forest-700 hover:text-forest-900"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              Instagram
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
