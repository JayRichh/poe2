import { describe, expect, it } from "vitest";

import { ascendancies, damageFocus, descriptionVersion } from "~/lib/ascendancies/data";

describe("descriptionVersion (issue #49)", () => {
  it("labels every description with the live game version", () => {
    expect(descriptionVersion()).toBe("1.0.1");
  });
});

describe("damageFocus", () => {
  it("keeps only entries that name a damage type, once each", () => {
    expect(damageFocus(ascendancies.titan)).toEqual([]);
    expect(damageFocus(ascendancies.infernalist)).toEqual(["Extra Fire damage"]);
    expect(damageFocus(ascendancies.knight)).toEqual([]);
    expect(damageFocus({ keyFeatures: ["Cold damage"], mechanics: ["Cold damage", "Guard"] })).toEqual(["Cold damage"]);
  });
});
