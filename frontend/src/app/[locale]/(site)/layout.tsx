import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-sm focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {dict.common.skipToContent}
      </a>
      <Header
        locale={locale}
        labels={{
          home: dict.nav.home,
          products: dict.nav.products,
          about: dict.nav.about,
          manufacturing: dict.nav.manufacturing,
          gallery: dict.nav.gallery,
          contact: dict.nav.contact,
          requestQuote: dict.nav.requestQuote,
          language: dict.nav.language,
          openMenu: dict.nav.openMenu,
          closeMenu: dict.nav.closeMenu,
        }}
      />
      <main id="main">{children}</main>
      <Footer locale={locale} dict={dict} />
      <WhatsAppFloat label={dict.whatsapp.label} message={dict.whatsapp.defaultMessage} />
    </>
  );
}
