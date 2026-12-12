import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { loadTreeData } from "./loadTreeData";
import {
  buildTermRegex,
  cleanStatLines,
  cleanStatText,
  highlightStatHtml,
  keywordsForLines,
  skillsForLines,
} from "./textHighlighting";

describe("cleanStatText (PD.25)", () => {
  it("keeps the label of [Key|Label], the key of [Key], and drops braces and tags", () => {
    expect(cleanStatText("16% increased [Thorns|Thorns] damage")).toBe("16% increased Thorns damage");
    expect(cleanStatText("15% increased chance to [Shock]")).toBe("15% increased chance to Shock");
    expect(cleanStatText("Grants Skill: <underline>{Time Snap}")).toBe("Grants Skill: Time Snap");
    expect(cleanStatText("<p>[EnergyShield|Energy Shield] does not Recharge</p>")).toBe(
      "Energy Shield does not Recharge"
    );
  });

  it("splits multi-line stats into separate clean lines", () => {
    expect(
      cleanStatLines([
        "Excess Life Recovery from Regeneration is applied to [EnergyShield|Energy Shield]\n[EnergyShield|Energy Shield] does not Recharge",
        "",
      ])
    ).toEqual([
      "Excess Life Recovery from Regeneration is applied to Energy Shield",
      "Energy Shield does not Recharge",
    ]);
  });
});

describe("highlighting from keywords.json and skills.json (PD.27, PD.28)", () => {
  it("matches whole words only, longest term first, with escaped keys", () => {
    const re = buildTermRegex(["Heavy Stun", "heavy stunned", "a.b"])!;
    expect("Heavy Stunned enemies".match(re)).toEqual(["Heavy Stunned"]);
    expect("Heavy Stuns".match(re)).toBeNull();
    expect("axb a.b".match(re)).toEqual(["a.b"]);
    expect(buildTermRegex([])).toBeNull();
  });

  it("wraps skill and keyword names and escapes everything else", () => {
    expect(highlightStatHtml("Grants Skill: Time Snap")).toBe(
      'Grants Skill: <span class="is-skill">Time Snap</span>'
    );
    expect(highlightStatHtml("20% increased Armour <b>")).toBe(
      '20% increased <span class="is-keyword">Armour</span> &lt;b&gt;'
    );
    // "Armoured" is not the whole word "Armour".
    expect(highlightStatHtml("Armoured")).toBe("Armoured");
  });

  it("finds a node's skills and keywords, one entry per name", () => {
    expect(skillsForLines(["Grants Skill: Time Snap"]).map((s) => s.name)).toEqual(["Time Snap"]);
    expect(
      keywordsForLines(["Heavy Stunned enemies take more damage", "Causes Heavy Stun"]).map(
        (k) => k.name
      )
    ).toEqual(["Heavy Stun"]);
    expect(skillsForLines(["Meditate"])[0].icon).toBe("Meditate.png");
  });
});

describe("loadTreeData on the shipped 1.0.0 files (PD.25, PD.28, PD.32)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("leaves no markup in any stat line and types masteries as mastery", async () => {
    vi.stubGlobal("fetch", async (path: string) => {
      const body = readFileSync(join(process.cwd(), "public", path), "utf8");
      return new Response(body, { status: 200 });
    });

    const data = await loadTreeData();
    const nodes = Object.values(data.nodes);
    expect(nodes).toHaveLength(5422);

    const leftovers = nodes.flatMap((n) => n.description).filter((line) => /[[\]{}<>]/.test(line));
    expect(leftovers).toEqual([]);

    expect(nodes.filter((n) => n.type === "mastery")).toHaveLength(414);
    expect(data.nodes["slowed_enemies23_"].type).toBe("notable");
    expect(nodes.filter((n) => n.description.length === 0)).toHaveLength(541);

    const timeSnap = nodes.find((n) => n.description.includes("Grants Skill: Time Snap"));
    expect(timeSnap?.skills.map((s) => s.name)).toEqual(["Time Snap"]);
  });
});
