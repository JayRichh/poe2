import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "POE2 Build Planner: Character Stats",
  description:
    "POE2 build planner for character stats: review attributes, defences and resistances to balance your Path of Exile 2 build.",
  alternates: {
    canonical: "/build-planner/stats",
  },
  openGraph: {
    title: "POE2 Build Planner · Stats",
    description: "Track attributes, defenses, and resistances for your Path of Exile 2 build.",
    type: "website",
  },
};

export default function StatsLayout({ children }: PropsWithChildren) {
  return children;
}
