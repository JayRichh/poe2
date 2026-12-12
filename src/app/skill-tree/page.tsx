import type { Metadata, ResolvingMetadata } from "next";

import { generateDynamicMetadata } from "~/utils/metadata";

import { SkillTreeClient } from "./SkillTreeClient";
import { ascendancyImageSlug, hasAscendancyImage, knownAscendancyName } from "./utils/buildImport";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

/**
 * A shared link (?a=<ascendancy>) gets its own title and OG image so it previews
 * as that ascendancy. The canonical stays on the bare /skill-tree route.
 */
export async function generateMetadata(
  { searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { a } = await searchParams;
  const name = knownAscendancyName(Array.isArray(a) ? a[0] : a);
  // No known ascendancy: inherit the layout's metadata unchanged.
  if (!name) return {};

  const slug = ascendancyImageSlug(name);
  return generateDynamicMetadata({ params: {} }, parent, {
    title: `${name} Passive Tree - POE2 Skill Tree Planner`,
    description: `Plan a ${name} passive skill tree for Path of Exile 2. Search nodes, track stats, and share the build as a link.`,
    path: "/skill-tree",
    openGraph: {
      type: "website",
      images: [hasAscendancyImage(name) ? `/ascendancies/${slug}.webp` : "/skill-tree.png"],
    },
  });
}

export default function SkillTreePage() {
  return <SkillTreeClient />;
}
