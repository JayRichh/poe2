import { describe, expect, it } from "vitest";

import { filterSkills, parseSkills, skillTypeCounts } from "~/lib/build-planner/skills";

const raw = {
  Meditate: { name: "Meditate", type: "Spell", stats: ["Channels to Recharge Energy Shield."] },
  "Unbound Avatar": { name: "Unbound Avatar", type: "Buff", stats: ["Gain Unbound Avatar."] },
  "Time Snap": { name: "Time Snap", type: "Spell", stats: ["Resets cooldowns."] },
  Broken: { name: "Broken" },
};

describe("build-planner skills (PD.34)", () => {
  const skills = parseSkills(raw);

  it("parses keyed JSON and drops malformed entries", () => {
    expect(skills.map((s) => s.name)).toEqual(["Meditate", "Unbound Avatar", "Time Snap"]);
    expect(parseSkills(null)).toEqual([]);
  });

  it("counts skills per type from the data", () => {
    expect(skillTypeCounts(skills)).toEqual([
      { type: "Spell", count: 2 },
      { type: "Buff", count: 1 },
    ]);
  });

  it("filters by type and by name or stat text", () => {
    expect(filterSkills(skills, "Spell", "").map((s) => s.name)).toEqual(["Meditate", "Time Snap"]);
    expect(filterSkills(skills, null, "energy shield").map((s) => s.name)).toEqual(["Meditate"]);
    expect(filterSkills(skills, "Buff", "time")).toEqual([]);
    expect(filterSkills(skills, null, "  TIME ").map((s) => s.name)).toEqual(["Time Snap"]);
  });
});
