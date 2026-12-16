import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { siteConfig } from "./site";

export function buildMetadata({
  locale,
  path,
  title,
  description,
  image = "/images/hero/hero-dozer.webp",
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const cleanPath = path === "/" ? "" : path;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `/${locale}${cleanPath}`,
      languages: {
        en: `/en${cleanPath}`,
        mr: `/mr${cleanPath}`,
        kn: `/kn${cleanPath}`,
        "x-default": `/en${cleanPath}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title,
      description,
      url: `/${locale}${cleanPath}`,
      images: [{ url: image, width: 1600, height: 1200, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
