import type { Metadata } from "next";
import Link from "next/link";

import { BuildPlannerLayout } from "~/components/build-planner/BuildPlannerLayout";

const description =
  "Free POE2 build planner for Path of Exile 2: plan equipment, skill gems, stats and notes in your browser, then share a build as a link or JSON file.";

export const metadata: Metadata = {
  title: "POE2 Build Planner - Path of Exile 2 Build Planner",
  description,
  alternates: { canonical: "/build-planner" },
  openGraph: {
    title: "POE2 Build Planner",
    description,
    type: "website",
  },
};

// Blurbs reuse each sub-page's own description.
const sections = [
  {
    href: "/build-planner/equipment",
    label: "Equipment",
    text: "Assign weapons, armour and accessories to every slot and see the aggregated stats.",
  },
  {
    href: "/build-planner/skills",
    label: "Skills",
    text: "Choose active and support gems and plan the skill links that power your build.",
  },
  {
    href: "/build-planner/stats",
    label: "Stats",
    text: "Review attributes, defences and resistances to balance your build.",
  },
  {
    href: "/build-planner/notes",
    label: "Notes",
    text: "Keep levelling steps, gearing priorities and strategy reminders with the build.",
  },
  {
    href: "/build-planner/import-export",
    label: "Import & Export",
    text: "Save builds locally, share them by URL, or back them up to JSON.",
  },
];

export default function BuildPlannerIndexPage() {
  return (
    <BuildPlannerLayout
      title="POE2 Build Planner"
      description="Plan a Path of Exile 2 character in your browser. Builds are saved in this browser, with no account, and can be shared as a link or a JSON file."
      sidebar={false}
    >
      <div className="mx-auto max-w-7xl p-4 sm:p-6 md:p-8">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(({ href, label, text }) => (
            <li key={href}>
              <Link
                href={href}
                className="block h-full rounded-xl border border-border/50 p-5 transition-colors hover:border-primary/60"
              >
                <h2 className="mb-2 text-lg font-semibold">{label}</h2>
                <p className="text-sm text-foreground/70">{text}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-foreground/70">
          Plan the passive tree in the{" "}
          <Link href="/skill-tree" className="text-primary hover:underline">
            POE2 skill tree planner
          </Link>{" "}
          and check damage with the{" "}
          <Link href="/calculators/dps" className="text-primary hover:underline">
            DPS calculator
          </Link>
          .
        </p>
      </div>
    </BuildPlannerLayout>
  );
}
