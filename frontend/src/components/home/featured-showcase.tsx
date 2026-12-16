"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Product } from "@/lib/types";
import { localePath } from "@/i18n";
import { whatsappLink } from "@/lib/site";
import { ArrowRightIcon, WhatsAppIcon } from "@/components/icons";

export function FeaturedShowcase({
  products,
  locale,
  labels,
}: {
  products: Product[];
  locale: Locale;
  labels: {
    featuredHighlights: string;
    featuredNote: string;
    requestQuote: string;
    whatsappPrefix: string;
    whatsappSuffix: string;
    quotationOnly: string;
    viewProduct: string;
  };
}) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const product = products[index] ?? products[0];
  if (!product) return null;

  const image = product.primary_image || product.images[0]?.url;
  const highlights = product.applications[locale]
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const whatsapp = whatsappLink(
    `${labels.whatsappPrefix} ${product.name[locale]}. ${labels.whatsappSuffix}`,
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      <div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-forest-900">
          <AnimatePresence mode="wait">
            <motion.div
              key={product.slug}
              initial={reduce ? false : { opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {image && (
                <Image
                  src={image}
                  alt={product.images[0]?.alt[locale] || product.name[locale]}
                  fill
                  sizes="(max-width: 1024px) 100vw, 52vw"
                  className="object-cover"
                />
              )}
            </motion.div>
          </AnimatePresence>
          <span className="absolute right-4 top-4 rounded-sm bg-forest-950/80 px-2.5 py-1 text-[0.62rem] font-medium tracking-[0.12em] text-cream-100">
            {String(index + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5" role="tablist" aria-label="Featured product photos">
          {products.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-label={item.name[locale]}
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={`group relative aspect-[16/10] overflow-hidden rounded-sm border transition-all duration-300 ${
                i === index
                  ? "border-brass-400 opacity-100"
                  : "border-white/10 opacity-55 hover:opacity-85"
              }`}
            >
              {item.primary_image && (
                <Image
                  src={item.primary_image}
                  alt={item.name[locale]}
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-center">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Featured products">
          {products.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={`rounded-sm border px-3.5 py-2 text-[0.7rem] font-semibold tracking-[0.03em] transition-colors ${
                i === index
                  ? "border-cream-50 bg-cream-50 text-forest-950"
                  : "border-white/15 text-forest-100/80 hover:border-white/35 hover:text-white"
              }`}
            >
              {item.name[locale]}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={product.slug}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mt-8 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-brass-400">
              {product.category?.name[locale]} · {labels.quotationOnly}
            </p>
            <h3 className="mt-3 font-display text-4xl leading-tight text-cream-50 md:text-5xl">
              {product.name[locale]}
            </h3>
            <p className="mt-5 max-w-xl text-[0.92rem] leading-relaxed text-forest-100/80">
              {product.description[locale]}
            </p>

            {highlights.length > 0 && (
              <div className="mt-7">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-forest-300">
                  {labels.featuredHighlights}
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {highlights.map((line) => (
                    <li
                      key={line}
                      className="flex items-center gap-2.5 text-[0.82rem] text-cream-100/90"
                    >
                      <span className="h-1 w-1 shrink-0 rounded-full bg-brass-400" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="mt-7 max-w-lg border-l border-brass-400/50 pl-4 text-[0.75rem] leading-relaxed text-forest-200/70">
          {labels.featuredNote}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href={localePath(locale, `/quote?product=${product.slug}`)}
            className="group inline-flex items-center justify-center gap-2.5 rounded-sm bg-cream-50 px-6 py-3.5 text-[0.8rem] font-semibold text-forest-950 transition-colors hover:bg-white"
          >
            {labels.requestQuote}
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 rounded-sm border border-white/25 px-6 py-3.5 text-[0.8rem] font-semibold text-cream-50 transition-colors hover:border-white/60"
          >
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp
          </a>
          <Link
            href={localePath(locale, `/products/${product.slug}`)}
            className="inline-flex items-center gap-2 px-2 py-3 text-[0.78rem] font-medium text-forest-100/85 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
          >
            {labels.viewProduct}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
