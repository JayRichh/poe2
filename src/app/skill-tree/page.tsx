import type { Metadata, ResolvingMetadata } from "next";
import { headers } from "next/headers";

import { generateDynamicMetadata } from "~/utils/metadata";

import { SkillTreeClient } from "./SkillTreeClient";
import { ascendancyImageSlug, hasAscendancyImage, knownAscendancyName } from "./utils/buildImport";
import { treeImage } from "./utils/treeImage";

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

// #75: a saved zoom other than the first frame's 0.75 replaces that frame, so hide it before it paints.
const SAVED_VIEW_SCRIPT = `try{var s=localStorage.getItem("skill-tree-scale");s&&s!=="0.75"&&document.documentElement.setAttribute("data-tree-saved-view","")}catch(e){}`;

export default async function SkillTreePage() {
  const nonce = (await headers()).get("x-nonce") || undefined;
  // #68: the tree canvas is client-only; preloading its image from the server HTML
  // starts the LCP download before the JS runs.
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
      <script
        nonce={nonce}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: SAVED_VIEW_SCRIPT }}
      />
      <SkillTreeClient />
    </>
  );
}
