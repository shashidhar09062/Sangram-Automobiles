"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { adminFetch } from "@/lib/admin-api";
import type { Category, GalleryItem } from "@/lib/types";

export function GalleryManager() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [altEn, setAltEn] = useState("");
  const [category, setCategory] = useState("trolleys-trailers");
  const [editId, setEditId] = useState<number | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [editCategory, setEditCategory] = useState("");

  const load = useCallback(async () => {
    try {
      const [g, c] = await Promise.all([
        adminFetch<{ items: GalleryItem[] }>("/gallery"),
        adminFetch<{ items: Category[] }>("/categories"),
      ]);
      setItems(g.items);
      setCategories(c.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load gallery");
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

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!altEn.trim()) {
      setError("Please enter a short description (alt text) before uploading.");
      return;
    }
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
      await adminFetch("/gallery", {
        method: "POST",
        body: JSON.stringify({
          url: uploaded.url,
          alt_en: altEn.trim(),
          category,
          sort_order: items.length + 1,
          is_active: true,
        }),
      });
      setAltEn("");
      await load();
      flash("Gallery photograph added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload image");
    } finally {
      setUploading(false);
    }
  }

  async function toggleActive(item: GalleryItem) {
    try {
      await adminFetch(`/gallery/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !item.is_active }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update image");
    }
  }

  async function deleteItem(item: GalleryItem) {
    if (!window.confirm("Delete this gallery photograph?")) return;
    try {
      await adminFetch(`/gallery/${item.id}`, { method: "DELETE" });
      await load();
      flash("Gallery photograph deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete image");
    }
  }

  function startEdit(item: GalleryItem) {
    setEditId(item.id);
    setEditAlt(item.alt.en);
    setEditCategory(item.category);
  }

  async function saveEdit(id: number) {
    if (!editAlt.trim()) {
      setError("Alt text is required.");
      return;
    }
    try {
      await adminFetch(`/gallery/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ alt_en: editAlt.trim(), category: editCategory }),
      });
      setEditId(null);
      await load();
      flash("Gallery photograph updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update image");
    }
  }

  if (loading) return <p className="text-sm text-ink-500">Loading gallery…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-forest-950">Gallery</h2>
        <p className="mt-1 text-[0.82rem] text-ink-500">
          {items.length} photographs · upload, describe, categorise, enable or disable.
        </p>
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

      <section className="rounded-sm border border-cream-300 bg-white p-5 md:p-6">
        <h3 className="font-display text-xl text-forest-950">Add a photograph</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-[1.4fr_0.9fr_auto] md:items-end">
          <div>
            <label htmlFor="g-alt" className="field-label">Description (alt text) *</label>
            <input
              id="g-alt"
              className="field"
              placeholder="e.g. Orange Sangram tractor trolley, side view"
              value={altEn}
              onChange={(e) => setAltEn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="g-cat" className="field-label">Category</label>
            <select id="g-cat" className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>{cat.name.en}</option>
              ))}
            </select>
          </div>
          <label className={`inline-flex cursor-pointer items-center justify-center rounded-sm border border-forest-900/25 px-5 py-3 text-[0.76rem] font-semibold text-forest-900 hover:border-forest-900 ${uploading ? "opacity-60" : ""}`}>
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={uploadImage}
              disabled={uploading}
            />
          </label>
        </div>
        <p className="mt-2 text-[0.68rem] text-ink-400">JPEG, PNG or WebP · up to 5 MB · converted to WebP on upload.</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.id} className={`overflow-hidden rounded-sm border bg-white ${item.is_active ? "border-cream-300" : "border-cream-300 opacity-60"}`}>
            <div className="relative aspect-[4/3] bg-cream-200">
              <Image
                src={item.url}
                alt={item.alt.en}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover"
                unoptimized={item.url.startsWith("https://")}
              />
              {!item.is_active && (
                <span className="absolute left-2 top-2 rounded-sm bg-cream-200 px-2 py-0.5 text-[0.6rem] font-semibold uppercase text-ink-500">
                  Hidden
                </span>
              )}
            </div>
            <div className="p-3.5">
              {editId === item.id ? (
                <div className="space-y-2">
                  <input className="field !py-2 text-[0.78rem]" value={editAlt} onChange={(e) => setEditAlt(e.target.value)} aria-label="Alt text" />
                  <select className="field !py-2 text-[0.78rem]" value={editCategory} onChange={(e) => setEditCategory(e.target.value)} aria-label="Category">
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>{cat.name.en}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => saveEdit(item.id)} className="rounded-sm bg-forest-900 px-3 py-1.5 text-[0.7rem] font-semibold text-cream-50">Save</button>
                    <button type="button" onClick={() => setEditId(null)} className="rounded-sm border border-cream-300 px-3 py-1.5 text-[0.7rem] font-medium text-ink-700">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="line-clamp-2 text-[0.78rem] text-ink-700">{item.alt.en}</p>
                  <p className="mt-1 text-[0.65rem] text-ink-400">{item.category} · #{item.sort_order}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[0.68rem] font-medium">
                    <button type="button" onClick={() => startEdit(item)} className="rounded-sm border border-forest-900/20 px-2.5 py-1.5 text-forest-800 hover:border-forest-900">Edit</button>
                    <button type="button" onClick={() => toggleActive(item)} className="rounded-sm border border-cream-300 px-2.5 py-1.5 text-ink-700 hover:border-forest-900/30">{item.is_active ? "Disable" : "Enable"}</button>
                    <button type="button" onClick={() => deleteItem(item)} className="rounded-sm border border-cream-300 px-2.5 py-1.5 text-[#8f322b] hover:border-[#b4453c]/40">Delete</button>
                  </div>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
