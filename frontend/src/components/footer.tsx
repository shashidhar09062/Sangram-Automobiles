import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n";
import type { Dictionary } from "@/i18n";
import { siteConfig } from "@/lib/site";
import { fallbackProducts } from "@/lib/catalog";
import { Logo } from "./logo";
import { InstagramIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "./icons";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const year = new Date().getFullYear();
  const nav = [
    { label: dict.nav.home, href: localePath(locale) },
    { label: dict.nav.products, href: localePath(locale, "/products") },
    { label: dict.nav.about, href: localePath(locale, "/about") },
    { label: dict.nav.manufacturing, href: localePath(locale, "/manufacturing") },
    { label: dict.nav.gallery, href: localePath(locale, "/gallery") },
    { label: dict.nav.contact, href: localePath(locale, "/contact") },
  ];

  return (
    <footer className="bg-forest-950 text-cream-100">
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_0.7fr_0.9fr_1.1fr] lg:py-20">
        <div>
          <Logo locale={locale} tone="light" />
          <p className="mt-6 max-w-sm text-[0.85rem] leading-relaxed text-forest-200/80">
            {dict.footer.blurb}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-white/15 text-forest-100 transition-colors hover:border-brass-400 hover:text-white"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <a
              href={`https://wa.me/${siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-white/15 text-forest-100 transition-colors hover:border-brass-400 hover:text-white"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-brass-400">
            {dict.footer.exploreTitle}
          </h2>
          <ul className="mt-5 space-y-3">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[0.85rem] text-forest-200/85 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-brass-400">
            {dict.footer.productsTitle}
          </h2>
          <ul className="mt-5 space-y-3">
            {fallbackProducts.map((product) => (
              <li key={product.slug}>
                <Link
                  href={localePath(locale, `/products/${product.slug}`)}
                  className="text-[0.85rem] text-forest-200/85 transition-colors hover:text-white"
                >
                  {product.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-brass-400">
            {dict.footer.contactTitle}
          </h2>
          <ul className="mt-5 space-y-4 text-[0.85rem] text-forest-200/85">
            <li className="flex gap-3">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brass-400" />
              <span>
                {siteConfig.address.line1}
                <br />
                {siteConfig.address.line2}
              </span>
            </li>
            <li>
              <a
                href={`tel:${siteConfig.phoneE164}`}
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <PhoneIcon className="h-4 w-4 shrink-0 text-brass-400" />
                {siteConfig.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="flex items-center gap-3 break-all transition-colors hover:text-white"
              >
                <MailIcon className="h-4 w-4 shrink-0 text-brass-400" />
                {siteConfig.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-4 py-6 text-[0.7rem] text-forest-300/80 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {siteConfig.name} · {siteConfig.altName}. {dict.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={localePath(locale, "/privacy")} className="hover:text-white">
              {dict.footer.privacy}
            </Link>
            <Link href={localePath(locale, "/terms")} className="hover:text-white">
              {dict.footer.terms}
            </Link>
            <Link href={`/${locale}/admin`} className="hover:text-white">
              {dict.footer.admin}
            </Link>
            <span className="hidden h-3 w-px bg-white/20 md:inline-block" />
            <span>{dict.footer.languageLabel}:</span>
            <Link href="/en" className="hover:text-white" hrefLang="en">
              EN
            </Link>
            <Link href="/mr" className="hover:text-white" hrefLang="mr">
              मराठी
            </Link>
            <Link href="/kn" className="hover:text-white" hrefLang="kn">
              ಕನ್ನಡ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
