"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./product-card";
import { SearchIcon, CloseIcon } from "./icons";

export function ProductsExplorer({
  products,
  categories,
  locale,
  labels,
}: {
  products: Product[];
  categories: Category[];
  locale: Locale;
  labels: {
    all: string;
    searchPlaceholder: string;
    searchLabel: string;
    filterLabel: string;
    noResults: string;
    noResultsBody: string;
    clearFilters: string;
    resultsCount: string;
    viewProduct: string;
    requestQuote: string;
    quotationOnly: string;
  };
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory = category === "all" || product.category?.slug === category;
      if (!inCategory) return false;
      if (!q) return true;
      const haystack = [
        product.name[locale],
        product.name.en,
        product.name.mr,
        product.name.kn,
        product.short_description[locale],
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, category, query, locale]);

  const hasFilters = query.trim().length > 0 || category !== "all";

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label={labels.filterLabel}
        >
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className={`shrink-0 rounded-sm border px-4 py-2.5 text-[0.75rem] font-semibold transition-colors ${
              category === "all"
                ? "border-forest-900 bg-forest-900 text-cream-50"
                : "border-cream-300 bg-white text-ink-700 hover:border-forest-900/40"
            }`}
          >
            {labels.all}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              aria-pressed={category === cat.slug}
              className={`shrink-0 rounded-sm border px-4 py-2.5 text-[0.75rem] font-semibold transition-colors ${
                category === cat.slug
                  ? "border-forest-900 bg-forest-900 text-cream-50"
                  : "border-cream-300 bg-white text-ink-700 hover:border-forest-900/40"
              }`}
            >
              {cat.name[locale]}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="product-search" className="sr-only">
            {labels.searchLabel}
          </label>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.searchPlaceholder}
            className="field !pl-10 pr-10"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={labels.clearFilters}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-forest-900"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-[0.72rem] uppercase tracking-[0.14em] text-ink-400">
          {filtered.length} {labels.resultsCount}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="text-[0.72rem] font-medium text-forest-700 underline decoration-cream-300 underline-offset-4 hover:text-forest-900"
          >
            {labels.clearFilters}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-sm border border-dashed border-cream-300 bg-white px-6 py-20 text-center">
          <p className="font-display text-2xl text-forest-950">{labels.noResults}</p>
          <p className="mt-2 text-sm text-ink-500">{labels.noResultsBody}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-6 inline-flex items-center justify-center rounded-sm bg-forest-900 px-5 py-3 text-[0.78rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800"
          >
            {labels.clearFilters}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filtered.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              locale={locale}
              labels={{
                viewProduct: labels.viewProduct,
                requestQuote: labels.requestQuote,
                quotationOnly: labels.quotationOnly,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
