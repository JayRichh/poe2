"use client";

import { motion } from "framer-motion";

import { use } from "react";

import { notFound } from "next/navigation";

import { ContentRenderer } from "~/components/shared/ContentRenderer";
import { Text } from "~/components/ui/Text";

import { mechanics } from "~/lib/mechanics/data";
import type { ContentCategory, RelatedContent } from "~/lib/shared/types";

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

/** Mechanics pages whose topic one of the calculators works on. */
const CALCULATOR_FOR: Partial<Record<ContentCategory, RelatedContent>> = {
  "damage-types": DPS_CALCULATOR,
  combat: DPS_CALCULATOR,
  economy: CURRENCY_CALCULATOR,
  trading: CURRENCY_CALCULATOR,
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function MechanicPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug as ContentCategory;
  const mechanic = mechanics[slug];

  if (!mechanic) {
    notFound();
  }

  return (
    <ContentRenderer
      titleAsH1
      sections={[
        {
          title: mechanic.title,
          content: mechanic.sections[0]?.content || [mechanic.description],
          subsections: mechanic.sections[0]?.subsections || [],
          image: mechanic.sections[0]?.image,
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
