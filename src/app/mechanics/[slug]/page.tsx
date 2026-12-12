import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContentRenderer } from "~/components/shared/ContentRenderer";

import { mechanics } from "~/lib/mechanics/data";
import type { ContentCategory, RelatedContent } from "~/lib/shared/types";

import { generateSlug } from "~/utils/slug";

const DPS_CALCULATOR: RelatedContent = {
  title: "DPS Calculator",
  description: "Compare weapons and see the DPS change across damage types",
  href: "/calculators/dps",
  type: "tool",
};
const CURRENCY_CALCULATOR: RelatedContent = {
  title: "Currency Calculator",
  description: "Convert between currencies with reference ratios",
  href: "/calculators/currency",
  type: "tool",
};

const SPEED_CALCULATOR: RelatedContent = {
  title: "Speed Calculator",
  description: "Work out attack, cast and movement speed from your modifiers",
  href: "/calculators/speed",
  type: "tool",
};

/** Mechanics pages whose topic one of the calculators works on. */
const CALCULATOR_FOR: Partial<Record<ContentCategory, RelatedContent>> = {
  "damage-types": DPS_CALCULATOR,
  combat: DPS_CALCULATOR,
  economy: CURRENCY_CALCULATOR,
  trading: CURRENCY_CALCULATOR,
  "character-stats": SPEED_CALCULATOR,
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const mechanic = mechanics[slug as ContentCategory];

  if (!mechanic) {
    return {
      title: "Mechanic Not Found",
      description: "The requested Path of Exile 2 mechanic guide could not be found.",
    };
  }

  return {
    title: `${mechanic.title} · Game Mechanics`,
    description: `${mechanic.description.replace(/[.\s]+$/, "")}. A Path of Exile 2 mechanics reference from PoE2 Tools.`,
    alternates: {
      canonical: `/mechanics/${slug}`,
    },
    openGraph: {
      title: `${mechanic.title} · POE2 Game Mechanics`,
      description: mechanic.description,
      type: "article",
    },
  };
}

// Server component: the page ships no client code of its own; ContentRenderer is the client island.
export default async function MechanicPage({ params }: PageProps) {
  const slug = (await params).slug as ContentCategory;
  const mechanic = mechanics[slug];

  if (!mechanic) {
    notFound();
  }

  return (
    <ContentRenderer
      titleAsH1
      sections={[
        {
          ...mechanic.sections[0],
          // The page title replaces the first heading; its anchor keeps the section's own name (#34).
          id: mechanic.sections[0] && generateSlug(mechanic.sections[0].title),
          title: mechanic.title,
          content: mechanic.sections[0]?.content || [mechanic.description],
          subsections: mechanic.sections[0]?.subsections || [],
        },
        ...mechanic.sections.slice(1),
      ]}
      relatedContent={[
        ...(mechanic.relatedContent ?? []),
        ...(Object.hasOwn(CALCULATOR_FOR, slug) ? [CALCULATOR_FOR[slug]!] : []),
      ]}
    />
  );
}
