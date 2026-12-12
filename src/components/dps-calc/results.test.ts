import { describe, expect, it } from "vitest";

import { resultsText } from "./results";

describe("resultsText (#33)", () => {
  it("lists each weapon's total and its non-zero damage types", () => {
    const results = {
      dpsIncrease: 0.5,
      totalDpsWeapon1: 100,
      totalDpsWeapon2: 150,
      finalPhysicalDamage: 100,
      finalFireDamage2: 150,
    } as unknown as Parameters<typeof resultsText>[0];
    expect(resultsText(results)).toBe(
      [
        "DPS comparison: +50.0%",
        "Weapon 1: 100 DPS",
        "  Physical: 100",
        "Weapon 2: 150 DPS",
        "  Fire: 150",
      ].join("\n")
    );
  });
});
