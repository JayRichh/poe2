import type { DPSCalc } from "~/lib/calculations";

export type Results = ReturnType<DPSCalc["getResults"]>;

const TYPES = [
  { label: "Physical", key: "Physical", className: "bg-damage-physical" },
  { label: "Fire", key: "Fire", className: "bg-damage-fire" },
  { label: "Cold", key: "Cold", className: "bg-damage-cold" },
  { label: "Lightning", key: "Lightning", className: "bg-damage-lightning" },
  { label: "Chaos", key: "Chaos", className: "bg-damage-chaos" },
] as const;

export const safe = (value: number | undefined): number =>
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

export function weaponRows(results: Results, weapon: 1 | 2) {
  const suffix = weapon === 2 ? "2" : "";
  const total = safe(weapon === 1 ? results.totalDpsWeapon1 : results.totalDpsWeapon2);
  const rows = TYPES.map((t) => ({
    ...t,
    value: safe(results[`final${t.key}Damage${suffix}` as keyof Results] as number),
  })).filter((r) => r.value > 0);
  return { total, rows };
}

/** Plain-text summary for chat, built from the same numbers the panel shows (#33). */
export function resultsText(results: Results): string {
  const lines = [`DPS comparison: ${formatDiff(results.dpsIncrease)}`];
  for (const weapon of [1, 2] as const) {
    const { total, rows } = weaponRows(results, weapon);
    lines.push(`Weapon ${weapon}: ${formatDps(total)} DPS`);
    for (const r of rows) lines.push(`  ${r.label}: ${formatDps(r.value)}`);
  }
  return lines.join("\n");
}
