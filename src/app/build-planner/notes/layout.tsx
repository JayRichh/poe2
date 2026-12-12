import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "POE2 Build Planner: Build Notes",
  description:
    "POE2 build planner notes: keep levelling steps, gearing priorities and strategy reminders alongside your planned Path of Exile 2 character.",
  alternates: {
    canonical: "/build-planner/notes",
  },
  openGraph: {
    title: "POE2 Build Planner · Notes",
    description: "Document leveling, gearing, and strategy notes for your Path of Exile 2 build.",
    type: "website",
  },
};

export default function NotesLayout({ children }: PropsWithChildren) {
  return children;
}
