import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "./icons";

type Variant = "primary" | "secondary" | "light" | "ghost";

const variants: Record<Variant, string> = {
  primary:
    "bg-forest-900 text-cream-50 hover:bg-forest-800 border border-forest-900 hover:border-forest-800",
  secondary:
    "bg-transparent text-forest-900 border border-forest-900/25 hover:border-forest-900 hover:bg-forest-900 hover:text-cream-50",
  light:
    "bg-cream-50 text-forest-950 border border-cream-50 hover:bg-white hover:border-white",
  ghost:
    "bg-transparent text-forest-900 border border-transparent hover:border-forest-900/20",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  external = false,
  className = "",
  withArrow = true,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  external?: boolean;
  className?: string;
  withArrow?: boolean;
}) {
  const classes = `group inline-flex items-center justify-center gap-2.5 rounded-sm px-6 py-3.5 text-[0.8125rem] font-semibold tracking-[0.02em] transition-all duration-300 ${variants[variant]} ${className}`;
  const content = (
    <>
      <span>{children}</span>
      {withArrow &&
        (external ? (
          <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        ) : (
          <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        ))}
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}

export function SectionHeading({
  kicker,
  title,
  intro,
  tone = "dark",
  align = "left",
  className = "",
}: {
  kicker?: string;
  title: string;
  intro?: string;
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={`${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className}`}
    >
      {kicker && <p className={`kicker ${tone === "light" ? "kicker-light" : ""}`}>{kicker}</p>}
      <h2
        className={`display-section mt-5 ${tone === "light" ? "text-cream-50" : "text-forest-950"}`}
      >
        {title}
      </h2>
      {intro && (
        <p
          className={`mt-5 text-[0.95rem] leading-relaxed ${
            tone === "light" ? "text-forest-100/80" : "text-ink-500"
          }`}
        >
          {intro}
        </p>
      )}
    </div>
  );
}

export function Breadcrumbs({
  items,
  tone = "dark",
}: {
  items: { label: string; href?: string }[];
  tone?: "dark" | "light";
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs">
      <ol className={`flex flex-wrap items-center gap-2 ${tone === "light" ? "text-forest-200/80" : "text-ink-400"}`}>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-forest-700">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={tone === "light" ? "text-cream-100" : "text-ink-700"}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  kicker,
  title,
  intro,
  children,
  breadcrumbs,
}: {
  kicker: string;
  title: string;
  intro?: string;
  children?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}) {
  return (
    <section className="relative overflow-hidden border-b border-cream-300 bg-cream-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-forest-900/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full border border-brass-500/20"
      />
      <div className="container-site relative pb-14 pt-10 md:pb-20 md:pt-14">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div>
            <p className="kicker">{kicker}</p>
            <h1 className="display-page mt-5 max-w-3xl text-forest-950">{title}</h1>
          </div>
          {intro && (
            <p className="max-w-md text-[0.95rem] leading-relaxed text-ink-500 lg:pb-2">{intro}</p>
          )}
        </div>
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
