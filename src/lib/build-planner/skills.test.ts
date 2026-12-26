import { describe, expect, it } from "vitest";

import {
  filterSkills,
  parseSkills,
  readSkillGroups,
  skillTypeCounts,
} from "~/lib/build-planner/skills";

const raw = {
  Meditate: { name: "Meditate", type: "Spell", stats: ["Channels to Recharge Energy Shield."] },
  "Unbound Avatar": { name: "Unbound Avatar", type: "Buff", stats: ["Gain Unbound Avatar."] },
  "Time Snap": { name: "Time Snap", type: "Spell", stats: ["Resets cooldowns."] },
  Broken: { name: "Broken" },
  "Leap Slam": { name: "Leap Slam", description: "Jump into the air.", tags: ["Attack", "Slam"] },
};

describe("build-planner skills", () => {
  const skills = parseSkills(raw);

  it("parses keyed JSON and drops malformed entries", () => {
    expect(skills.map((s) => s.name)).toEqual(["Meditate", "Unbound Avatar", "Time Snap", "Leap Slam"]);
    expect(skills[3]).toMatchObject({ type: "Attack", stats: ["Jump into the air."] });
    expect(parseSkills(null)).toEqual([]);
  });

  it("counts skills per type from the data", () => {
    expect(skillTypeCounts(skills)).toEqual([
      { type: "Spell", count: 2 },
      { type: "Buff", count: 1 },
      { type: "Attack", count: 1 },
    ]);
  });

  it("filters by type and by name or stat text", () => {
    expect(filterSkills(skills, "Spell", "").map((s) => s.name)).toEqual(["Meditate", "Time Snap"]);
    expect(filterSkills(skills, null, "energy shield").map((s) => s.name)).toEqual(["Meditate"]);
    expect(filterSkills(skills, "Buff", "time")).toEqual([]);
    expect(filterSkills(skills, null, "  TIME ").map((s) => s.name)).toEqual(["Time Snap"]);
  });
});

describe("readSkillGroups (#59)", () => {
  const empty = [null, null, null, null, null];

  it("turns each gem of a pre-1.0 per-item grid into its own skill", () => {
    const old = {
      Weapon: [{ itemId: "Spark", name: "Spark" }, { itemId: null, name: null }],
      Helmet: [{ itemId: "Leap Slam", name: "Leap Slam" }],
    };
    expect(readSkillGroups(old)).toEqual([
      { skill: "Spark", supports: empty },
      { skill: "Leap Slam", supports: empty },
    ]);
  });

  it("round-trips the current shape and always returns five supports", () => {
    const groups = [{ skill: "Spark", supports: ["Pierce I", null, null, null, null] }];
    expect(readSkillGroups(JSON.parse(JSON.stringify({ groups })))).toEqual(groups);
    expect(readSkillGroups({ groups: [{ skill: "Spark", supports: Array(9).fill("x") }] })[0].supports).toHaveLength(5);
  });

  it("survives malformed shared data", () => {
    for (const bad of [null, 3, "x", [], {}, { Weapon: [null, 4] }, { groups: [null, 1] }])
      expect(readSkillGroups(bad)).toEqual([]);
    expect(readSkillGroups({ groups: [{ skill: 4 }] })).toEqual([{ skill: null, supports: empty }]);
  });
});

describe("the shipped skills.json (#63)", () => {
  it("parses all 538 gems with a named type and keeps search and counts working", async () => {
    const data = (await import("../../../public/data/skills.json")).default;
    const skills = parseSkills(data);
    expect(skills).toHaveLength(538);
    expect(skills.every((s) => s.type && s.type !== "undefined")).toBe(true);
    expect(skillTypeCounts(skills).reduce((sum, t) => sum + t.count, 0)).toBe(538);
    expect(filterSkills(skills, null, skills[0].name).length).toBeGreaterThan(0);
  });
});
