import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { htmlLang, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { fontVariables } from "@/lib/fonts";
import { siteConfig } from "@/lib/site";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(base),
    title: {
      default: dict.meta.home.title,
      template: `%s | ${siteConfig.name}`,
    },
    description: dict.meta.home.description,
    applicationName: siteConfig.name,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        mr: "/mr",
        kn: "/kn",
        "x-default": "/en",
      },
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: htmlLang[locale],
      title: dict.meta.home.title,
      description: dict.meta.home.description,
      images: [{ url: "/images/hero/hero-dozer.webp", width: 1600, height: 1200, alt: "Sangram Automobiles agricultural machinery" }],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.home.title,
      description: dict.meta.home.description,
      images: ["/images/hero/hero-dozer.webp"],
    },
    icons: { icon: "/favicon.svg" },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={htmlLang[locale]} className={fontVariables}>
      <body className="min-h-screen bg-cream-50 font-sans text-ink-900">{children}</body>
    </html>
  );
}
