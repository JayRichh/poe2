import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "POE2 Build Planner: Skill Gems",
  description:
    "POE2 build planner for skill gems: browse active and support gems and note the Path of Exile 2 skill setup that powers your build.",
  alternates: {
    canonical: "/build-planner/skills",
  },
  openGraph: {
    title: "POE2 Build Planner · Skills",
    description: "Note the active and support skill gems for your Path of Exile 2 build.",
    type: "website",
  },
};

export default function SkillsLayout({ children }: PropsWithChildren) {
  return children;
}
