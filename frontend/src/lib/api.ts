import { fallbackCategories, fallbackGallery, fallbackProducts } from "./catalog";
import type { Category, GalleryItem, Product } from "./types";

const API_BASE = process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000";

async function getJson<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getProducts(): Promise<Product[]> {
  const data = await getJson<{ items: Product[] }>("/api/v1/products");
  return data?.items?.length ? data.items : fallbackProducts;
}

export async function getProduct(slug: string): Promise<Product | null> {
  const data = await getJson<{ item: Product }>(`/api/v1/products/${encodeURIComponent(slug)}`);
  if (data?.item) return data.item;
  return fallbackProducts.find((p) => p.slug === slug) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  const data = await getJson<{ items: Category[] }>("/api/v1/categories");
  return data?.items?.length ? data.items : fallbackCategories;
}

export async function getGallery(): Promise<GalleryItem[]> {
  const data = await getJson<{ items: GalleryItem[] }>("/api/v1/gallery");
  return data?.items?.length ? data.items : fallbackGallery;
}
