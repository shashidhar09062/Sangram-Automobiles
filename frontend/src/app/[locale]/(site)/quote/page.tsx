import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { buildMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/ui";
import { ContactCTA } from "@/components/contact-cta";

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
        <div className="container-site">
          <ContactCTA locale={locale} dict={dict} />
        </div>
      </section>
    </>
  );
}