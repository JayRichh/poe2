"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { BuildPlannerLayout } from "~/components/build-planner/BuildPlannerLayout";
import { StatsLedger } from "~/components/equipment/StatsLedger";
import { Button } from "~/components/ui/Button";
import { Text } from "~/components/ui/Text";

import {
  ACCURACY_PER_DEX,
  ATTRS,
  ATTR_PER_POINT,
  LIFE_PER_STR,
  MANA_PER_INT,
  type StatAllocation,
  computeDerived,
  emptyAllocation,
  sanitizeAllocation,
} from "~/lib/build-planner/stats";
import { getActiveBuild } from "~/lib/build-planner/storage";
import { isPlainObject } from "~/lib/build-planner/types";
import { useBuildSection } from "~/lib/build-planner/useBuildSection";
import { aggregateEquipment } from "~/lib/equipment/aggregate";
import type { EquipmentState } from "~/types/equipment";

const GEAR_KEY = {
  Strength: "strength",
  Dexterity: "dexterity",
  Intelligence: "intelligence",
} as const;

export default function StatsPage() {
  const [allocation, setAllocation] = useState<StatAllocation>(emptyAllocation);
  const [gearState, setGearState] = useState<EquipmentState | null>(null);
  const { save, saved } = useBuildSection<unknown>("stats", (d) =>
    setAllocation(sanitizeAllocation(d))
  );

  useEffect(() => {
    const eq = getActiveBuild()?.data.equipment;
    if (isPlainObject(eq)) setGearState(eq as EquipmentState);
  }, []);

  const gear = aggregateEquipment(gearState);
  const hasGear = gearState !== null && Object.keys(gearState).length > 0;
  const d = computeDerived(allocation, gear.attributes);

  const change = (a: (typeof ATTRS)[number], delta: number) =>
    setAllocation((p) => {
      const points = Math.max(0, p[a].points + delta);
      return { ...p, [a]: { points, value: points * ATTR_PER_POINT } };
    });

  const derived = [
    { label: "Maximum Life", value: d.life, note: `Strength x ${LIFE_PER_STR}` },
    { label: "Accuracy Rating", value: d.accuracy, note: `Dexterity x ${ACCURACY_PER_DEX}` },
    { label: "Maximum Mana", value: d.mana, note: `Intelligence x ${MANA_PER_INT}` },
  ];

  return (
    <BuildPlannerLayout
      title="Character Stats"
      description="Attributes from your passive points and equipped gear"
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setAllocation(emptyAllocation())}>
            Reset
          </Button>
          <Button variant="primary" size="sm" onClick={() => save(allocation)}>
            {saved ? "Saved!" : "Save"}
          </Button>
        </div>
      }
    >
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="space-y-6">
          <section
            className="p-4 rounded-lg border border-border/50 space-y-4"
            aria-label="Attribute passives"
          >
            <Text className="font-medium">Attribute Passives</Text>
            <Text className="text-xs text-foreground/60">
              Each attribute passive gives +{ATTR_PER_POINT} to one attribute.
            </Text>
            {ATTRS.map((stat) => (
              <div key={stat} className="flex items-center justify-between">
                <Text className="text-sm" id={`attr-${stat}`}>
                  {stat}
                </Text>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => change(stat, -1)}
                    disabled={allocation[stat].points <= 0}
                    className="w-8 h-8 rounded flex items-center justify-center hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label={`Decrease ${stat}`}
                  >
                    -
                  </button>
                  <Text className="text-sm w-12 text-center" aria-live="polite">
                    {allocation[stat].points}
                  </Text>
                  <button
                    onClick={() => change(stat, 1)}
                    className="w-8 h-8 rounded flex items-center justify-center hover:bg-muted/50"
                    aria-label={`Increase ${stat}`}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
            <div className="border-t border-border/50 pt-4">
              <Text className="text-sm text-foreground/60">Attribute passive points spent</Text>
              <Text className="text-2xl font-bold">{d.pointsSpent}</Text>
            </div>
          </section>

          <section
            className="p-4 rounded-lg border border-border/50 space-y-3"
            aria-label="Attributes"
          >
            <Text className="font-medium">Attributes</Text>
            {ATTRS.map((a) => (
              <div key={a} className="flex items-baseline justify-between gap-3">
                <Text className="text-sm text-foreground/60">{a}</Text>
                <Text className="text-sm">
                  <span className="font-bold">{d.total[GEAR_KEY[a]]}</span>{" "}
                  <span className="text-foreground/60">
                    ({allocation[a].value} passives + {gear.attributes[GEAR_KEY[a]]} gear)
                  </span>
                </Text>
              </div>
            ))}
          </section>

          <section
            className="p-4 rounded-lg border border-border/50 space-y-3"
            aria-label="From attributes"
          >
            <Text className="font-medium">From Attributes</Text>
            {derived.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-3">
                <Text className="text-sm text-foreground/60">{r.label}</Text>
                <Text className="text-sm">
                  <span className="font-bold">+{r.value}</span>{" "}
                  <span className="text-foreground/60">({r.note})</span>
                </Text>
              </div>
            ))}
            <Text className="text-xs text-foreground/60">
              Attribute bonuses only. Base Life, Mana and other sources are not included.
            </Text>
          </section>

          <section className="p-4 rounded-lg border border-border/50 space-y-2" aria-label="Damage">
            <Text className="font-medium">Damage</Text>
            <Text className="text-sm text-foreground/60">
              Work out damage with the{" "}
              <Link href="/calculators/dps" className="text-primary underline">
                DPS calculator
              </Link>
              .
            </Text>
          </section>
        </div>

        <div className="space-y-4">
          {hasGear ? (
            <StatsLedger aggregate={gear} />
          ) : (
            <div className="p-4 rounded-lg border border-border/50 space-y-2">
              <Text className="font-medium">Gear</Text>
              <Text className="text-sm text-foreground/60">
                No gear saved yet. Add items in the{" "}
                <Link href="/build-planner/equipment" className="text-primary underline">
                  equipment planner
                </Link>{" "}
                and save to see their stats here.
              </Text>
            </div>
          )}
        </div>
      </div>
    </BuildPlannerLayout>
  );
}
