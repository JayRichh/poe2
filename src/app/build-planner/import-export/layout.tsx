import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "POE2 Build Planner: Import, Export & Share",
  description:
    "POE2 build planner import and export: share a Path of Exile 2 build as a link, back it up to a JSON file, or load a build someone shared with you.",
  alternates: {
    canonical: "/build-planner/import-export",
  },
  openGraph: {
    title: "POE2 Build Planner · Import & Export",
    description: "Share, back up, and load Path of Exile 2 build codes.",
    type: "website",
  },
};

export default function ImportExportLayout({ children }: PropsWithChildren) {
  return children;
}
