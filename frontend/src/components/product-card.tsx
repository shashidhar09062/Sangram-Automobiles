import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n";
import type { Product } from "@/lib/types";
import { siteConfig } from "@/lib/site";
import { ArrowRightIcon, WhatsAppIcon } from "./icons";

export function ProductCard({
  product,
  locale,
  labels,
}: {
  product: Product;
  locale: Locale;
  labels: { viewProduct: string; requestQuote: string; quotationOnly: string };
}) {
  const href = localePath(locale, `/products/${product.slug}`);
  const image = product.primary_image || product.images[0]?.url;
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(`Hello Sangram Automobiles, I am interested in ${product.name.en}. Please share the details and quotation.`)}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-cream-300 bg-white transition-all duration-500 hover:-translate-y-1 hover:border-forest-900/20 hover:shadow-[0_28px_60px_-40px_rgba(7,35,26,0.45)]">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-cream-200">
        {image ? (
          <Image
            src={image}
            alt={product.images[0]?.alt[locale] || product.name[locale]}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-400">
            {product.name[locale]}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-sm bg-white/95 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-forest-800">
          {product.category?.name[locale]}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="font-display text-[1.4rem] leading-snug text-forest-950">
          <Link href={href} className="transition-colors hover:text-forest-700">
            {product.name[locale]}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 text-[0.82rem] leading-relaxed text-ink-500">
          {product.short_description[locale]}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-forest-800 transition-colors hover:text-forest-600"
          >
            {labels.viewProduct}
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[0.68rem] font-medium text-ink-400 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-forest-800"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            {labels.requestQuote}
          </a>
        </div>
      </div>
    </article>
  );
}