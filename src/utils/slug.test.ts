import { describe, expect, it } from "vitest";

import { generateSlug, getNameFromSlug } from "~/utils/slug";

describe("generateSlug", () => {
  it("strips leading and trailing whitespace instead of leaving hyphens", () => {
    expect(generateSlug(" Frost Wall ")).toBe("frost-wall");
    expect(generateSlug("  Hello  World! ")).toBe("hello-world");
  });

  it("removes punctuation and avoids dangling hyphens around stripped symbols", () => {
    expect(generateSlug("Chaos Orb: 20%!")).toBe("chaos-orb-20");
    expect(generateSlug(" - Frost -- Wall - ! ")).toBe("frost-wall");
  });

  it("collapses repeated whitespace into single hyphens", () => {
    expect(generateSlug("lightning   arrow\t\nbuild")).toBe("lightning-arrow-build");
  });

  it("returns an empty string for empty, whitespace-only, or punctuation-only input", () => {
    expect(generateSlug("")).toBe("");
    expect(generateSlug("   ")).toBe("");
    expect(generateSlug("!!!---")).toBe("");
  });

  it("round-trips cleanly through getNameFromSlug", () => {
    const slug = generateSlug("  Frost Wall  ");
    expect(slug).toBe("frost-wall");
    expect(getNameFromSlug(slug)).toBe("Frost Wall");
  });
});
