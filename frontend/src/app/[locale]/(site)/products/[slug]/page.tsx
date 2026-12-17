import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { getProduct, getProducts } from "@/lib/api";
import { fallbackProducts } from "@/lib/catalog";
import { siteConfig, whatsappLink } from "@/lib/site";
import type { Locale } from "@/i18n/config";
import { Breadcrumbs, ButtonLink } from "@/components/ui";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";
import {
  CheckIcon,
  ShieldIcon,
  WhatsAppIcon,
  PhoneIcon,
} from "@/components/icons";

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    fallbackProducts.map((product) => ({ locale, slug: product.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const product = await getProduct(slug);
  if (!product) return { title: dict.meta.products.title };
  const image = product.primary_image || product.images[0]?.url || "/images/hero/hero-dozer.webp";
  const path = `/products/${product.slug}`;
  return {
    title: { absolute: `${product.name[locale]} | ${siteConfig.name}` },
    description: product.short_description[locale],
    alternates: {
      canonical: `/${locale}${path}`,
      languages: {
        en: `/en${path}`,
        mr: `/mr${path}`,
        kn: `/kn${path}`,
        "x-default": `/en${path}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: product.name[locale],
      description: product.short_description[locale],
      images: [{ url: image, alt: product.name[locale] }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name[locale],
      description: product.short_description[locale],
      images: [image],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const product = await getProduct(slug);
  if (!product) notFound();
  const allProducts = await getProducts();
  const related = [
    ...allProducts.filter((p) => p.slug !== product.slug && p.category?.slug === product.category?.slug),
    ...allProducts.filter((p) => p.slug !== product.slug && p.category?.slug !== product.category?.slug),
  ].slice(0, 3);

  const applications = product.applications[locale]
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const customization = product.customization[locale];

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name[locale],
    description: product.short_description[locale],
    category: product.category?.name[locale],
    image: product.images.map((img) => `${baseUrl}${img.url}`),
    brand: { "@type": "Brand", name: siteConfig.name },
    manufacturer: { "@type": "Organization", name: siteConfig.name },
  };

  const whatsapp = whatsappLink(
    `${dict.productPage.whatsappMessage} ${product.name[locale]}${dict.productPage.whatsappMessageSuffix}`,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-cream-300 bg-cream-100">
        <div className="container-site py-6 md:py-8">
          <Breadcrumbs
            items={[
              { label: dict.common.home, href: localePath(locale) },
              { label: dict.nav.products, href: localePath(locale, "/products") },
              { label: product.name[locale] },
            ]}
          />
        </div>
        <div className="container-site grid gap-10 pb-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16 lg:pb-16">
          <ProductGallery
            images={product.images}
            locale={locale}
            productName={product.name[locale]}
            labels={{
              galleryLabel: dict.productPage.galleryLabel,
              viewImage: dict.galleryPage.viewImage,
              prev: dict.galleryPage.prev,
              next: dict.galleryPage.next,
              close: dict.galleryPage.close,
              hint: dict.galleryPage.lightboxHint,
            }}
          />

          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-3">
              {product.category && (
                <Link
                  href={`${localePath(locale, "/products")}?category=${product.category.slug}`}
                  className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-forest-600 hover:text-forest-900"
                >
                  {product.category.name[locale]}
                </Link>
              )}
              <span className="h-3 w-px bg-cream-300" aria-hidden="true" />
              <span className="rounded-sm border border-forest-900/12 bg-white px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-forest-800">
                {dict.productPage.quotationOnly}
              </span>
            </div>
            <h1 className="display-page mt-5 text-forest-950">{product.name[locale]}</h1>
            <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-ink-500">
              {product.short_description[locale]}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2.5 rounded-sm bg-forest-900 px-6 py-3.5 text-[0.8125rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {dict.common.whatsappEnquiry}
              </a>
              <a
                href={`tel:${siteConfig.phoneE164}`}
                className="inline-flex items-center justify-center gap-2.5 rounded-sm border border-forest-900/25 px-6 py-3.5 text-[0.8125rem] font-semibold text-forest-900 transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-cream-50"
              >
                <PhoneIcon className="h-4 w-4" />
                {dict.common.callUs}
              </a>
            </div>

            <dl className="mt-9 grid gap-x-8 gap-y-4 border-t border-cream-300 pt-6 text-[0.82rem] sm:grid-cols-2">
              {product.category && (
                <div>
                  <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ink-400">
                    {dict.productPage.categoryLabel}
                  </dt>
                  <dd className="mt-1 text-ink-700">{product.category.name[locale]}</dd>
                </div>
              )}
              <div>
                <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ink-400">
                  {dict.productPage.quotationOnly}
                </dt>
                <dd className="mt-1 text-ink-700">
                  {dict.productPage.specsPending.split(".")[0]}.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-site grid gap-12 lg:grid-cols-[0.55fr_1.45fr] lg:gap-16">
          <div>
            <p className="kicker">{dict.productPage.overview}</p>
            <h2 className="font-display text-3xl text-forest-950 md:text-4xl">
              {product.name[locale]}
            </h2>
          </div>
          <div className="space-y-12">
            <div className="prose-site max-w-3xl">
              <p className="!text-[0.95rem]">{product.description[locale]}</p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {applications.length > 0 && (
                <div className="rounded-sm border border-cream-300 bg-cream-50 p-6 md:p-7">
                  <h3 className="font-display text-xl text-forest-950">
                    {dict.productPage.applications}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {applications.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-[0.85rem] text-ink-700">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                          <CheckIcon className="h-3 w-3" />
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {customization && (
                <div className="rounded-sm border border-cream-300 bg-cream-50 p-6 md:p-7">
                  <h3 className="font-display text-xl text-forest-950">
                    {dict.productPage.customization}
                  </h3>
                  <p className="mt-4 text-[0.85rem] leading-relaxed text-ink-500">{customization}</p>
                </div>
              )}
            </div>

            <div>
              <h3 className="font-display text-2xl text-forest-950">
                {dict.productPage.specifications}
              </h3>
              {product.specs.length > 0 ? (
                <div className="mt-5 overflow-hidden rounded-sm border border-cream-300">
                  <table className="w-full text-left text-[0.85rem]">
                    <tbody>
                      {product.specs.map((spec, index) => (
                        <tr
                          key={`${spec.label.en}-${index}`}
                          className={index % 2 === 0 ? "bg-cream-50" : "bg-white"}
                        >
                          <th scope="row" className="w-1/3 px-5 py-3.5 font-medium text-ink-700">
                            {spec.label[locale]}
                          </th>
                          <td className="px-5 py-3.5 text-ink-500">{spec.value[locale]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-5 flex items-start gap-4 rounded-sm border-l-2 border-brass-500 bg-cream-50 p-5 md:p-6">
                  <ShieldIcon className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
                  <p className="max-w-2xl text-[0.85rem] leading-relaxed text-ink-500">
                    {dict.productPage.specsPending}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-sm bg-forest-900 p-7 text-cream-50 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
              <div>
                <h3 className="font-display text-2xl text-cream-50">{dict.productPage.enquireTitle}</h3>
                <p className="mt-2 max-w-xl text-[0.85rem] leading-relaxed text-forest-100/80">
                  {dict.productPage.enquireBody}
                </p>
              </div>
              <div className="mt-6 flex shrink-0 flex-col gap-3 sm:flex-row md:mt-0 md:flex-col">
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 rounded-sm bg-cream-50 px-6 py-3.5 text-[0.8rem] font-semibold text-forest-950 transition-colors hover:bg-white"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  {dict.common.requestQuote}
                </a>
                <a
                  href={`tel:${siteConfig.phoneE164}`}
                  className="inline-flex items-center justify-center gap-2.5 rounded-sm border border-white/25 px-6 py-3.5 text-[0.8rem] font-semibold text-cream-50 transition-colors hover:border-white/60"
                >
                  <PhoneIcon className="h-4 w-4" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section border-t border-cream-300 bg-cream-50">
          <div className="container-site">
            <p className="kicker">{dict.productPage.relatedTitle}</p>
            <h2 className="display-section mt-5 max-w-xl text-forest-950">
              {dict.productPage.relatedSub}
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {related.map((item) => (
                <ProductCard
                  key={item.slug}
                  product={item}
                  locale={locale as Locale}
                  labels={{
                    viewProduct: dict.common.viewProduct,
                    requestQuote: dict.common.requestQuote,
                    quotationOnly: dict.common.quotationOnly,
                  }}
                />
              ))}
            </div>
            <div className="mt-10">
              <ButtonLink href={localePath(locale, "/products")} variant="secondary">
                {dict.common.backToProducts}
              </ButtonLink>
            </div>
          </div>
        </section>
      )}

      {/* Real product photo strip for additional context on mobile/SEO */}
      {product.images.length > 1 && (
        <section className="border-t border-cream-300 bg-white py-12">
          <div className="container-site">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-forest-600">
              {dict.productPage.detailPhotos}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {product.images.slice(0, 4).map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/3] overflow-hidden rounded-sm border border-cream-300 bg-cream-200"
                >
                  <Image
                    src={img.url}
                    alt={img.alt[locale] || product.name[locale]}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}