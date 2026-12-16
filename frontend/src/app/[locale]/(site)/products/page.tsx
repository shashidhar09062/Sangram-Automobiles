import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getCategories, getProducts } from "@/lib/api";
import { buildMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/ui";
import { ProductsExplorer } from "@/components/products-explorer";
import { ShieldIcon } from "@/components/icons";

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
    path: "/products",
    title: dict.meta.products.title,
    description: dict.meta.products.description,
  });
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <>
      <PageHero
        kicker={dict.productsPage.kicker}
        title={dict.productsPage.title}
        intro={dict.productsPage.intro}
        breadcrumbs={[
          { label: dict.common.home, href: `/${locale}` },
          { label: dict.nav.products },
        ]}
      />
      <section className="section bg-cream-50">
        <div className="container-site">
          <ProductsExplorer
            products={products}
            categories={categories}
            locale={locale}
            labels={{
              all: dict.productsPage.all,
              searchPlaceholder: dict.productsPage.searchPlaceholder,
              searchLabel: dict.productsPage.searchLabel,
              filterLabel: dict.productsPage.filterLabel,
              noResults: dict.productsPage.noResults,
              noResultsBody: dict.productsPage.noResultsBody,
              clearFilters: dict.productsPage.clearFilters,
              resultsCount: dict.productsPage.resultsCount,
              viewProduct: dict.common.viewProduct,
              requestQuote: dict.common.requestQuote,
              quotationOnly: dict.common.quotationOnly,
            }}
          />
        </div>
      </section>
      <section className="border-t border-cream-300 bg-cream-100">
        <div className="container-site flex flex-col items-start gap-4 py-8 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-forest-700">
            <ShieldIcon className="h-5 w-5" />
          </span>
          <p className="max-w-3xl text-[0.82rem] leading-relaxed text-ink-500">
            {dict.productsPage.quotationNote}
          </p>
        </div>
      </section>
    </>
  );
}
