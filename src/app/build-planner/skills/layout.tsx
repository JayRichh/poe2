import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "POE2 Build Planner: Skill Gems & Links",
  description:
    "POE2 build planner for skill gems: choose active and support gems, plan link combinations and design the Path of Exile 2 skill setup that powers your build.",
  alternates: {
    canonical: "/build-planner/skills",
  },
  openGraph: {
    title: "POE2 Build Planner · Skills",
    description: "Plan active and support skill gem links for your Path of Exile 2 build.",
    type: "website",
  },
};

export default function SkillsLayout({ children }: PropsWithChildren) {
  return children;
}
