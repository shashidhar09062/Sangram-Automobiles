import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site";
import { PageHero, SectionHeading, ButtonLink } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { CheckIcon, MapPinIcon } from "@/components/icons";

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
    path: "/about",
    title: dict.meta.about.title,
    description: dict.meta.about.description,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const a = dict.about;

  const values = [
    { title: a.value1Title, body: a.value1Body },
    { title: a.value2Title, body: a.value2Body },
    { title: a.value3Title, body: a.value3Body },
    { title: a.value4Title, body: a.value4Body },
  ];
  const regions = [
    { name: a.maharashtra, body: a.maharashtraBody },
    { name: a.karnataka, body: a.karnatakaBody },
  ];

  return (
    <>
      <PageHero
        kicker={a.kicker}
        title={a.title}
        intro={a.intro}
        breadcrumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.about },
        ]}
      />

      <section className="section bg-white">
        <div className="container-site grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
          <div>
            <SectionHeading kicker={a.kicker} title={a.storyTitle} />
            <div className="prose-site mt-6 max-w-xl">
              <p>{a.storyBody1}</p>
              <p>{a.storyBody2}</p>
            </div>
            <ul className="mt-8 space-y-3 border-t border-cream-300 pt-6 text-[0.82rem] text-ink-700">
              <li className="flex items-start gap-3">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                {siteConfig.address.full}
              </li>
              <li className="flex items-start gap-3">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                {siteConfig.altName} · {siteConfig.regions.join(" & ")}
              </li>
            </ul>
          </div>
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-cream-200">
              <Image
                src="/images/products/tractor-front-dozer/primary.webp"
                alt={dict.hero.captionTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <p className="mt-3 text-[0.72rem] text-ink-400">{dict.hero.captionBody}</p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-cream-100">
        <div className="container-site">
          <SectionHeading kicker={a.regionTitle} title={a.regionTitle} intro={a.regionBody} />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {regions.map((region, index) => (
              <div
                key={region.name}
                className="rounded-sm border border-cream-300 bg-white p-7 md:p-9"
              >
                <span className="font-display text-sm text-brass-500">0{index + 1}</span>
                <h3 className="mt-3 font-display text-3xl text-forest-950">{region.name}</h3>
                <p className="mt-3 text-[0.88rem] leading-relaxed text-ink-500">{region.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-site">
          <SectionHeading kicker={a.valuesTitle} title={a.valuesTitle} />
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {values.map((value, index) => (
              <div key={value.title} className="border-t border-cream-300 pt-6">
                <span className="font-display text-sm text-brass-500">0{index + 1}</span>
                <h3 className="mt-3 font-display text-2xl text-forest-950">{value.title}</h3>
                <p className="mt-2.5 max-w-md text-[0.86rem] leading-relaxed text-ink-500">
                  {value.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream-50">
        <div className="container-site grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <Reveal>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-cream-200">
                <Image
                  src="/images/products/tractor-trolley/workshop.webp"
                  alt={a.workshopCaption}
                  fill
                  sizes="(max-width: 1024px) 45vw, 22vw"
                  className="object-cover"
                />
              </div>
              <div className="relative mt-10 aspect-[3/4] overflow-hidden rounded-sm bg-cream-200">
                <Image
                  src="/images/products/tractor-cultivator/wrapped.webp"
                  alt="Sangram tractor cultivator"
                  fill
                  sizes="(max-width: 1024px) 45vw, 22vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Reveal>
          <div>
            <SectionHeading kicker={a.workshopTitle} title={a.workshopTitle} />
            <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-ink-500">
              {a.workshopBody}
            </p>
            <div className="mt-9">
              <ButtonLink href={localePath(locale, "/manufacturing")} variant="secondary">
                {dict.home.mfgCta}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest-900">
        <div className="container-site flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center md:py-16">
          <div>
            <h2 className="font-display text-3xl text-cream-50 md:text-4xl">{a.ctaTitle}</h2>
            <p className="mt-2 max-w-xl text-[0.9rem] text-forest-100/80">{a.ctaBody}</p>
          </div>
          <ButtonLink href={localePath(locale, "/quote")} variant="light" className="shrink-0">
            {dict.common.requestQuote}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
