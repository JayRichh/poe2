import type { Metadata, ResolvingMetadata } from "next";
import { getImageProps } from "next/image";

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

// #68: the tree canvas is client-only, so the browser found its image only after the JS ran.
// Preloading the same srcset from the server HTML starts the LCP image download at once.
const { props: treeImage } = getImageProps({
  src: "/skill-tree.png",
  alt: "",
  width: 2048,
  height: 2048,
  quality: 75,
  sizes: "100vw",
});

export default function SkillTreePage() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href={treeImage.src}
        imageSrcSet={treeImage.srcSet}
        imageSizes={treeImage.sizes}
        fetchPriority="high"
        crossOrigin="anonymous"
      />
      <SkillTreeClient />
    </>
  );
}
