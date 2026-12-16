import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { fallbackProducts } from "@/lib/catalog";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const staticPaths = [
  "",
  "/products",
  "/about",
  "/manufacturing",
  "/gallery",
  "/quote",
  "/contact",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((alt) => [alt, `${base}/${alt}${path}`]),
          ),
        },
      });
    }
    for (const product of fallbackProducts) {
      const path = `/products/${product.slug}`;
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: {
          languages: Object.fromEntries(
            locales.map((alt) => [alt, `${base}/${alt}${path}`]),
          ),
        },
      });
    }
  }
  return entries;
}
