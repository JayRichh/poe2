import { Metadata } from "next";

import { JsonLd } from "~/components/seo/JsonLd";

import { toolJsonLd } from "~/utils/metadata";

const title = "POE2 Early Access Ladder Archive: Top 1000 Class Distribution (Feb 2025)";
const description =
  "Archived class distribution among Path of Exile 2's top 1000 players in Standard, Hardcore, SSF and HC SSF, from one ladder snapshot taken February 27, 2025 during Early Access (0.1.x). Not the current meta.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "poe2 ladder",
    "poe2 ladder archive",
    "poe2 early access ladder",
    "poe2 class distribution",
    "poe2 ascendancy popularity",
    "poe2 0.1 ladder",
    "poe2 hardcore ladder",
    "poe2 ssf ladder",
  ],
  alternates: { canonical: "/builds" },
  openGraph: {
    title,
    description,
    images: ["/android-chrome-512x512.png"],
    type: "website",
    siteName: "POE2 Tools",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/android-chrome-512x512.png"],
    creator: "@poe2tools",
    site: "@poe2tools",
  }
};

export default function BuildsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={toolJsonLd(
          { title: "POE2 Early Access Ladder Archive", description, path: "/builds" },
          [
            { name: "Home", path: "/" },
            { name: "Ladder Archive", path: "/builds" },
          ]
        )}
      />
      {children}
    </>
  );
}
