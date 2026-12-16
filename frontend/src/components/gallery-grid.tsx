"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { GalleryItem } from "@/lib/types";
import { Lightbox } from "./lightbox";
import { ExpandIcon } from "./icons";

export function GalleryGrid({
  items,
  locale,
  labels,
  filterLabels,
  emptyLabel,
}: {
  items: GalleryItem[];
  locale: Locale;
  labels: { prev: string; next: string; close: string; hint: string; countLabel: string };
  filterLabels: Record<string, string>;
  emptyLabel: string;
}) {
  const categories = useMemo(() => {
    const seen: string[] = [];
    items.forEach((item) => {
      if (!seen.includes(item.category)) seen.push(item.category);
    });
    return seen;
  }, [items]);

  const [filter, setFilter] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visible = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.category === filter);
  }, [filter, items]);

  const lightboxImages = visible.map((item) => ({
    url: item.url,
    alt: item.alt[locale],
  }));

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-cream-300 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setLightboxIndex(null);
            }}
            aria-pressed={filter === "all"}
            className={`rounded-sm border px-4 py-2 text-[0.75rem] font-semibold transition-colors ${
              filter === "all"
                ? "border-forest-900 bg-forest-900 text-cream-50"
                : "border-cream-300 bg-white text-ink-700 hover:border-forest-900/40"
            }`}
          >
            {filterLabels.all}
          </button>
          {categories.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => {
                setFilter(slug);
                setLightboxIndex(null);
              }}
              aria-pressed={filter === slug}
              className={`rounded-sm border px-4 py-2 text-[0.75rem] font-semibold transition-colors ${
                filter === slug
                  ? "border-forest-900 bg-forest-900 text-cream-50"
                  : "border-cream-300 bg-white text-ink-700 hover:border-forest-900/40"
              }`}
            >
              {filterLabels[slug] ?? slug}
            </button>
          ))}
        </div>
        <p className="text-[0.72rem] uppercase tracking-[0.14em] text-ink-400">
          {visible.length} {labels.countLabel}
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="py-20 text-center text-sm text-ink-500">{emptyLabel}</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, index) => {
            const aspect =
              index % 5 === 1 ? "aspect-[4/5]" : index % 3 === 0 ? "aspect-[4/3]" : "aspect-square";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={item.alt[locale]}
                className={`group relative block overflow-hidden rounded-sm border border-cream-300 bg-cream-200 ${aspect}`}
              >
                <Image
                  src={item.url}
                  alt={item.alt[locale]}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-forest-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute bottom-3 left-3 right-10 line-clamp-2 text-left text-[0.72rem] font-medium text-cream-50 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  {item.alt[locale]}
                </span>
                <span className="absolute bottom-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-sm bg-cream-50/95 text-forest-900 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <ExpandIcon className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          images={lightboxImages}
          index={Math.min(lightboxIndex, lightboxImages.length - 1)}
          onClose={() => setLightboxIndex(null)}
          onIndex={(next) => setLightboxIndex(next)}
          labels={{
            prev: labels.prev,
            next: labels.next,
            close: labels.close,
            hint: labels.hint,
          }}
        />
      )}
    </div>
  );
}
