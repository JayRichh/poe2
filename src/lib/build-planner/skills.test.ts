import { describe, expect, it } from "vitest";

import { filterSkills, parseSkills, skillTypeCounts } from "~/lib/build-planner/skills";

const raw = {
  Meditate: { name: "Meditate", type: "Spell", stats: ["Channels to Recharge Energy Shield."] },
  "Unbound Avatar": { name: "Unbound Avatar", type: "Buff", stats: ["Gain Unbound Avatar."] },
  "Time Snap": { name: "Time Snap", type: "Spell", stats: ["Resets cooldowns."] },
  Broken: { name: "Broken" },
  "Leap Slam": { name: "Leap Slam", description: "Jump into the air.", tags: ["Attack", "Slam"] },
};

describe("build-planner skills (PD.34)", () => {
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

describe("the shipped skills.json (#63)", () => {
  it("parses all 482 gems with a named type and keeps search and counts working", async () => {
    const data = (await import("../../../public/data/skills.json")).default;
    const skills = parseSkills(data);
    expect(skills).toHaveLength(482);
    expect(skills.every((s) => s.type && s.type !== "undefined")).toBe(true);
    expect(skillTypeCounts(skills).reduce((sum, t) => sum + t.count, 0)).toBe(482);
    expect(filterSkills(skills, null, skills[0].name).length).toBeGreaterThan(0);
  });
});
