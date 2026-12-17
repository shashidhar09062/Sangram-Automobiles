import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig, whatsappLink } from "@/lib/site";
import { PageHero, ButtonLink } from "@/components/ui";
import {
  ArrowUpRightIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    path: "/contact",
    title: dict.meta.contact.title,
    description: dict.meta.contact.description,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const c = dict.contactPage;

  return (
    <>
      <PageHero
        kicker={c.kicker}
        title={c.title}
        intro={c.intro}
        breadcrumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.contact },
        ]}
      />

      <section className="section bg-cream-50">
        <div className="container-site grid gap-5 md:grid-cols-2">
          <a
            href={`tel:${siteConfig.phoneE164}`}
            className="group rounded-sm border border-cream-300 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-forest-900/25 hover:shadow-[0_24px_50px_-36px_rgba(7,35,26,0.45)] md:p-8"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-100 text-forest-700">
              <PhoneIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-forest-950">{c.phoneTitle}</h2>
            <p className="mt-2 text-[0.86rem] text-ink-500">{c.phoneBody}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-[0.92rem] font-semibold text-forest-800">
              {siteConfig.phoneDisplay}
              <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </p>
          </a>

          <a
            href={whatsappLink(dict.whatsapp.defaultMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-sm border border-cream-300 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-forest-900/25 hover:shadow-[0_24px_50px_-36px_rgba(7,35,26,0.45)] md:p-8"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-100 text-forest-700">
              <WhatsAppIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-forest-950">{c.whatsappTitle}</h2>
            <p className="mt-2 text-[0.86rem] text-ink-500">{c.whatsappBody}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-[0.92rem] font-semibold text-forest-800">
              {siteConfig.phoneDisplay}
              <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </p>
          </a>

          <a
            href={`mailto:${siteConfig.email}`}
            className="group rounded-sm border border-cream-300 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-forest-900/25 hover:shadow-[0_24px_50px_-36px_rgba(7,35,26,0.45)] md:p-8"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-100 text-forest-700">
              <MailIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-forest-950">{c.emailTitle}</h2>
            <p className="mt-2 text-[0.86rem] text-ink-500">{c.emailBody}</p>
            <p className="mt-4 inline-flex items-center gap-2 break-all text-[0.92rem] font-semibold text-forest-800">
              {siteConfig.email}
              <ArrowUpRightIcon className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </p>
          </a>

          <a
            href={siteConfig.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-sm border border-cream-300 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-forest-900/25 hover:shadow-[0_24px_50px_-36px_rgba(7,35,26,0.45)] md:p-8"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-100 text-forest-700">
              <InstagramIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-forest-950">{c.instagramTitle}</h2>
            <p className="mt-2 text-[0.86rem] text-ink-500">{c.instagramBody}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-[0.92rem] font-semibold text-forest-800">
              @sangram_agro_engineering
              <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </p>
          </a>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-site grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="kicker">{c.addressTitle}</p>
            <h2 className="mt-5 font-display text-3xl text-forest-950 md:text-4xl">
              {siteConfig.name}
            </h2>
            <p className="mt-2 text-[0.82rem] text-ink-400">
              {siteConfig.altName} · {c.addressLabel}
            </p>
            <address className="mt-6 flex items-start gap-3 not-italic">
              <MapPinIcon className="mt-1 h-5 w-5 shrink-0 text-forest-600" />
              <span className="text-[1rem] leading-relaxed text-ink-700">
                {siteConfig.address.line1}
                <br />
                {siteConfig.address.line2}
              </span>
            </address>
            <div className="mt-7">
              <ButtonLink href={siteConfig.mapsUrl} variant="secondary" external>
                {c.mapCta}
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-sm border border-cream-300 bg-cream-50 p-7 md:p-9">
            <p className="kicker">{c.regionsTitle}</p>
            <p className="mt-5 text-[0.92rem] leading-relaxed text-ink-500">{c.regionsBody}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {siteConfig.regions.map((region) => (
                <span
                  key={region}
                  className="rounded-sm border border-forest-900/15 bg-white px-3.5 py-2 text-[0.78rem] font-semibold text-forest-800"
                >
                  {region}
                </span>
              ))}
            </div>
            <div className="mt-8 border-t border-cream-300 pt-6">
              <h3 className="font-display text-xl text-forest-950">{c.quoteTitle}</h3>
              <p className="mt-2 text-[0.84rem] leading-relaxed text-ink-500">{c.quoteBody}</p>
              <div className="mt-5 flex flex-col gap-3">
                <a
                  href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(dict.whatsapp.defaultMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 rounded-sm bg-forest-900 px-6 py-3.5 text-[0.8125rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  {dict.common.requestQuote}
                </a>
                <a
                  href={`tel:${siteConfig.phoneE164}`}
                  className="inline-flex items-center justify-center gap-2.5 rounded-sm border border-forest-900/20 px-6 py-3.5 text-[0.8125rem] font-semibold text-forest-900 transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-cream-50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  {dict.common.callUs}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
