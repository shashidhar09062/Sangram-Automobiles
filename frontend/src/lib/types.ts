import type { Locale } from "@/i18n/config";

export type Localized = Record<Locale, string>;

export interface Category {
  id: number;
  slug: string;
  name: Localized;
  sort_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: number;
  url: string;
  alt: Localized;
  sort_order: number;
  is_primary: boolean;
}

export interface Spec {
  label: Localized;
  value: Localized;
}

export interface Product {
  id: number;
  slug: string;
  category_id: number;
  category: Category | null;
  name: Localized;
  short_description: Localized;
  description: Localized;
  applications: Localized;
  customization: Localized;
  specs: Spec[];
  quotation_only: boolean;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
  images: ProductImage[];
  primary_image: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface GalleryItem {
  id: number;
  url: string;
  alt: Localized;
  category: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string | null;
}

export interface EnquiryResult {
  id: number;
  reference: string;
  duplicate: boolean;
  created_at: string;
}

export interface Enquiry {
  id: number;
  reference: string;
  name: string;
  phone: string;
  email: string;
  state: string;
  city: string;
  product_id: number | null;
  product_name: string;
  quantity: number | null;
  message: string;
  status: "new" | "contacted" | "quoted" | "closed";
  source: string;
  created_at: string;
  updated_at: string;
  notes?: EnquiryNote[];
}

export interface EnquiryNote {
  id: number;
  kind: string;
  note: string;
  created_at: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
}

export interface Overview {
  total_products: number;
  active_products: number;
  total_enquiries: number;
  pending_enquiries: number;
  enquiries_by_status: Record<"new" | "contacted" | "quoted" | "closed", number>;
  total_gallery: number;
  recent_enquiries: Enquiry[];
}
