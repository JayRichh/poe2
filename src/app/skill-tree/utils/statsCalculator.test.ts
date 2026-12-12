import { describe, expect, it } from "vitest";

import type { TreeData, TreeNodeData } from "../components/TreeViewer/data";
import { calculateNodeStats, formatStat, parseStatLine, statCategory } from "./statsCalculator";

function node(id: string, description: string[]): TreeNodeData {
  return {
    id,
    name: id,
    type: "normal",
    position: { x: 0, y: 0 },
    description,
    skills: [],
    keywords: [],
    connections: [],
    ascendancy: null,
  };
}

const tree: TreeData = {
  nodes: {
    a: node("a", ["15% increased chance to Shock", "+5 to Strength", "20% increased Armour"]),
    b: node("b", ["10% increased chance to Shock", "+5 to Strength", "Immune to Poison"]),
    c: node("c", [
      "Projectiles deal 15% increased Damage with Hits against Enemies further than 6m",
      "Projectiles deal 10% increased Damage with Hits against Enemies further than 8m",
      "0.5% of Physical Attack Damage Leeched as Life",
      "0.2% of Physical Attack Damage Leeched as Life",
      "Immune to Poison",
      "12% increased maximum Energy Shield",
      "8% increased Evasion Rating",
    ]),
  },
};

describe("parseStatLine (PD.26)", () => {
  it("sums the first number only and keeps % in the key", () => {
    expect(parseStatLine("15% increased chance to Shock")).toEqual({
      key: "#% increased chance to Shock",
      value: 15,
    });
    expect(parseStatLine("Immune to Poison")).toEqual({ key: "Immune to Poison", value: null });
    expect(parseStatLine("deal 15% increased Damage further than 6m").key).toBe(
      "deal #% increased Damage further than 6m"
    );
  });
});

describe("calculateNodeStats (PD.26)", () => {
  it("merges the same stat into one total with exact numbers", () => {
    const stats = calculateNodeStats(new Set(["a", "b", "c", "missing"]), tree);
    expect(stats.map((s) => [s.category, formatStat(s)])).toEqual([
      ["Offensive", "Projectiles deal 15% increased Damage with Hits against Enemies further than 6m"],
      ["Offensive", "Projectiles deal 10% increased Damage with Hits against Enemies further than 8m"],
      ["Offensive", "0.7% of Physical Attack Damage Leeched as Life"],
      ["Defensive", "20% increased Armour"],
      ["Defensive", "12% increased maximum Energy Shield"],
      ["Defensive", "8% increased Evasion Rating"],
      ["Other", "25% increased chance to Shock"],
      ["Other", "+10 to Strength"],
      ["Other", "Immune to Poison"],
    ]);
    expect(stats.find((s) => s.key === "Immune to Poison")?.value).toBeNull();
  });

  it("files Armour, Evasion and Energy Shield under defence", () => {
    expect(statCategory("#% increased Armour")).toBe("Defensive");
    expect(statCategory("#% increased Evasion Rating")).toBe("Defensive");
    expect(statCategory("#% faster start of Energy Shield Recharge")).toBe("Defensive");
    expect(statCategory("#% increased Attack Speed")).toBe("Offensive");
  });

  it("files Armour Break and damage against Energy Shield under offence (#65)", () => {
    expect(statCategory("#% increased Armour Break")).toBe("Offensive");
    expect(statCategory("[ArmourBreak|Break] #% increased [Armour|Armour]")).toBe("Offensive");
    expect(statCategory("#% increased Damage against Enemies with Energy Shield")).toBe("Offensive");
    expect(statCategory("#% increased Armour")).toBe("Defensive");
    expect(statCategory("#% reduced [ArmourBreak|Armour Break] taken")).toBe("Defensive");
    expect(statCategory("Defend with #% of [Armour] against [Critical|Critical Hits]")).toBe("Defensive");
  });
});
