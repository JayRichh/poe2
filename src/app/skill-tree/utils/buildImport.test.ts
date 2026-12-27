import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { ascendanciesWithMeta } from "~/lib/ascendancies/data";

import nodesJson from "../../../../public/data/nodes.json";
import {
  ASCENDANCY_LIST,
  ASCENDANCY_IMAGE_SIZES,
  SKILL_TREE_IMAGE,
  ascendancyImage,
  filterKnownNodeIds,
  knownAscendancyName,
  normalizeAscendancy,
  parseTreeBuild,
  pruneUnknownNodes,
} from "./buildImport";

describe("parseTreeBuild", () => {
  it("imports official .build passives and Gemling Legionnaire", () => {
    expect(
      parseTreeBuild({
        name: "Untether",
        ascendancy: "Mercenary3",
        passives: [{ id: "attributes107" }, { id: "passive_keystone_mind_over_matter" }],
      })
    ).toEqual({
      name: "Untether",
      ascendancy: "Gemling Legionnaire",
      nodes: ["attributes107", "passive_keystone_mind_over_matter"],
      sourceFormat: "ggg-build",
    });
  });

  it("imports the poe2.dev planner wrapper without losing passive IDs", () => {
    const result = parseTreeBuild({
      name: "Wrapped",
      data: {
        passiveTree: {
          sourceAscendancyId: "Mercenary3",
          nodes: ["attributes107"],
        },
      },
    });
    expect(result.nodes).toEqual(["attributes107"]);
    expect(result.ascendancy).toBe("Gemling Legionnaire");
    expect(result.sourceFormat).toBe("poe2dev-planner");
  });

  it("continues to import the legacy skill-tree JSON format", () => {
    expect(parseTreeBuild({ nodes: ["K3"], ascendancy: "Stormweaver" }).sourceFormat).toBe(
      "poe2dev-tree"
    );
  });

  it("rejects malformed passive entries", () => {
    expect(() => parseTreeBuild({ passives: [{ nope: true }] })).toThrow(/Expected/);
  });
});

describe("normalizeAscendancy", () => {
  it("maps the GGG class slot identifier", () => {
    expect(normalizeAscendancy("Mercenary3")).toBe("Gemling Legionnaire");
  });

  it("returns a plain string for prototype-chain keys (no reflected DoS)", () => {
    for (const key of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
      const result = normalizeAscendancy(key);
      expect(typeof result).toBe("string");
      expect(result).toBe(key);
    }
  });

  it("falls back to 'None' for empty or non-string input", () => {
    expect(normalizeAscendancy("")).toBe("None");
    expect(normalizeAscendancy(undefined)).toBe("None");
    expect(normalizeAscendancy(42)).toBe("None");
  });
});

describe("filterKnownNodeIds", () => {
  const nodes = Object.assign(Object.create(null), { a: 1, b: 2 }) as object;
  const plain = { a: 1 } as object;

  it("drops __proto__, constructor and unknown ids", () => {
    expect(
      filterKnownNodeIds(["a", "__proto__", "constructor", "toString", "zzz", "b"], nodes)
    ).toEqual(["a", "b"]);
  });

  it("does not see inherited members on a plain object", () => {
    expect(filterKnownNodeIds(["__proto__", "constructor", "a"], plain)).toEqual(["a"]);
  });
});

describe("Abyssal Lich", () => {
  it("maps Witch3b", () => {
    expect(normalizeAscendancy("Witch3b")).toBe("Abyssal Lich");
  });
});

describe("1.0.0 Duelist and Shadow ascendancies", () => {
  it("maps the export ids to their names", () => {
    expect(normalizeAscendancy("Duelist1")).toBe("Master at Arms");
    expect(normalizeAscendancy("Duelist2")).toBe("Knight");
    expect(normalizeAscendancy("Shadow1")).toBe("Assassin");
    expect(normalizeAscendancy("Shadow2")).toBe("Infiltrator");
  });
});

describe("ASCENDANCY_LIST", () => {
  it("matches the list SkillTreeClient derives from the tree data (#76)", () => {
    const names = new Set(
      nodesJson.ascendancies.map((n) => n.class.charAt(0).toUpperCase() + n.class.slice(1))
    );
    expect(ASCENDANCY_LIST).toEqual(["None", ...Array.from(names).sort()]);
  });
});

describe("pruneUnknownNodes", () => {
  const nodes = { a: 1, b: 2 };

  it("drops junk ids that arrived before the tree loaded", () => {
    const pruned = pruneUnknownNodes(new Set(["__proto__", "constructor", "toString", "a"]), nodes);
    expect([...pruned]).toEqual(["a"]);
  });

  it("returns the same set when all ids are known", () => {
    const ids = new Set(["a", "b"]);
    expect(pruneUnknownNodes(ids, nodes)).toBe(ids);
  });
});

describe("ascendancy page links", () => {
  it("resolves every /ascendancies/<id> to a class in the tree data", () => {
    const treeClasses = new Set(
      (nodesJson as { ascendancies: Array<{ class?: string }> }).ascendancies.map((n) => n.class)
    );
    for (const { id } of ascendanciesWithMeta) {
      const name = knownAscendancyName(id);
      expect(name, id).toBeDefined();
      expect(treeClasses.has(name), id).toBe(true);
    }
  });

  it("rejects unknown and prototype-chain values", () => {
    for (const value of ["__proto__", "constructor", "nope", "", undefined]) {
      expect(knownAscendancyName(value)).toBeUndefined();
    }
  });
});

describe("ascendancy OG image sizes (#42)", () => {
  /** Width and height from a VP8X (extended) WebP header: 24-bit little-endian, stored minus one. */
  const webpSize = (file: string) => {
    const b = readFileSync(file);
    expect(b.toString("ascii", 12, 16)).toBe("VP8X");
    return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  };

  it("lists every public/ascendancies webp with its real pixel size", () => {
    const dir = resolve(process.cwd(), "public/ascendancies");
    const files = readdirSync(dir).filter((f) => f.endsWith(".webp"));
    expect(files.map((f) => f.replace(/\.webp$/, "")).sort()).toEqual(Object.keys(ASCENDANCY_IMAGE_SIZES).sort());
    for (const f of files) {
      const side = ASCENDANCY_IMAGE_SIZES[f.replace(/\.webp$/, "")];
      expect(webpSize(resolve(dir, f))).toEqual({ width: side, height: side });
    }
  });

  it("the fallback public/skill-tree.png has the size SKILL_TREE_IMAGE reports", () => {
    // PNG IHDR: big-endian width at byte 16, height at byte 20.
    const b = readFileSync(resolve(process.cwd(), "public/skill-tree.png"));
    expect({ width: b.readUInt32BE(16), height: b.readUInt32BE(20) }).toEqual({
      width: SKILL_TREE_IMAGE.width,
      height: SKILL_TREE_IMAGE.height,
    });
  });

  it("returns the art with its size, or null when there is none", () => {
    expect(ascendancyImage("Blood Mage")).toEqual({ url: "/ascendancies/bloodmage.webp", width: 1500, height: 1500 });
    expect(ascendancyImage("Lich")).toEqual({ url: "/ascendancies/lich.webp", width: 1500, height: 1500 });
    expect(ascendancyImage("None")).toBeNull();
  });
});
