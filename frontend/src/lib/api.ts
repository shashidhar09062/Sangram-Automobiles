import { fallbackCategories, fallbackGallery, fallbackProducts } from "./catalog";
import type { Category, GalleryItem, Product } from "./types";

export async function getProducts(): Promise<Product[]> {
  return fallbackProducts;
}

export async function getProduct(slug: string): Promise<Product | null> {
  return fallbackProducts.find((p) => p.slug === slug) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  return fallbackCategories;
}

export async function getGallery(): Promise<GalleryItem[]> {
  return fallbackGallery;
}