import { describe, expect, it } from "vitest";

import { computeDerived, emptyAllocation, sanitizeAllocation } from "./stats";

describe("stats", () => {
  it("loads old saves and rejects junk", () => {
    const old = { Strength: { value: 10, points: 2 }, Dexterity: { value: 0, points: 0 } };
    expect(sanitizeAllocation(old).Strength).toEqual({ value: 10, points: 2 });
    expect(sanitizeAllocation(old).Intelligence.points).toBe(0);
    expect(sanitizeAllocation("x")).toEqual(emptyAllocation());
    expect(sanitizeAllocation({ Strength: { points: -3 } }).Strength.points).toBe(0);
  });
  it("derives life, accuracy and mana from allocated + gear", () => {
    const a = sanitizeAllocation({ Strength: { points: 2 }, Dexterity: { points: 1 }, Intelligence: { points: 3 } });
    const d = computeDerived(a, { strength: 5, dexterity: 5, intelligence: 0 });
    expect(d.total).toEqual({ strength: 15, dexterity: 10, intelligence: 15 });
    expect([d.life, d.accuracy, d.mana, d.pointsSpent]).toEqual([30, 60, 30, 6]);
  });
});
