import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { getGallery, getProducts } from "@/lib/api";
import { siteConfig } from "@/lib/site";
import { buildMetadata } from "@/lib/metadata";
import { Hero } from "@/components/home/hero";
import { FeaturedShowcase } from "@/components/home/featured-showcase";
import {
  AboutIntro,
  EnquiryCTA,
  GalleryMosaic,
  ManufacturingStory,
} from "@/components/home/enquiry-cta";
import { ThreeDViewer } from "@/components/three/three-viewer";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";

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
    path: "/",
    title: dict.meta.home.title,
    description: dict.meta.home.description,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [products, gallery] = await Promise.all([getProducts(), getGallery()]);
  const featured = products.filter((p) => p.featured);
  const showcase = featured.length > 0 ? featured : products.slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    alternateName: siteConfig.altName,
    description: dict.meta.home.description,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    email: siteConfig.email,
    telephone: siteConfig.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jat–Vijaypur Road, Muchandi",
      addressLocality: "Taluka Jat, District Sangli",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    areaServed: ["Maharashtra", "Karnataka"],
    sameAs: [siteConfig.instagram],
  };

  const trustItems = [
    { label: dict.home.mfgPoint1 },
    { label: dict.home.mfgPoint2 },
    { label: dict.home.mfgPoint3 },
    { label: dict.about.value3Title },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero locale={locale} dict={dict} />

      {/* Trust strip */}
      <section className="border-b border-cream-300 bg-white" aria-label="Highlights">
        <div className="container-site grid grid-cols-2 gap-x-6 gap-y-6 py-8 md:grid-cols-4 md:py-9">
          {trustItems.map((item, index) => (
            <div key={item.label} className="flex items-start gap-3">
              <span className="font-display text-sm text-brass-500">0{index + 1}</span>
              <p className="text-[0.78rem] font-medium leading-snug text-ink-700">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Product discovery */}
      <section className="section bg-cream-50">
        <div className="container-site">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              kicker={dict.home.productsKicker}
              title={dict.home.productsTitle}
              intro={dict.home.productsSub}
            />
            <ButtonLink
              href={localePath(locale, "/products")}
              variant="secondary"
              className="shrink-0"
            >
              {dict.common.viewAllProducts}
            </ButtonLink>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {products.map((product, index) => (
              <Reveal key={product.slug} delay={index * 0.07} className="h-full">
                <ProductCard
                  product={product}
                  locale={locale}
                  labels={{
                    viewProduct: dict.common.viewProduct,
                    requestQuote: dict.common.requestQuote,
                    quotationOnly: dict.common.quotationOnly,
                  }}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured experience */}
      <section className="section relative overflow-hidden bg-forest-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full border border-white/5"
        />
        <div className="container-site relative">
          <SectionHeading
            kicker={dict.home.featuredKicker}
            title={dict.home.featuredTitle}
            intro={dict.home.featuredSub}
            tone="light"
          />
          <div className="mt-12">
            <FeaturedShowcase
              products={showcase}
              locale={locale}
              labels={{
                featuredHighlights: dict.home.featuredHighlights,
                featuredNote: dict.home.featuredNote,
                requestQuote: dict.common.requestQuote,
                whatsappPrefix: dict.whatsapp.productPrefix,
                whatsappSuffix: dict.whatsapp.productSuffix,
                quotationOnly: dict.common.quotationOnly,
                viewProduct: dict.common.viewProduct,
              }}
            />
          </div>
        </div>
      </section>

      {/* 3D showcase */}
      <section className="section bg-cream-100">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-16">
            <div className="order-2 lg:order-1">
              <ThreeDViewer labels={dict.threeD} />
              <p className="mt-3 text-[0.68rem] leading-relaxed text-ink-400">
                {dict.home.threeDNote}
              </p>
            </div>
            <div className="order-1 lg:order-2">
              <SectionHeading
                kicker={dict.home.threeDKicker}
                title={dict.home.threeDTitle}
                intro={dict.home.threeDSub}
              />
              <ul className="mt-7 space-y-3">
                {[dict.home.threeDPoint1, dict.home.threeDPoint2, dict.home.threeDPoint3].map(
                  (point) => (
                    <li key={point} className="flex items-start gap-3 text-[0.84rem] text-ink-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                        <CheckIcon className="h-3 w-3" />
                      </span>
                      {point}
                    </li>
                  ),
                )}
              </ul>
              <div className="mt-8 rounded-sm border-l-2 border-brass-500 bg-white/70 p-4 text-[0.78rem] leading-relaxed text-ink-500">
                {dict.home.threeDNote}
              </div>
              <div className="mt-8">
                <ButtonLink
                  href={localePath(locale, "/quote?product=tractor-trolley")}
                  variant="primary"
                >
                  {dict.home.threeDCta}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ManufacturingStory locale={locale} dict={dict} />
      <GalleryMosaic gallery={gallery} locale={locale} dict={dict} />
      <AboutIntro locale={locale} dict={dict} />

      {/* Quick links strip */}
      <section className="border-y border-cream-300 bg-cream-100">
        <div className="container-site grid gap-8 py-10 md:grid-cols-3">
          <Link
            href={localePath(locale, "/manufacturing")}
            className="group flex items-center justify-between gap-4 border-b border-cream-300 pb-4 transition-colors hover:border-forest-700 md:border-b-0 md:border-r md:pb-0 md:pr-8"
          >
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-forest-600">
                {dict.nav.manufacturing}
              </p>
              <p className="mt-1 font-display text-xl text-forest-950">{dict.home.mfgKicker}</p>
            </div>
            <ArrowRightIcon className="h-5 w-5 shrink-0 text-forest-700 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href={localePath(locale, "/about")}
            className="group flex items-center justify-between gap-4 border-b border-cream-300 pb-4 transition-colors hover:border-forest-700 md:border-b-0 md:border-r md:pb-0 md:pr-8"
          >
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-forest-600">
                {dict.nav.about}
              </p>
              <p className="mt-1 font-display text-xl text-forest-950">{dict.home.aboutKicker}</p>
            </div>
            <ArrowRightIcon className="h-5 w-5 shrink-0 text-forest-700 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href={localePath(locale, "/contact")}
            className="group flex items-center justify-between gap-4 transition-colors hover:border-forest-700"
          >
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-forest-600">
                {dict.nav.contact}
              </p>
              <p className="mt-1 font-display text-xl text-forest-950">{dict.contactPage.phoneTitle}</p>
            </div>
            <ArrowRightIcon className="h-5 w-5 shrink-0 text-forest-700 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <EnquiryCTA locale={locale} dict={dict} />
    </>
  );
}
