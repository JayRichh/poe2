"use client";

import { Card } from "~/components/ui/Card";
import { Text } from "~/components/ui/Text";

import type { DPSCalc } from "~/lib/calculations";

type Results = ReturnType<DPSCalc["getResults"]>;

interface ResultsPanelProps {
  results: Results;
  hasWeaponDamage: boolean;
}

const TYPES = [
  { label: "Physical", key: "Physical", className: "bg-damage-physical" },
  { label: "Fire", key: "Fire", className: "bg-damage-fire" },
  { label: "Cold", key: "Cold", className: "bg-damage-cold" },
  { label: "Lightning", key: "Lightning", className: "bg-damage-lightning" },
  { label: "Chaos", key: "Chaos", className: "bg-damage-chaos" },
] as const;

const safe = (value: number | undefined): number =>
  typeof value === "number" && Number.isFinite(value) ? value : 0;

export const formatDps = (value: number): string => {
  const n = safe(value);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return Math.round(n).toLocaleString("en-US");
};

export const formatDiff = (dpsIncrease: number): string => {
  const d = safe(dpsIncrease);
  return `${d >= 0 ? "+" : ""}${(d * 100).toFixed(1)}%`;
};

function WeaponBreakdown({ results, weapon }: { results: Results; weapon: 1 | 2 }) {
  const suffix = weapon === 2 ? "2" : "";
  const total = safe(weapon === 1 ? results.totalDpsWeapon1 : results.totalDpsWeapon2);
  const rows = TYPES.map((t) => ({
    ...t,
    value: safe(results[`final${t.key}Damage${suffix}` as keyof Results] as number),
  })).filter((r) => r.value > 0);

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <Text as="h3" className="text-sm font-medium text-foreground-secondary">
          Weapon {weapon}
        </Text>
        <Text className="text-xl font-semibold tabular-nums tracking-tight">
          {formatDps(total)} <span className="text-sm font-normal text-foreground-secondary">DPS</span>
        </Text>
      </div>
      {rows.length > 0 && (
        <ul className="space-y-1.5">
          {rows.map((r) => {
            const pct = total > 0 ? (r.value / total) * 100 : 0;
            return (
              <li key={r.key} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-2 text-xs">
                <span className="text-foreground-secondary">{r.label}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-background-secondary" aria-hidden="true">
                  <span className={`block h-full rounded-full ${r.className}`} style={{ width: `${pct}%` }} />
                </span>
                <span className="tabular-nums text-right">
                  {formatDps(r.value)} <span className="text-foreground-secondary">({pct.toFixed(0)}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function ResultsPanel({ results, hasWeaponDamage }: ResultsPanelProps) {
  const dpsIncrease = safe(results.dpsIncrease);
  const w2 = safe(results.totalDpsWeapon2);
  const verdict =
    !hasWeaponDamage
      ? "Enter weapon damage to compare."
      : safe(results.totalDpsWeapon1) <= 0
        ? w2 > 0
          ? "Only weapon 2 has damage."
          : "Equal performance"
        : dpsIncrease > 0
          ? "Weapon 2 deals more damage"
          : dpsIncrease < 0
            ? "Weapon 1 deals more damage"
            : "Equal performance";

  return (
    <Card className="overflow-hidden">
      <div className="px-4 py-3 border-b border-border/60">
        <Text as="h2" className="text-lg font-semibold tracking-tight">
          Results
        </Text>
      </div>

      <div className="space-y-5 p-4">
        {/* Only the headline is live, so a slider drag does not re-read every breakdown row. */}
        <div aria-live="polite" aria-atomic="true">
          <Text
            className={`text-3xl font-bold tabular-nums tracking-tight ${
              !hasWeaponDamage ? "text-foreground-secondary" : dpsIncrease >= 0 ? "text-success" : "text-error"
            }`}
          >
            {formatDiff(dpsIncrease)}
          </Text>
          <Text className="text-sm text-foreground-secondary">{verdict}</Text>
        </div>

        {!hasWeaponDamage && (
          <p className="rounded-lg bg-background-secondary/60 p-3 text-sm text-foreground-secondary">
            No weapon damage is set yet. Enter the damage rolls for weapon 1 and weapon 2, or load an
            example comparison.
          </p>
        )}

        <WeaponBreakdown results={results} weapon={1} />
        <WeaponBreakdown results={results} weapon={2} />
      </div>
    </Card>
  );
}
