"use client";

import Image from "next/image";
import { useCallback, useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./icons";

export interface LightboxImage {
  url: string;
  alt: string;
}

export function Lightbox({
  images,
  index,
  onClose,
  onIndex,
  labels,
}: {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onIndex: (next: number) => void;
  labels: { prev: string; next: string; close: string; hint: string };
}) {
  const goPrev = useCallback(() => {
    onIndex((index - 1 + images.length) % images.length);
  }, [index, images.length, onIndex]);
  const goNext = useCallback(() => {
    onIndex((index + 1) % images.length);
  }, [index, images.length, onIndex]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [goPrev, goNext, onClose]);

  const current = images[index];
  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.alt}
      className="fixed inset-0 z-[80] flex flex-col bg-forest-950/97 text-cream-50"
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-5 py-4 sm:px-8">
        <p className="text-[0.72rem] font-medium tracking-[0.14em] text-forest-200">
          {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 text-cream-50 transition-colors hover:border-white/60"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <div
        className="relative mx-auto flex min-h-0 w-full flex-1 items-center justify-center px-4 pb-2 sm:px-16"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={goPrev}
          aria-label={labels.prev}
          className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-forest-950/60 text-cream-50 transition-colors hover:border-white/60 sm:left-5"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>

        <div className="relative h-full max-h-[76vh] w-full max-w-5xl">
          <Image
            src={current.url}
            alt={current.alt}
            fill
            sizes="100vw"
            className="object-contain"
            priority
          />
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label={labels.next}
          className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-forest-950/60 text-cream-50 transition-colors hover:border-white/60 sm:right-5"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="px-6 pb-5 pt-2 text-center">
        <p className="mx-auto max-w-2xl text-[0.8rem] text-forest-100/90">{current.alt}</p>
        <p className="mt-1.5 text-[0.66rem] tracking-[0.06em] text-forest-300/80">{labels.hint}</p>
      </div>
    </div>
  );
}
