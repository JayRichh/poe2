import { describe, expect, it } from "vitest";

import { computeActionSpeed, computeMovementSpeed } from "~/lib/speed";

import { speedResultsText } from "./results-text";

describe("speedResultsText", () => {
  it("summarises movement and attack speed with the panel's values", () => {
    const movement = computeMovementSpeed({
      baseRunSpeed: 100,
      modifiers: [{ label: "Boots", percent: 25 }],
    });
    const action = computeActionSpeed({
      baseAps: 1.5,
      increasedModifiers: [{ label: "Gloves", percent: 20 }],
    });

    const text = speedResultsText(movement, action, "attack");

    expect(text).toContain("Effective movement speed: 125.0%");
    expect(text).toContain("  Boots: +25%");
    expect(text).toContain("Effective attack speed: 1.80 APS");
    expect(text).toContain("Time per attack: 0.556s");
  });
});
