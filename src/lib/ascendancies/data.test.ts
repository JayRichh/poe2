import { describe, expect, it } from "vitest";

import { ascendancies, damageFocus, descriptionVersion } from "~/lib/ascendancies/data";

describe("descriptionVersion (issue #49)", () => {
  it("labels 1.0 additions with 1.0.0 and older text with 0.5.x", () => {
    expect(descriptionVersion(ascendancies.knight)).toBe("1.0.0");
    expect(descriptionVersion(ascendancies.titan)).toBe("0.5.x");
    expect(descriptionVersion({ introduced: "0.5.0" })).toBe("0.5.x");
  });
});

describe("damageFocus (PD.16)", () => {
  it("keeps only entries that name a damage type, once each", () => {
    expect(damageFocus(ascendancies.titan)).toEqual(["Physical damage"]);
    expect(damageFocus(ascendancies.infernalist)).toEqual(["Fire and chaos damage", "Fire damage scaling"]);
    expect(damageFocus(ascendancies.knight)).toEqual([]);
    expect(damageFocus({ keyFeatures: ["Cold damage"], mechanics: ["Cold damage", "Guard"] })).toEqual(["Cold damage"]);
  });
});
