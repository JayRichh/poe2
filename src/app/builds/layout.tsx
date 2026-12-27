import { Metadata } from "next";

import { JsonLd } from "~/components/seo/JsonLd";

import { toolJsonLd } from "~/utils/metadata";

const title = "PoE2 Ascendancy Popularity: Class Distribution by League";
const description =
  "Which Path of Exile 2 ascendancies are most played this season in softcore, hardcore, SSF and HC SSF, from the characters poe.ninja has indexed. Refreshed every few hours; not the official ladder.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "poe2 ascendancy popularity",
    "poe2 class distribution",
    "poe2 most played class",
    "poe2 meta",
    "poe2 hardcore classes",
    "poe2 ssf classes",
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
          { title: "PoE2 Ascendancy Popularity", description, path: "/builds" },
          [
            { name: "Home", path: "/" },
            { name: "Ascendancy Popularity", path: "/builds" },
          ]
        )}
      />
      {children}
    </>
  );
}
