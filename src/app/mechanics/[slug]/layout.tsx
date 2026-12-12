import type { PropsWithChildren } from "react";

import { JsonLd } from "~/components/seo/JsonLd";

import { articleJsonLd } from "~/utils/metadata";
import { mechanics } from "~/lib/mechanics/data";
import type { ContentCategory } from "~/lib/shared/types";

interface LayoutProps extends PropsWithChildren {
  params: Promise<{ slug: string }>;
}

export default async function MechanicLayout({ children, params }: LayoutProps) {
  const { slug } = await params;
  const mechanic = mechanics[slug as ContentCategory];
  return (
    <>
      {mechanic && (
        <JsonLd
          data={articleJsonLd(
            { headline: mechanic.title, description: mechanic.description, path: `/mechanics/${slug}` },
            [
              { name: "Home", path: "/" },
              { name: "Mechanics", path: "/mechanics" },
              { name: mechanic.title, path: `/mechanics/${slug}` },
            ]
          )}
        />
      )}
      {children}
    </>
  );
}
