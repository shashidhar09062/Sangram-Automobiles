import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { buildMetadata } from "@/lib/metadata";
import { getProducts } from "@/lib/api";
import { PageHero } from "@/components/ui";
import { EnquiryForm, EnquirySidebar } from "@/components/enquiry-form";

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
    path: "/quote",
    title: dict.meta.quote.title,
    description: dict.meta.quote.description,
  });
}

export default async function QuotePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const products = await getProducts();
  const options = products.map((product) => ({
    slug: product.slug,
    name: product.name[locale],
  }));

  return (
    <>
      <PageHero
        kicker={dict.quotePage.kicker}
        title={dict.quotePage.title}
        intro={dict.quotePage.intro}
        breadcrumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.requestQuote },
        ]}
      />
      <section className="section bg-cream-50">
        <div className="container-site grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start lg:gap-12">
          <Suspense
            fallback={
              <div className="h-[560px] animate-pulse rounded-sm border border-cream-300 bg-white" />
            }
          >
            <EnquiryForm
              products={options}
              labels={dict.quotePage}
              whatsapp={dict.whatsapp}
              privacyHref={localePath(locale, "/privacy")}
            />
          </Suspense>
          <EnquirySidebar locale={locale} labels={dict.quotePage} />
        </div>
      </section>
    </>
  );
}
