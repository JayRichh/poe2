import { isPlainObject } from "./types";

export const ATTRS = ["Strength", "Dexterity", "Intelligence"] as const;
export type Attr = (typeof ATTRS)[number];
export type StatAllocation = Record<Attr, { value: number; points: number }>;

/** One attribute passive gives +5 to any attribute (public/data/nodes_desc.json, e.g. "strength18"). */
export const ATTR_PER_POINT = 5;
// Per-point rules from src/lib/mechanics/data.ts: Str +2 Life, Dex +6 Accuracy, Int +2 Mana.
export const LIFE_PER_STR = 2;
export const ACCURACY_PER_DEX = 6;
export const MANA_PER_INT = 2;

export const emptyAllocation = (): StatAllocation => ({
  Strength: { value: 0, points: 0 },
  Dexterity: { value: 0, points: 0 },
  Intelligence: { value: 0, points: 0 },
});

/** Accepts the stored "stats" section (old or new saves, share links); `value` is always points * 5. */
export function sanitizeAllocation(data: unknown): StatAllocation {
  const out = emptyAllocation();
  if (!isPlainObject(data)) return out;
  for (const a of ATTRS) {
    const p = data[a];
    const n = isPlainObject(p) ? Number(p.points) : NaN;
    const points = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
    out[a] = { points, value: points * ATTR_PER_POINT };
  }
  return out;
}

export function computeDerived(
  alloc: StatAllocation,
  gear: { strength: number; dexterity: number; intelligence: number }
) {
  const total = {
    strength: alloc.Strength.value + gear.strength,
    dexterity: alloc.Dexterity.value + gear.dexterity,
    intelligence: alloc.Intelligence.value + gear.intelligence,
  };
  return {
    total,
    life: total.strength * LIFE_PER_STR,
    accuracy: total.dexterity * ACCURACY_PER_DEX,
    mana: total.intelligence * MANA_PER_INT,
    pointsSpent: ATTRS.reduce((s, a) => s + alloc[a].points, 0),
  };
}
