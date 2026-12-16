"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { localePath, type Dictionary } from "@/i18n";
import { INDIAN_STATES } from "@/lib/states";
import { siteConfig, whatsappLink } from "@/lib/site";
import type { EnquiryResult } from "@/lib/types";
import { ArrowRightIcon, CheckIcon, WhatsAppIcon } from "./icons";

type ProductOption = { slug: string; name: string };
type Labels = Dictionary["quotePage"];
type Errors = Partial<Record<"name" | "phone" | "email" | "state" | "city" | "message" | "quantity", string>>;

const initialForm = {
  name: "",
  phone: "",
  email: "",
  state: "",
  city: "",
  product_slug: "",
  quantity: "",
  message: "",
  website: "",
};

export function EnquiryForm({
  products,
  labels,
  whatsapp,
  privacyHref,
}: {
  products: ProductOption[];
  labels: Labels;
  whatsapp: Dictionary["whatsapp"];
  privacyHref: string;
}) {
  const searchParams = useSearchParams();
  const [form, setForm] = useState(() => {
    const fromQuery = searchParams.get("product");
    const valid = fromQuery && products.some((p) => p.slug === fromQuery) ? fromQuery : "";
    return { ...initialForm, product_slug: valid };
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState<{ reference: string; name: string; productName: string } | null>(null);

  function update(field: keyof typeof initialForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field !== "website" && errors[field as keyof Errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function validate(): Errors {
    const next: Errors = {};
    const v = labels.validation;
    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const city = form.city.trim();
    const message = form.message.trim();

    if (!name) next.name = v.nameRequired;
    else if (name.length < 2) next.name = v.nameShort;

    const digits = phone.replace(/\D/g, "");
    if (!phone) next.phone = v.phoneRequired;
    else if (!/^\+?[0-9][0-9\s\-]{8,18}$/.test(phone) || digits.length < 10 || digits.length > 13)
      next.phone = v.phoneInvalid;

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = v.emailInvalid;

    if (!form.state) next.state = v.stateRequired;

    if (!city) next.city = v.cityRequired;
    else if (city.length < 2) next.city = v.cityShort;

    if (!message) next.message = v.messageRequired;
    else if (message.length < 5) next.message = v.messageShort;

    if (form.quantity) {
      const qty = Number(form.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 10000) {
        next.quantity = labels.fields.quantity;
      }
    }
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    if (form.website.trim()) return; // honeypot — silently drop bots
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setServerError(labels.validation.fixErrors);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim() || null,
          state: form.state,
          city: form.city.trim(),
          product_slug: form.product_slug || null,
          quantity: form.quantity ? Number(form.quantity) : null,
          message: form.message.trim(),
          website: "",
        }),
      });
      if (res.status === 429) {
        setServerError(labels.validation.rateLimited);
        return;
      }
      if (!res.ok) {
        setServerError(labels.validation.submitError);
        return;
      }
      const data = (await res.json()) as EnquiryResult;
      if (!data || !data.reference) {
        setServerError(labels.validation.submitError);
        return;
      }
      const productName = products.find((p) => p.slug === form.product_slug)?.name ?? "";
      setResult({ reference: data.reference, name: form.name.trim(), productName });
      setForm(initialForm);
      setErrors({});
    } catch {
      setServerError(labels.validation.submitError);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const waMessage = `${whatsapp.quotePrefix} ${result.reference}${result.name ? ` — ${result.name}` : ""}${
      result.productName ? ` · ${result.productName}` : ""
    }.`;
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-sm border border-cream-300 bg-white p-7 md:p-10"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-100 text-forest-700">
          <CheckIcon className="h-6 w-6" />
        </span>
        <h2 className="mt-5 font-display text-3xl text-forest-950">{labels.successTitle}</h2>
        <p className="mt-3 max-w-xl text-[0.92rem] leading-relaxed text-ink-500">
          {labels.successBody}
        </p>
        <div className="mt-6 inline-flex flex-col rounded-sm border border-brass-400/60 bg-cream-100 px-5 py-4">
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-forest-600">
            {labels.referenceLabel}
          </span>
          <span className="mt-1 font-display text-2xl tracking-wide text-forest-950">
            {result.reference}
          </span>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappLink(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-forest-900 px-6 py-3.5 text-[0.8125rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {labels.successWhatsapp}
          </a>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="inline-flex items-center justify-center gap-2.5 rounded-sm border border-forest-900/25 px-6 py-3.5 text-[0.8125rem] font-semibold text-forest-900 transition-colors hover:border-forest-900"
          >
            {labels.successNew}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-sm border border-cream-300 bg-white p-6 md:p-9"
      aria-label={labels.formTitle}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl text-forest-950">{labels.formTitle}</h2>
        <span className="text-[0.68rem] text-ink-400">{labels.formSub}</span>
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="field-label">
            {labels.fields.name} *
          </label>
          <input
            id="enq-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "enq-name-error" : undefined}
            className="field"
            placeholder={labels.placeholders.name}
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />
          {errors.name && (
            <p id="enq-name-error" className="error-text">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-phone" className="field-label">
            {labels.fields.phone} *
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "enq-phone-error" : undefined}
            className="field"
            placeholder={labels.placeholders.phone}
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
          {errors.phone && (
            <p id="enq-phone-error" className="error-text">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-email" className="field-label">
            {labels.fields.email}{" "}
            <span className="font-normal text-ink-400">{labels.fields.emailOptional}</span>
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "enq-email-error" : undefined}
            className="field"
            placeholder={labels.placeholders.email}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
          {errors.email && (
            <p id="enq-email-error" className="error-text">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-state" className="field-label">
            {labels.fields.state} *
          </label>
          <select
            id="enq-state"
            name="state"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.state)}
            aria-describedby={errors.state ? "enq-state-error" : undefined}
            className="field"
            value={form.state}
            onChange={(e) => update("state", e.target.value)}
          >
            <option value="">{labels.fields.statePlaceholder}</option>
            {INDIAN_STATES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
          {errors.state && (
            <p id="enq-state-error" className="error-text">
              {errors.state}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-city" className="field-label">
            {labels.fields.city} *
          </label>
          <input
            id="enq-city"
            name="city"
            type="text"
            autoComplete="address-level2"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? "enq-city-error" : undefined}
            className="field"
            placeholder={labels.placeholders.city}
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
          />
          {errors.city && (
            <p id="enq-city-error" className="error-text">
              {errors.city}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-product" className="field-label">
            {labels.fields.product}
          </label>
          <select
            id="enq-product"
            name="product"
            className="field"
            value={form.product_slug}
            onChange={(e) => update("product_slug", e.target.value)}
          >
            <option value="">{labels.fields.generalEnquiry}</option>
            {products.map((product) => (
              <option key={product.slug} value={product.slug}>
                {product.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="enq-quantity" className="field-label">
            {labels.fields.quantity}{" "}
            <span className="font-normal text-ink-400">{labels.fields.quantityOptional}</span>
          </label>
          <input
            id="enq-quantity"
            name="quantity"
            type="number"
            min={1}
            max={10000}
            inputMode="numeric"
            aria-invalid={Boolean(errors.quantity)}
            aria-describedby={errors.quantity ? "enq-quantity-error" : undefined}
            className="field"
            placeholder={labels.placeholders.quantity}
            value={form.quantity}
            onChange={(e) => update("quantity", e.target.value)}
          />
          {errors.quantity && (
            <p id="enq-quantity-error" className="error-text">
              {errors.quantity}
            </p>
          )}
        </div>

        <div className="hidden sm:block" aria-hidden="true" />

        <div className="sm:col-span-2">
          <label htmlFor="enq-message" className="field-label">
            {labels.fields.message} *
          </label>
          <textarea
            id="enq-message"
            name="message"
            rows={5}
            required
            aria-required="true"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "enq-message-error" : undefined}
            className="field resize-y"
            placeholder={labels.placeholders.message}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
          />
          {errors.message && (
            <p id="enq-message-error" className="error-text">
              {errors.message}
            </p>
          )}
        </div>
      </div>

      {/* Honeypot field — hidden from people and assistive technology */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="enq-website">Website</label>
        <input
          id="enq-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => update("website", e.target.value)}
        />
      </div>

      {serverError && (
        <p
          role="alert"
          className="mt-5 rounded-sm border border-[#b4453c]/25 bg-[#b4453c]/5 px-4 py-3 text-[0.8rem] text-[#8f322b]"
        >
          {serverError}
        </p>
      )}

      <div className="mt-7 flex flex-col gap-4 border-t border-cream-300 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[0.7rem] leading-relaxed text-ink-400">
          {labels.privacyNote}{" "}
          <Link href={privacyHref} className="underline underline-offset-2 hover:text-forest-800">
            Privacy Policy
          </Link>
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex items-center justify-center gap-2.5 rounded-sm border border-forest-900 bg-forest-900 px-7 py-3.5 text-[0.8125rem] font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? labels.submitting : labels.submit}
          {!submitting && (
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          )}
        </button>
      </div>
    </form>
  );
}

export function EnquirySidebar({
  locale,
  labels,
}: {
  locale: Locale;
  labels: Dictionary["quotePage"];
}) {
  return (
    <aside className="rounded-sm border border-cream-300 bg-cream-100 p-6 md:p-8">
      <h2 className="font-display text-2xl text-forest-950">{labels.sidebarTitle}</h2>
      <p className="mt-2 text-[0.84rem] leading-relaxed text-ink-500">{labels.sidebarBody}</p>
      <dl className="mt-6 space-y-5 border-t border-cream-300 pt-5 text-[0.84rem]">
        <div>
          <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-forest-600">
            {labels.callLabel}
          </dt>
          <dd className="mt-1">
            <a href={`tel:${siteConfig.phoneE164}`} className="font-semibold text-forest-900 hover:underline">
              {siteConfig.phoneDisplay}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-forest-600">
            {labels.whatsappLabel}
          </dt>
          <dd className="mt-1">
            <a
              href={whatsappLink("Hello Sangram Automobiles, I have a question about your agricultural machinery.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-forest-900 hover:underline"
            >
              {siteConfig.phoneDisplay}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-forest-600">
            {labels.emailLabel}
          </dt>
          <dd className="mt-1 break-all">
            <a href={`mailto:${siteConfig.email}`} className="font-semibold text-forest-900 hover:underline">
              {siteConfig.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-forest-600">
            {labels.visitLabel}
          </dt>
          <dd className="mt-1 leading-relaxed text-ink-700">
            {siteConfig.address.line1}
            <br />
            {siteConfig.address.line2}
          </dd>
        </div>
      </dl>
      <Link
        href={localePath(locale, "/contact")}
        className="mt-6 inline-flex items-center gap-2 text-[0.78rem] font-semibold text-forest-800 hover:text-forest-600"
      >
        Contact page
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </Link>
    </aside>
  );
}
