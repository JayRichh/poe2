import { describe, expect, it } from "vitest";

import prices from "./prices.json";
import { formatAmount, getCurrencyByName, groupCurrencies } from "./utils";

describe("groupCurrencies", () => {
  const grouped = groupCurrencies(prices.chaos);

  it("returns an entry for every currency group", () => {
    expect(Object.keys(grouped).sort()).toEqual([
      "basic",
      "catalysts",
      "distilled",
      "essences",
      "omens",
    ]);
  });

  it("buckets currencies into the correct group", () => {
    expect(grouped.catalysts.every((c) => c.name.includes("Catalyst"))).toBe(true);
    expect(grouped.distilled.every((c) => c.name.includes("Liquid"))).toBe(true);
    const names = (k: keyof typeof grouped) => grouped[k].map((c) => c.name);
    expect(names("essences")).toContain("Perfect Essence of Haste");
    expect(names("omens")).toContain("Omen of Whittling");
    expect(names("distilled")).toContain("Liquid Despair");
    // Distilled Emotions were renamed Liquid Emotions: no stale names remain.
    expect(Object.values(grouped).flat().some((c) => c.name.startsWith("Distilled"))).toBe(false);
  });

  it("tags each grouped currency with its own group key", () => {
    for (const [key, list] of Object.entries(grouped)) {
      expect(list.every((c) => c.group === key)).toBe(true);
    }
  });

  it("lists priced basics with a value and unpriced items with none", () => {
    const names = grouped.basic.map((c) => c.name);
    expect(grouped.basic.find((c) => c.name === "Chaos Orb")?.value).toBe(1);
    expect(names).toContain("Perfect Exalted Orb");
    expect(grouped.basic.find((c) => c.name === "Gold Key")?.value).toBe(0);
    expect(names).toContain("Chaos Orb");
    expect(names).toContain("Divine Orb");
    expect(names).toContain("Mirror of Kalandra");
  });

  it("sorts basic currencies by value descending", () => {
    const values = grouped.basic.map((c) => c.value);
    const sortedDesc = [...values].sort((a, b) => b - a);
    expect(values).toEqual(sortedDesc);
    // The Mirror is the most valuable basic currency, so it leads the list.
    expect(grouped.basic[0].name).toBe("Mirror of Kalandra");
  });

  it("sorts non-basic groups alphabetically by name", () => {
    for (const key of ["catalysts", "distilled", "essences", "omens"] as const) {
      const names = grouped[key].map((c) => c.name);
      const sortedAlpha = [...names].sort((a, b) => a.localeCompare(b));
      expect(names).toEqual(sortedAlpha);
    }
  });
});

describe("formatAmount", () => {
  it("keeps sub-chaos values readable and rounds large ones", () => {
    expect(formatAmount(0.0667)).toBe("0.0667");
    expect(formatAmount(25.13)).toBe("25.1");
    expect(formatAmount(53275.6)).toBe("53,276");
    expect(formatAmount(0)).toBe("0");
  });
});

describe("getCurrencyByName", () => {
  it("finds a known basic currency and returns its priced value", () => {
    const chaos = getCurrencyByName("Chaos Orb", prices.chaos);
    expect(chaos).toBeDefined();
    expect(chaos?.group).toBe("basic");
    expect(chaos?.value).toBe(1);
  });

  it("finds the highest-value basic currency", () => {
    const mirror = getCurrencyByName("Mirror of Kalandra", prices.chaos);
    expect(mirror).toBeDefined();
    expect(mirror?.value).toBeGreaterThan(getCurrencyByName("Divine Orb", prices.chaos)?.value ?? Infinity);
  });

  it("returns undefined for an unknown currency name", () => {
    expect(getCurrencyByName("Not A Real Orb", prices.chaos)).toBeUndefined();
  });

  it("returns undefined for an empty name", () => {
    expect(getCurrencyByName("", prices.chaos)).toBeUndefined();
  });
});
