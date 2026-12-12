import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContentRenderer } from "~/components/shared/ContentRenderer";
import { Container } from "~/components/ui/Container";

import { JsonLd } from "~/components/seo/JsonLd";

import { articleJsonLd } from "~/utils/metadata";
import { generateSlug } from "~/utils/slug";
import { GUIDES_DATA_VERSION, guides } from "~/lib/guides/data";
import type { ContentCategory } from "~/lib/shared/types";

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function GuidePage({ params }: PageProps) {
  const { category } = await params;
  const guide = guides[category as ContentCategory];

  if (!guide) {
    notFound();
  }

  return (
    <>
    <JsonLd
      data={articleJsonLd(
        { headline: guide.title, description: guide.description, path: `/guides/${category}` },
        [
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: guide.title, path: `/guides/${category}` },
        ]
      )}
    />
    <Container size="xl" noPadding>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{guide.title}</h1>
          {/* Tips were checked against this game version, not yet against 1.0 (PD.37). */}
          <span className="px-2 py-1 text-xs rounded-md bg-primary/10 text-primary/90">
            Data: {GUIDES_DATA_VERSION}
          </span>
        </div>
        {guide.sections.length > 1 && (
          <nav aria-label="On this page" className="mt-6 mb-10">
            <p className="text-sm font-semibold text-foreground-secondary">On this page</p>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
              {guide.sections.map((section) => (
                <li key={section.title}>
                  <a
                    href={`#${generateSlug(section.title)}`}
                    className="inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <ContentRenderer sections={guide.sections} relatedContent={guide.relatedContent} />
      </div>
    </Container>
    </>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const guide = guides[category as ContentCategory];

  if (!guide) {
    return {
      title: "Guide Not Found",
      description: "The requested Path of Exile 2 guide could not be found.",
    };
  }

  return {
    title: guide.title,
    description: `${guide.description.replace(/[.\s]+$/, "")}. A Path of Exile 2 guide from PoE2 Tools.`,
    alternates: {
      canonical: `/guides/${category}`,
    },
    openGraph: {
      title: guide.title,
      description: guide.description,
      type: "article",
    },
  };
}
