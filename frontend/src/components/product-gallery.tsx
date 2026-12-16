"use client";

import Image from "next/image";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { ProductImage } from "@/lib/types";
import { Lightbox } from "./lightbox";
import { ExpandIcon } from "./icons";

export function ProductGallery({
  images,
  locale,
  productName,
  labels,
}: {
  images: ProductImage[];
  locale: Locale;
  productName: string;
  labels: {
    galleryLabel: string;
    viewImage: string;
    prev: string;
    next: string;
    close: string;
    hint: string;
  };
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);

  if (images.length === 0) return null;
  const active = Math.min(activeIndex, images.length - 1);
  const setActive = setActiveIndex;
  const current = images[active];
  const lightboxImages = images.map((img) => ({
    url: img.url,
    alt: img.alt[locale] || productName,
  }));

  return (
    <div>
      <div className="group relative aspect-[4/3] overflow-hidden rounded-sm border border-cream-300 bg-cream-200">
        <Image
          key={current.id}
          src={current.url}
          alt={current.alt[locale] || productName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${labels.viewImage}: ${current.alt[locale] || productName}`}
          className="absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/30 bg-forest-950/70 text-cream-50 backdrop-blur-sm transition-colors hover:bg-forest-900"
        >
          <ExpandIcon className="h-4 w-4" />
        </button>
        <span className="absolute left-3 top-3 rounded-sm bg-white/90 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-forest-800">
          {String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
      </div>

      {images.length > 1 && (
        <div
          className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1"
          role="group"
          aria-label={labels.galleryLabel}
        >
          {images.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`${labels.viewImage} ${index + 1}: ${img.alt[locale] || productName}`}
              aria-pressed={index === active}
              className={`relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-sm border transition-all sm:w-28 ${
                index === active
                  ? "border-brass-500 opacity-100"
                  : "border-cream-300 opacity-65 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt=""
                fill
                sizes="112px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {open && (
        <Lightbox
          images={lightboxImages}
          index={Math.min(active, images.length - 1)}
          onClose={() => setOpen(false)}
          onIndex={(next) => {
            setActive(next);
          }}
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
