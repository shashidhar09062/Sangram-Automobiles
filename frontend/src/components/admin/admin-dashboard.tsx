"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { adminFetch } from "@/lib/admin-api";
import type { Overview } from "@/lib/types";
import { Logo } from "@/components/logo";
import { useAdminGuard } from "./admin-login";
import { ProductManager } from "./product-manager";
import { EnquiryManager } from "./enquiry-manager";
import { GalleryManager } from "./gallery-manager";

type Tab = "overview" | "products" | "enquiries" | "gallery";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "enquiries", label: "Enquiries" },
  { id: "gallery", label: "Gallery" },
];

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
};

function OverviewPanel({ refreshKey }: { refreshKey: number }) {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await adminFetch<Overview>("/overview");
      setData(res);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load overview");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load, refreshKey]);

  if (error) return <p className="text-sm text-[#8f322b]">{error}</p>;
  if (!data) return <p className="text-sm text-ink-500">Loading dashboard…</p>;

  const cards = [
    { label: "Total products", value: data.total_products, note: `${data.active_products} active` },
    { label: "Total enquiries", value: data.total_enquiries, note: "All time" },
    { label: "Pending enquiries", value: data.pending_enquiries, note: "Status: New" },
    { label: "Gallery photographs", value: data.total_gallery, note: "Total uploaded" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-forest-950">Overview</h2>
        <p className="mt-1 text-[0.82rem] text-ink-500">
          A quick summary of the catalogue and customer enquiries.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-sm border border-cream-300 bg-white p-5">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-400">{card.label}</p>
            <p className="mt-2 font-display text-4xl text-forest-950">{card.value}</p>
            <p className="mt-1 text-[0.7rem] text-ink-400">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {(["new", "contacted", "quoted", "closed"] as const).map((status) => (
          <div key={status} className="flex items-center justify-between rounded-sm border border-cream-300 bg-cream-50 px-4 py-3">
            <span className="text-[0.75rem] font-medium text-ink-700">{STATUS_LABELS[status]}</span>
            <span className="font-display text-xl text-forest-950">{data.enquiries_by_status[status]}</span>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-sm border border-cream-300 bg-white">
        <div className="flex items-center justify-between border-b border-cream-300 px-4 py-3">
          <h3 className="font-display text-xl text-forest-950">Recent enquiries</h3>
        </div>
        {data.recent_enquiries.length === 0 ? (
          <p className="p-6 text-sm text-ink-500">No enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-cream-300">
            {data.recent_enquiries.map((enquiry) => (
              <li key={enquiry.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-[0.78rem]">
                <span className="font-semibold text-ink-900">{enquiry.name}</span>
                <span className="text-ink-500">{enquiry.phone}</span>
                <span className="text-ink-500">{enquiry.product_name || "General enquiry"}</span>
                <span className="ml-auto rounded-sm bg-cream-100 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wider text-ink-500">
                  {STATUS_LABELS[enquiry.status] ?? enquiry.status}
                </span>
                <span className="w-full text-[0.66rem] text-ink-400 sm:w-auto">
                  {new Date(enquiry.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function AdminDashboard({ locale }: { locale: Locale }) {
  const { user, checking } = useAdminGuard(locale);
  const [tab, setTab] = useState<Tab>("overview");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/v1/admin/auth/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      /* ignore network errors and still return to login */
    }
    window.location.replace(`/${locale}/admin/login`);
  }

  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-100">
        <div className="flex items-center gap-3 text-sm text-ink-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-forest-200 border-t-forest-700" />
          Checking your session…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="border-b border-cream-300 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Logo locale={locale} compact />
            <span className="rounded-sm bg-forest-100 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-forest-800">
              Admin
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[0.75rem]">
            <span className="hidden text-ink-500 sm:inline">
              Signed in as <span className="font-medium text-ink-900">{user.name}</span>
            </span>
            <Link
              href={`/${locale}`}
              className="rounded-sm border border-cream-300 px-3 py-2 font-medium text-ink-700 hover:border-forest-900/30"
            >
              View website
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="rounded-sm bg-forest-900 px-3.5 py-2 font-semibold text-cream-50 hover:bg-forest-800 disabled:opacity-60"
            >
              {loggingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setRefreshKey((n) => n + 1);
                }}
                aria-current={tab === item.id ? "page" : undefined}
                className={`shrink-0 border-b-2 px-4 py-3 text-[0.8rem] font-semibold transition-colors ${
                  tab === item.id
                    ? "border-brass-500 text-forest-950"
                    : "border-transparent text-ink-500 hover:text-forest-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {tab === "overview" && <OverviewPanel refreshKey={refreshKey} />}
        {tab === "products" && <ProductManager />}
        {tab === "enquiries" && <EnquiryManager />}
        {tab === "gallery" && <GalleryManager />}
      </main>
    </div>
  );
}
