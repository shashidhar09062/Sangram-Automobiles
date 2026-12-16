import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { buildMetadata } from "@/lib/metadata";
import { getGallery } from "@/lib/api";
import { PageHero, SectionHeading, ButtonLink } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { CheckIcon } from "@/components/icons";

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
    path: "/manufacturing",
    title: dict.meta.manufacturing.title,
    description: dict.meta.manufacturing.description,
  });
}

export default async function ManufacturingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const m = dict.manufacturing;
  const gallery = await getGallery();

  const steps = [
    { title: m.step1Title, body: m.step1Body },
    { title: m.step2Title, body: m.step2Body },
    { title: m.step3Title, body: m.step3Body },
    { title: m.step4Title, body: m.step4Body },
  ];

  return (
    <>
      <PageHero
        kicker={m.kicker}
        title={m.title}
        intro={m.intro}
        breadcrumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.manufacturing },
        ]}
      />

      <section className="section bg-white">
        <div className="container-site grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
          <div>
            <SectionHeading kicker={m.lead} title={m.section1Title} />
            <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-ink-500">
              {m.section1Body}
            </p>
            <p className="mt-5 flex items-start gap-2.5 text-[0.75rem] leading-relaxed text-ink-400">
              <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" />
              {m.section1Note}
            </p>
            <div className="mt-9 grid gap-3 sm:grid-cols-3">
              {[dict.home.mfgPoint1, dict.home.mfgPoint2, dict.home.mfgPoint3].map((point) => (
                <div
                  key={point}
                  className="rounded-sm border border-cream-300 bg-cream-50 px-4 py-4 text-[0.78rem] font-medium leading-snug text-ink-700"
                >
                  {point}
                </div>
              ))}
            </div>
          </div>
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-cream-200">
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

      <section className="section border-y border-cream-300 bg-cream-100">
        <div className="container-site grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-20">
          <Reveal className="order-2 lg:order-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-cream-200">
              <Image
                src="/images/products/tractor-trolley/primary.webp"
                alt={dict.about.workshopCaption}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <p className="mt-3 text-[0.72rem] text-ink-400">{dict.about.workshopCaption}</p>
          </Reveal>
          <div className="order-1 lg:order-2">
            <SectionHeading kicker={dict.home.mfgKicker} title={m.section2Title} />
            <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-ink-500">
              {m.section2Body}
            </p>
            <p className="mt-5 max-w-xl border-l-2 border-brass-500 pl-4 text-[0.78rem] leading-relaxed text-ink-500">
              {m.section2Note}
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-site">
          <SectionHeading kicker={m.stepsTitle} title={m.stepsTitle} intro={m.stepsSub} />
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t border-cream-300 pt-6">
                <span className="font-display text-3xl text-brass-500">0{index + 1}</span>
                <h3 className="mt-4 font-display text-2xl text-forest-950">{step.title}</h3>
                <p className="mt-2.5 text-[0.85rem] leading-relaxed text-ink-500">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-cream-50">
        <div className="container-site">
          <SectionHeading kicker={m.galleryTitle} title={m.galleryTitle} intro={m.gallerySub} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.slice(0, 8).map((item, index) => (
              <div
                key={item.id}
                className={`relative overflow-hidden rounded-sm border border-cream-300 bg-cream-200 ${
                  index === 0 || index === 5 ? "aspect-[4/3] sm:col-span-2" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={item.url}
                  alt={item.alt[locale]}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          <div className="mt-9">
            <ButtonLink href={localePath(locale, "/gallery")} variant="secondary">
              {dict.home.galleryCta}
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-site grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
          <div>
            <SectionHeading kicker={dict.home.mfgKicker} title={m.qualityTitle} />
            <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-ink-500">
              {m.qualityBody}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["/images/products/tractor-trolley/side.webp", "/images/products/land-leveler/primary.webp", "/images/products/tractor-cultivator/closeup.webp"].map(
              (src) => (
                <div
                  key={src}
                  className="relative aspect-[3/4] overflow-hidden rounded-sm bg-cream-200 even:mt-6"
                >
                  <Image src={src} alt={m.galleryTitle} fill sizes="30vw" className="object-cover" />
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest-900">
        <div className="container-site flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center md:py-16">
          <div>
            <h2 className="font-display text-3xl text-cream-50 md:text-4xl">{m.ctaTitle}</h2>
            <p className="mt-2 max-w-xl text-[0.9rem] text-forest-100/80">{m.ctaBody}</p>
          </div>
          <ButtonLink href={localePath(locale, "/quote")} variant="light" className="shrink-0">
            {dict.common.requestQuote}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
