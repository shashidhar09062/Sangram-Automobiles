"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { adminFetch } from "@/lib/admin-api";
import type { Category, Product } from "@/lib/types";
import { CloseIcon, CheckIcon } from "@/components/icons";

type SpecForm = {
  label_en: string;
  label_mr: string;
  label_kn: string;
  value_en: string;
  value_mr: string;
  value_kn: string;
};

type ProductForm = {
  slug: string;
  category_id: number;
  name_en: string;
  name_mr: string;
  name_kn: string;
  short_description_en: string;
  short_description_mr: string;
  short_description_kn: string;
  description_en: string;
  description_mr: string;
  description_kn: string;
  applications_en: string;
  applications_mr: string;
  applications_kn: string;
  customization_en: string;
  customization_mr: string;
  customization_kn: string;
  quotation_only: boolean;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
  specs: SpecForm[];
};

function toForm(product: Product): ProductForm {
  return {
    slug: product.slug,
    category_id: product.category_id,
    name_en: product.name.en,
    name_mr: product.name.mr === product.name.en ? "" : product.name.mr,
    name_kn: product.name.kn === product.name.en ? "" : product.name.kn,
    short_description_en: product.short_description.en,
    short_description_mr:
      product.short_description.mr === product.short_description.en ? "" : product.short_description.mr,
    short_description_kn:
      product.short_description.kn === product.short_description.en ? "" : product.short_description.kn,
    description_en: product.description.en,
    description_mr: product.description.mr === product.description.en ? "" : product.description.mr,
    description_kn: product.description.kn === product.description.en ? "" : product.description.kn,
    applications_en: product.applications.en,
    applications_mr: product.applications.mr === product.applications.en ? "" : product.applications.mr,
    applications_kn: product.applications.kn === product.applications.en ? "" : product.applications.kn,
    customization_en: product.customization.en,
    customization_mr:
      product.customization.mr === product.customization.en ? "" : product.customization.mr,
    customization_kn:
      product.customization.kn === product.customization.en ? "" : product.customization.kn,
    quotation_only: product.quotation_only,
    featured: product.featured,
    is_active: product.is_active,
    sort_order: product.sort_order,
    specs: product.specs.map((spec) => ({
      label_en: spec.label.en,
      label_mr: spec.label.mr === spec.label.en ? "" : spec.label.mr,
      label_kn: spec.label.kn === spec.label.en ? "" : spec.label.kn,
      value_en: spec.value.en,
      value_mr: spec.value.mr === spec.value.en ? "" : spec.value.mr,
      value_kn: spec.value.kn === spec.value.en ? "" : spec.value.kn,
    })),
  };
}

function emptyForm(categoryId: number): ProductForm {
  return {
    slug: "",
    category_id: categoryId,
    name_en: "",
    name_mr: "",
    name_kn: "",
    short_description_en: "",
    short_description_mr: "",
    short_description_kn: "",
    description_en: "",
    description_mr: "",
    description_kn: "",
    applications_en: "",
    applications_mr: "",
    applications_kn: "",
    customization_en: "",
    customization_mr: "",
    customization_kn: "",
    quotation_only: true,
    featured: false,
    is_active: true,
    sort_order: 0,
    specs: [],
  };
}

const inputClass = "field";
const textareaClass = "field resize-y";

export function ProductManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [current, setCurrent] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Category form state
  const [catSlug, setCatSlug] = useState("");
  const [catEn, setCatEn] = useState("");
  const [catMr, setCatMr] = useState("");
  const [catKn, setCatKn] = useState("");
  const [catError, setCatError] = useState("");

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([
        adminFetch<{ items: Product[] }>("/products"),
        adminFetch<{ items: Category[] }>("/categories"),
      ]);
      setProducts(p.items);
      setCategories(c.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const categoryName = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.name.en])),
    [categories],
  );

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  function openCreate() {
    setError("");
    setCurrent(null);
    setForm(emptyForm(categories[0]?.id ?? 1));
    setMode("form");
  }

  function openEdit(product: Product) {
    setError("");
    setCurrent(product);
    setForm(toForm(product));
    setMode("form");
  }

  function setField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function saveProduct() {
    if (!form) return;
    setError("");
    if (!form.name_en.trim() || !form.slug.trim() || !form.short_description_en.trim() || !form.description_en.trim()) {
      setError("English name, slug, short description and description are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, category_id: Number(form.category_id), sort_order: Number(form.sort_order) || 0 };
      if (current) {
        const res = await adminFetch<{ item: Product }>(`/products/${current.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setCurrent(res.item);
        setForm(toForm(res.item));
        flash("Product saved.");
      } else {
        const res = await adminFetch<{ item: Product }>("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setCurrent(res.item);
        setForm(toForm(res.item));
        flash("Product created. You can now add photographs.");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(product: Product) {
    try {
      await adminFetch(`/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !product.is_active }),
      });
      await load();
      flash(product.is_active ? "Product disabled." : "Product enabled.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update product");
    }
  }

  async function toggleFeatured(product: Product) {
    try {
      await adminFetch(`/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({ featured: !product.featured }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update product");
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name.en}"? This also removes its photographs.`)) return;
    try {
      await adminFetch(`/products/${product.id}`, { method: "DELETE" });
      await load();
      flash("Product deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete product");
    }
  }

  async function refreshCurrent() {
    const res = await adminFetch<{ items: Product[] }>("/products");
    setProducts(res.items);
    if (current) {
      const updated = res.items.find((p) => p.id === current.id) ?? null;
      setCurrent(updated);
    }
  }

  async function uploadAndAddImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !current) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPEG, PNG or WebP images are allowed.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const uploaded = await adminFetch<{ url: string }>("/uploads", { method: "POST", body: fd });
      await adminFetch(`/products/${current.id}/images`, {
        method: "POST",
        body: JSON.stringify({
          url: uploaded.url,
          alt_en: `${current.name.en} — photograph`,
          sort_order: current.images.length,
        }),
      });
      await refreshCurrent();
      flash("Photograph added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload image");
    } finally {
      setUploading(false);
    }
  }

  async function makePrimary(imageId: number) {
    if (!current) return;
    try {
      await adminFetch(`/products/${current.id}/images/${imageId}`, {
        method: "PATCH",
        body: JSON.stringify({ is_primary: true }),
      });
      await refreshCurrent();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update image");
    }
  }

  async function deleteImage(imageId: number) {
    if (!current) return;
    if (!window.confirm("Remove this photograph?")) return;
    try {
      await adminFetch(`/products/${current.id}/images/${imageId}`, { method: "DELETE" });
      await refreshCurrent();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove image");
    }
  }

  async function addCategory() {
    setCatError("");
    if (!catSlug.trim() || !catEn.trim()) {
      setCatError("Slug and English name are required.");
      return;
    }
    try {
      await adminFetch("/categories", {
        method: "POST",
        body: JSON.stringify({
          slug: catSlug.trim().toLowerCase(),
          name_en: catEn.trim(),
          name_mr: catMr.trim(),
          name_kn: catKn.trim(),
        }),
      });
      setCatSlug("");
      setCatEn("");
      setCatMr("");
      setCatKn("");
      await load();
      flash("Category added.");
    } catch (err) {
      setCatError(err instanceof Error ? err.message : "Could not add category");
    }
  }

  async function toggleCategory(cat: Category) {
    try {
      await adminFetch(`/categories/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !cat.is_active }),
      });
      await load();
    } catch (err) {
      setCatError(err instanceof Error ? err.message : "Could not update category");
    }
  }

  async function deleteCategory(cat: Category) {
    if (!window.confirm(`Delete category "${cat.name.en}"?`)) return;
    try {
      await adminFetch(`/categories/${cat.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setCatError(err instanceof Error ? err.message : "Could not delete category");
    }
  }

  if (loading) return <p className="text-sm text-ink-500">Loading products…</p>;

  if (mode === "form" && form) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                setMode("list");
                setCurrent(null);
                setForm(null);
              }}
              className="text-[0.75rem] font-medium text-forest-700 hover:underline"
            >
              ← Back to products
            </button>
            <h2 className="mt-2 font-display text-3xl text-forest-950">
              {current ? `Edit: ${current.name.en}` : "New Product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={saveProduct}
            disabled={saving}
            className="rounded-sm bg-forest-900 px-5 py-2.5 text-[0.78rem] font-semibold text-cream-50 hover:bg-forest-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : current ? "Save Changes" : "Create Product"}
          </button>
        </div>

        {notice && (
          <p role="status" className="rounded-sm border border-forest-300 bg-forest-50 px-4 py-2.5 text-[0.8rem] text-forest-800">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-sm border border-[#b4453c]/25 bg-[#b4453c]/5 px-4 py-2.5 text-[0.8rem] text-[#8f322b]">
            {error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <section className="rounded-sm border border-cream-300 bg-white p-5 md:p-6">
              <h3 className="font-display text-xl text-forest-950">Basics</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="p-slug">Slug *</label>
                  <input id="p-slug" className={inputClass} value={form.slug} onChange={(e) => setField("slug", e.target.value)} placeholder="tractor-trolley" />
                </div>
                <div>
                  <label className="field-label" htmlFor="p-category">Category *</label>
                  <select id="p-category" className={inputClass} value={form.category_id} onChange={(e) => setField("category_id", Number(e.target.value))}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name.en}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="p-sort">Sort order</label>
                  <input id="p-sort" type="number" min={0} className={inputClass} value={form.sort_order} onChange={(e) => setField("sort_order", Number(e.target.value))} />
                </div>
                <div className="flex flex-wrap items-end gap-5 pb-2">
                  <label className="inline-flex items-center gap-2 text-[0.8rem] text-ink-700">
                    <input type="checkbox" checked={form.is_active} onChange={(e) => setField("is_active", e.target.checked)} /> Enabled
                  </label>
                  <label className="inline-flex items-center gap-2 text-[0.8rem] text-ink-700">
                    <input type="checkbox" checked={form.featured} onChange={(e) => setField("featured", e.target.checked)} /> Featured
                  </label>
                  <label className="inline-flex items-center gap-2 text-[0.8rem] text-ink-700">
                    <input type="checkbox" checked={form.quotation_only} onChange={(e) => setField("quotation_only", e.target.checked)} /> Quotation only
                  </label>
                </div>
              </div>
            </section>

            {(
              [
                ["name", "Product name", "input"],
                ["short_description", "Short description", "textarea"],
                ["description", "Full description", "textarea"],
                ["applications", "Applications (one per line)", "textarea"],
                ["customization", "Customisation note", "textarea"],
              ] as const
            ).map(([key, label, kind]) => (
              <section key={key} className="rounded-sm border border-cream-300 bg-white p-5 md:p-6">
                <h3 className="font-display text-xl text-forest-950">{label}</h3>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {(["en", "mr", "kn"] as const).map((lang) => {
                    const field = `${key}_${lang}` as keyof ProductForm;
                    const value = String(form[field] ?? "");
                    const id = `p-${key}-${lang}`;
                    return (
                      <div key={lang}>
                        <label htmlFor={id} className="field-label">
                          {lang === "en" ? "English" : lang === "mr" ? "मराठी" : "ಕನ್ನಡ"}
                          {lang === "en" && key !== "customization" && key !== "applications" ? " *" : ""}
                        </label>
                        {kind === "textarea" ? (
                          <textarea
                            id={id}
                            rows={key === "short_description" ? 3 : 4}
                            className={textareaClass}
                            value={value}
                            onChange={(e) => setField(field, e.target.value as never)}
                          />
                        ) : (
                          <input
                            id={id}
                            className={inputClass}
                            value={value}
                            onChange={(e) => setField(field, e.target.value as never)}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            <section className="rounded-sm border border-cream-300 bg-white p-5 md:p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl text-forest-950">Verified specifications</h3>
                <button
                  type="button"
                  onClick={() =>
                    setField("specs", [
                      ...form.specs,
                      { label_en: "", label_mr: "", label_kn: "", value_en: "", value_mr: "", value_kn: "" },
                    ])
                  }
                  className="rounded-sm border border-forest-900/20 px-3 py-1.5 text-[0.72rem] font-semibold text-forest-800 hover:border-forest-900"
                >
                  + Add row
                </button>
              </div>
              <p className="mt-1 text-[0.72rem] text-ink-400">
                Leave empty unless confirmed by the business. Specifications appear on the product page as entered.
              </p>
              {form.specs.length === 0 ? (
                <p className="mt-4 text-[0.78rem] text-ink-400">No specifications added — the website shows “confirmed on enquiry”.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {form.specs.map((spec, index) => (
                    <div key={index} className="rounded-sm border border-cream-300 bg-cream-50 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-ink-400">
                          Row {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setField("specs", form.specs.filter((_, i) => i !== index))}
                          className="text-[0.7rem] font-medium text-[#8f322b] hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {(["label", "value"] as const).flatMap((part) =>
                          (["en", "mr", "kn"] as const).map((lang) => {
                            const k = `${part}_${lang}` as keyof SpecForm;
                            return (
                              <input
                                key={k}
                                className="field !py-2 text-[0.78rem]"
                                placeholder={`${part === "label" ? "Label" : "Value"} (${lang.toUpperCase()})`}
                                value={spec[k]}
                                onChange={(e) => {
                                  const next = [...form.specs];
                                  next[index] = { ...next[index], [k]: e.target.value };
                                  setField("specs", next);
                                }}
                              />
                            );
                          }),
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-sm border border-cream-300 bg-white p-5 md:p-6">
              <h3 className="font-display text-xl text-forest-950">Photographs</h3>
              {!current ? (
                <p className="mt-3 text-[0.8rem] text-ink-500">
                  Save the product first, then upload photographs here.
                </p>
              ) : (
                <>
                  <label className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-sm border border-forest-900/25 px-4 py-2.5 text-[0.75rem] font-semibold text-forest-900 hover:border-forest-900">
                    {uploading ? "Uploading…" : "Upload photograph"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={uploadAndAddImage}
                      disabled={uploading}
                    />
                  </label>
                  <p className="mt-2 text-[0.68rem] text-ink-400">JPEG, PNG or WebP · up to 5 MB · converted to WebP.</p>
                  {current.images.length === 0 ? (
                    <p className="mt-4 text-[0.8rem] text-ink-400">No photographs yet.</p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {current.images.map((image) => (
                        <li key={image.id} className="flex items-center gap-3 rounded-sm border border-cream-300 p-2.5">
                          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-sm bg-cream-200">
                            <Image src={image.url} alt="" fill sizes="80px" className="object-cover" unoptimized={image.url.startsWith("https://")} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[0.72rem] text-ink-700">{image.alt.en || "No alt text"}</p>
                            {image.is_primary ? (
                              <span className="mt-1 inline-flex items-center gap-1 rounded-sm bg-forest-100 px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-forest-800">
                                <CheckIcon className="h-2.5 w-2.5" /> Primary
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => makePrimary(image.id)}
                                className="mt-1 text-[0.66rem] font-medium text-forest-700 hover:underline"
                              >
                                Make primary
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteImage(image.id)}
                            aria-label="Remove photograph"
                            className="rounded-sm border border-cream-300 p-1.5 text-ink-500 hover:border-[#b4453c]/40 hover:text-[#8f322b]"
                          >
                            <CloseIcon className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </section>

            <section className="rounded-sm border border-cream-300 bg-white p-5 md:p-6">
              <h3 className="font-display text-xl text-forest-950">Categories</h3>
              {catError && <p className="mt-2 text-[0.75rem] text-[#8f322b]">{catError}</p>}
              <ul className="mt-3 space-y-2">
                {categories.map((cat) => (
                  <li key={cat.id} className="flex items-center justify-between gap-2 rounded-sm border border-cream-300 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-[0.78rem] font-medium text-ink-900">{cat.name.en}</p>
                      <p className="text-[0.65rem] text-ink-400">{cat.slug}{cat.is_active ? "" : " · disabled"}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-[0.66rem]">
                      <button type="button" onClick={() => toggleCategory(cat)} className="text-forest-700 hover:underline">
                        {cat.is_active ? "Disable" : "Enable"}
                      </button>
                      <button type="button" onClick={() => deleteCategory(cat)} className="text-[#8f322b] hover:underline">
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-2 border-t border-cream-300 pt-4">
                <input className="field !py-2 text-[0.78rem]" placeholder="slug (e.g. seed-drills)" value={catSlug} onChange={(e) => setCatSlug(e.target.value)} />
                <input className="field !py-2 text-[0.78rem]" placeholder="Name (English) *" value={catEn} onChange={(e) => setCatEn(e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <input className="field !py-2 text-[0.78rem]" placeholder="नाव (मराठी)" value={catMr} onChange={(e) => setCatMr(e.target.value)} />
                  <input className="field !py-2 text-[0.78rem]" placeholder="ಹೆಸರು (ಕನ್ನಡ)" value={catKn} onChange={(e) => setCatKn(e.target.value)} />
                </div>
                <button type="button" onClick={addCategory} className="rounded-sm bg-forest-900 px-4 py-2 text-[0.72rem] font-semibold text-cream-50 hover:bg-forest-800">
                  Add category
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl text-forest-950">Products</h2>
          <p className="mt-1 text-[0.82rem] text-ink-500">{products.length} products · manage catalogue, photographs and categories.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-sm bg-forest-900 px-5 py-2.5 text-[0.78rem] font-semibold text-cream-50 hover:bg-forest-800"
        >
          + Add product
        </button>
      </div>

      {notice && (
        <p role="status" className="rounded-sm border border-forest-300 bg-forest-50 px-4 py-2.5 text-[0.8rem] text-forest-800">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-sm border border-[#b4453c]/25 bg-[#b4453c]/5 px-4 py-2.5 text-[0.8rem] text-[#8f322b]">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-sm border border-cream-300 bg-white">
        <div className="hidden grid-cols-[3fr_1.2fr_1fr_1fr_1.4fr] gap-3 border-b border-cream-300 bg-cream-100 px-4 py-3 text-[0.65rem] font-semibold uppercase tracking-wider text-ink-400 md:grid">
          <span>Product</span>
          <span>Category</span>
          <span>Flags</span>
          <span>Images</span>
          <span className="text-right">Actions</span>
        </div>
        <ul className="divide-y divide-cream-300">
          {products.map((product) => (
            <li key={product.id} className="grid gap-3 px-4 py-4 md:grid-cols-[3fr_1.2fr_1fr_1fr_1.4fr] md:items-center">
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-sm bg-cream-200">
                  {product.primary_image && (
                    <Image src={product.primary_image} alt="" fill sizes="64px" className="object-cover" unoptimized={product.primary_image.startsWith("https://")} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[0.85rem] font-semibold text-ink-900">{product.name.en}</p>
                  <p className="truncate text-[0.68rem] text-ink-400">/{product.slug}</p>
                </div>
              </div>
              <span className="text-[0.75rem] text-ink-700">{categoryName[product.category_id] ?? product.category?.name.en}</span>
              <div className="flex flex-wrap gap-1.5">
                <span className={`rounded-sm px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase ${product.is_active ? "bg-forest-100 text-forest-800" : "bg-cream-200 text-ink-500"}`}>
                  {product.is_active ? "Active" : "Disabled"}
                </span>
                {product.featured && (
                  <span className="rounded-sm bg-brass-300/40 px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase text-brass-600">Featured</span>
                )}
              </div>
              <span className="text-[0.75rem] text-ink-500">{product.images.length} photo{product.images.length === 1 ? "" : "s"}</span>
              <div className="flex flex-wrap items-center gap-2 text-[0.7rem] font-medium md:justify-end">
                <button type="button" onClick={() => openEdit(product)} className="rounded-sm border border-forest-900/20 px-2.5 py-1.5 text-forest-800 hover:border-forest-900">Edit</button>
                <button type="button" onClick={() => toggleFeatured(product)} className="rounded-sm border border-cream-300 px-2.5 py-1.5 text-ink-700 hover:border-forest-900/30">{product.featured ? "Unfeature" : "Feature"}</button>
                <button type="button" onClick={() => toggleActive(product)} className="rounded-sm border border-cream-300 px-2.5 py-1.5 text-ink-700 hover:border-forest-900/30">{product.is_active ? "Disable" : "Enable"}</button>
                <button type="button" onClick={() => deleteProduct(product)} className="rounded-sm border border-cream-300 px-2.5 py-1.5 text-[#8f322b] hover:border-[#b4453c]/40">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
