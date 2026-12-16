import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n";
import type { Dictionary } from "@/i18n";
import { PageHero } from "@/components/ui";

type Section = { title: string; body: string };

export function LegalDocument({
  locale,
  dict,
  kind,
}: {
  locale: Locale;
  dict: Dictionary;
  kind: "privacy" | "terms";
}) {
  const data = kind === "privacy" ? dict.privacyPage : dict.termsPage;
  const sections: Section[] = [
    { title: data.s1Title, body: data.s1Body },
    { title: data.s2Title, body: data.s2Body },
    { title: data.s3Title, body: data.s3Body },
    { title: data.s4Title, body: data.s4Body },
    { title: data.s5Title, body: data.s5Body },
    { title: data.s6Title, body: data.s6Body },
  ];

  return (
    <>
      <PageHero
        kicker={data.kicker}
        title={data.title}
        intro={data.intro}
        breadcrumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: data.title },
        ]}
      />
      <section className="section bg-white">
        <div className="container-site grid gap-10 lg:grid-cols-[0.32fr_1fr] lg:gap-16">
          <aside>
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-ink-400">{data.updated}</p>
            <nav aria-label={data.title} className="mt-6 hidden border-l border-cream-300 lg:block">
              <ul className="space-y-3 pl-4">
                {sections.map((section) => (
                  <li key={section.title} className="text-[0.78rem] leading-snug text-ink-500">
                    {section.title}
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
          <div className="max-w-3xl space-y-10">
            {sections.map((section) => (
              <article key={section.title}>
                <h2 className="font-display text-2xl text-forest-950 md:text-[1.7rem]">
                  {section.title}
                </h2>
                <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-500">{section.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
