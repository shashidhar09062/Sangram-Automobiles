"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import type { Enquiry } from "@/lib/types";
import { CloseIcon, PhoneIcon, MailIcon, MapPinIcon } from "@/components/icons";

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
};

const STATUS_STYLES: Record<string, string> = {
  new: "bg-brass-300/40 text-brass-600",
  contacted: "bg-forest-100 text-forest-800",
  quoted: "bg-forest-700 text-cream-50",
  closed: "bg-cream-200 text-ink-500",
};

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function EnquiryManager() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (q: string, status: string) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (q.trim()) params.set("q", q.trim());
      params.set("limit", "100");
      const res = await adminFetch<{ items: Enquiry[]; total: number }>(
        `/enquiries?${params.toString()}`,
      );
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load enquiries");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => load(query, statusFilter), 300);
    return () => window.clearTimeout(timer);
  }, [query, statusFilter, load]);

  const openEnquiry = useCallback(async (id: number) => {
    setError("");
    try {
      const res = await adminFetch<{ item: Enquiry }>(`/enquiries/${id}`);
      setSelected(res.item);
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load enquiry");
    }
  }, []);

  async function updateStatus(status: string) {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      const res = await adminFetch<{ item: Enquiry }>(`/enquiries/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setSelected(res.item);
      await load(query, statusFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setBusy(false);
    }
  }

  async function addNote() {
    if (!selected || !note.trim()) return;
    setBusy(true);
    setError("");
    try {
      await adminFetch(`/enquiries/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ note: note.trim() }),
      });
      setNote("");
      await openEnquiry(selected.id);
      await load(query, statusFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add note");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-forest-950">Customer Enquiries</h2>
        <p className="mt-1 text-[0.82rem] text-ink-500">
          {total} enquir{total === 1 ? "y" : "ies"} · search, update status and keep internal notes.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone, city, reference, product…"
          className="field sm:max-w-md"
          aria-label="Search enquiries"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter enquiries by status">
          {["", "new", "contacted", "quoted", "closed"].map((status) => (
            <button
              key={status || "all"}
              type="button"
              onClick={() => setStatusFilter(status)}
              aria-pressed={statusFilter === status}
              className={`rounded-sm border px-3 py-2 text-[0.72rem] font-semibold transition-colors ${
                statusFilter === status
                  ? "border-forest-900 bg-forest-900 text-cream-50"
                  : "border-cream-300 bg-white text-ink-700 hover:border-forest-900/40"
              }`}
            >
              {status ? STATUS_LABELS[status] : "All"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-sm border border-[#b4453c]/25 bg-[#b4453c]/5 px-4 py-2.5 text-[0.8rem] text-[#8f322b]">
          {error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="overflow-hidden rounded-sm border border-cream-300 bg-white">
          {loading ? (
            <p className="p-6 text-sm text-ink-500">Loading enquiries…</p>
          ) : items.length === 0 ? (
            <p className="p-10 text-center text-sm text-ink-500">No enquiries found.</p>
          ) : (
            <ul className="divide-y divide-cream-300">
              {items.map((enquiry) => (
                <li key={enquiry.id}>
                  <button
                    type="button"
                    onClick={() => openEnquiry(enquiry.id)}
                    className={`flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors hover:bg-cream-100 ${
                      selected?.id === enquiry.id ? "bg-forest-50" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[0.85rem] font-semibold text-ink-900">{enquiry.name}</span>
                      <span className={`rounded-sm px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider ${STATUS_STYLES[enquiry.status] ?? ""}`}>
                        {STATUS_LABELS[enquiry.status] ?? enquiry.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.72rem] text-ink-500">
                      <span>{enquiry.phone}</span>
                      <span>{enquiry.product_name || "General enquiry"}</span>
                      <span>{enquiry.city}, {enquiry.state}</span>
                      <span className="ml-auto text-ink-400">{enquiry.reference}</span>
                    </div>
                    <p className="line-clamp-1 text-[0.72rem] text-ink-400">{enquiry.message}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-sm border border-cream-300 bg-white p-5 md:p-6">
          {!selected ? (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
              <p className="font-display text-xl text-forest-950">Select an enquiry</p>
              <p className="mt-2 max-w-xs text-[0.8rem] text-ink-500">
                Open a row to view the full message, update its status and add internal notes.
              </p>
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-forest-600">
                    {selected.reference}
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-forest-950">{selected.name}</h3>
                  <p className="mt-0.5 text-[0.72rem] text-ink-400">{formatDate(selected.created_at)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close enquiry details"
                  className="rounded-sm border border-cream-300 p-1.5 text-ink-500 hover:border-forest-900/30"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2 rounded-sm bg-cream-50 p-3.5 text-[0.8rem] text-ink-700">
                <a href={`tel:${selected.phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 hover:text-forest-800">
                  <PhoneIcon className="h-3.5 w-3.5 text-forest-600" /> {selected.phone}
                </a>
                {selected.email && (
                  <a href={`mailto:${selected.email}`} className="flex items-center gap-2.5 break-all hover:text-forest-800">
                    <MailIcon className="h-3.5 w-3.5 shrink-0 text-forest-600" /> {selected.email}
                  </a>
                )}
                <p className="flex items-center gap-2.5">
                  <MapPinIcon className="h-3.5 w-3.5 text-forest-600" /> {selected.city}, {selected.state}
                </p>
                <p className="border-t border-cream-300 pt-2 text-[0.76rem] text-ink-500">
                  Product: <span className="font-medium text-ink-900">{selected.product_name || "General enquiry"}</span>
                  {selected.quantity ? ` · Quantity: ${selected.quantity}` : ""}
                </p>
              </div>

              <div className="mt-4">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-400">Message</p>
                <p className="mt-1.5 whitespace-pre-line text-[0.84rem] leading-relaxed text-ink-700">
                  {selected.message}
                </p>
              </div>

              <div className="mt-5 border-t border-cream-300 pt-4">
                <label htmlFor="enq-status" className="field-label">Status</label>
                <select
                  id="enq-status"
                  className="field"
                  value={selected.status}
                  disabled={busy}
                  onChange={(e) => updateStatus(e.target.value)}
                >
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="mt-5 border-t border-cream-300 pt-4">
                <label htmlFor="enq-note" className="field-label">Internal note</label>
                <textarea
                  id="enq-note"
                  rows={2}
                  className="field resize-y"
                  placeholder="Add a note about this enquiry…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <button
                  type="button"
                  onClick={addNote}
                  disabled={busy || !note.trim()}
                  className="mt-2 rounded-sm bg-forest-900 px-4 py-2 text-[0.72rem] font-semibold text-cream-50 hover:bg-forest-800 disabled:opacity-50"
                >
                  Add note
                </button>

                {selected.notes && selected.notes.length > 0 && (
                  <ul className="mt-4 space-y-2.5">
                    {selected.notes.map((entry) => (
                      <li key={entry.id} className="rounded-sm border border-cream-300 bg-cream-50 px-3 py-2.5">
                        <div className="flex items-center justify-between gap-2 text-[0.62rem] uppercase tracking-wider text-ink-400">
                          <span>{entry.kind === "status" ? "Status update" : "Note"}</span>
                          <span>{formatDate(entry.created_at)}</span>
                        </div>
                        <p className="mt-1 text-[0.78rem] text-ink-700">{entry.note}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
