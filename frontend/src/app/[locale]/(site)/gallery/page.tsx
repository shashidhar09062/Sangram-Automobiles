import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localePath } from "@/i18n";
import { buildMetadata } from "@/lib/metadata";
import { getGallery } from "@/lib/api";
import { PageHero } from "@/components/ui";
import { GalleryGrid } from "@/components/gallery-grid";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata({
    locale,
    path: "/gallery",
    title: dict.meta.gallery.title,
    description: dict.meta.gallery.description,
  });
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const gallery = await getGallery();
  const g = dict.galleryPage;

  return (
    <>
      <PageHero
        kicker={g.kicker}
        title={g.title}
        intro={g.intro}
        breadcrumbs={[
          { label: dict.common.home, href: localePath(locale) },
          { label: dict.nav.gallery },
        ]}
      />
      <section className="section bg-cream-50">
        <div className="container-site">
          <GalleryGrid
            items={gallery}
            locale={locale}
            emptyLabel={g.empty}
            filterLabels={{
              all: g.all,
              "trolleys-trailers": g["trolleys-trailers"],
              "dozers-levelers": g["dozers-levelers"],
              cultivators: g.cultivators,
            }}
            labels={{
              prev: g.prev,
              next: g.next,
              close: g.close,
              hint: g.lightboxHint,
              countLabel: g.countLabel,
            }}
          />
        </div>
      </section>
    </>
  );
}
