import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "POE2 Build Planner: Equipment & Gear",
  description:
    "POE2 build planner for equipment: assign weapons, armour and accessories to every Path of Exile 2 gear slot and see the aggregated stats of your loadout.",
  alternates: {
    canonical: "/build-planner/equipment",
  },
  openGraph: {
    title: "POE2 Build Planner · Equipment",
    description: "Plan weapons, armour, and accessories for your Path of Exile 2 build.",
    type: "website",
  },
};

export default function EquipmentLayout({ children }: PropsWithChildren) {
  return children;
}
