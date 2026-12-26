import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  mergeSkills,
  parseItemCards,
  parseKeywords,
  parseModifiers,
  parseSkillGems,
  parseVersionNotes,
  parseVersionPages,
} from "./parse-poe2db";
import { toDocument } from "./scrape-guard";

const fixture = (name: string, url: string) =>
  toDocument(fs.readFileSync(path.join(__dirname, "__fixtures__", name), "utf8"), url);

describe("poe2db parsers (fixtures saved 2026-12-12)", () => {
  const wands = fixture("poe2db-wands.html", "https://poe2db.tw/us/Wands");
  const gemsPage = fixture("poe2db-skill-gems.html", "https://poe2db.tw/us/Skill_Gems");

  it("reads cards from a page without tabs (Trial_Coins, saved 2026-12-13)", () => {
    const items = parseItemCards(
      fixture("poe2db-trial-coins.html", "https://poe2db.tw/us/Trial_Coins")
    );
    expect(items.map((i) => i.name)).toEqual(
      expect.arrayContaining(["Djinn Barya", "Test of Strength Barya", "Test of Will Barya"])
    );
    expect(items).toHaveLength(5);
    expect(items[0].tabSource).toBe("Trial Coins");
  });

  it("reads unique and base wands, skipping Ref and modifier tabs", () => {
    const items = parseItemCards(wands);
    expect(new Set(items.map((i) => i.tabSource))).toEqual(
      new Set(["Wands Unique /11", "Wands Item /19"])
    );
    expect(items.filter((i) => i.tabSource === "Wands Unique /11")).toHaveLength(11);
    expect(items[0]).toMatchObject({
      name: "The Wicked Quill",
      url: "/us/The_Wicked_Quill",
      requirements: { level: 1 },
      grantedSkill: { name: "Chaos Bolt", url: "/us/Chaos_Bolt" },
    });
    expect(items[0].icon).toBe(
      "https://cdn.poe2db.tw/image/art/2ditems/weapons/onehandweapons/wands/uniques/thewickedquill.webp"
    );
    expect(items[0].modifiers).toContain("+(60—100) to maximum Mana");
    expect(items.every((i) => i.name && i.url && i.icon)).toBe(true);
  });

  it("skips '<Category> Acronym' tabs and keeps other item tabs (#84)", () => {
    const card = (href: string, name: string) =>
      `<div class="d-flex border-top rounded"><div class="flex-shrink-0"><img src="x.webp"></div>` +
      `<div class="flex-grow-1"><a href="${href}">${name}</a></div></div>`;
    const doc = toDocument(
      '<ul><li><a class="nav-link" href="#SplinterItem">Splinter Item /1</a></li>' +
        '<li><a class="nav-link" href="#SplinterAcronym">Splinter Acronym</a></li>' +
        '<li><a class="nav-link" href="#Essence">Essence /95</a></li></ul>' +
        '<div class="tab-content">' +
        `<div id="SplinterItem" class="tab-pane">${card("Real_Splinter", "Real Splinter")}</div>` +
        `<div id="SplinterAcronym" class="tab-pane">${card("Loose_Thing", "Loose Thing")}</div>` +
        `<div id="Essence" class="tab-pane">${card("Real_Essence", "Real Essence")}</div>` +
        "</div>",
      "https://poe2db.tw/us/Splinters"
    );
    expect(parseItemCards(doc).map((i) => i.name)).toEqual(["Real Splinter", "Real Essence"]);
  });

  it("groups Modifiers Calc data into prefix and suffix families", () => {
    const mods = parseModifiers(wands);
    expect(mods.length).toBeGreaterThan(10);
    const mana = mods.find((m) => m.family === "IncreasedMana");
    expect(mana).toMatchObject({ type: "prefix", tags: ["mana"] });
    expect(mana?.tiers[0]).toEqual({
      name: "Beryl",
      level: 1,
      stats: ["+(10—14) to maximum Mana"],
    });
  });

  it("reads skill gems with tags, tier, description, icon and source", () => {
    const gems = parseSkillGems(gemsPage);
    expect(gems.length).toBeGreaterThan(400);
    expect(new Set(gems.map((g) => g.name)).size).toBe(gems.length);
    expect(gems.some((g) => g.name.startsWith("[DNT]"))).toBe(false);
    expect(gems[0]).toMatchObject({
      name: "Leap Slam",
      tier: 7,
      tags: ["Attack", "Melee", "Slam", "AoE", "Travel", "Payoff"],
      source: "https://poe2db.tw/us/Leap_Slam",
    });
    expect(gems[0].description).toMatch(/^Jump into the air/);
    expect(gems[0].iconUrl).toMatch(/^https:\/\/cdn\.poe2db\.tw\//);
  });

  it("merges skills by name and keeps the old local icon", () => {
    const merged = mergeSkills({ Meditate: { name: "Meditate", icon: "Meditate.png" } }, [
      { name: "Meditate", description: "d", tags: [], source: "s", iconUrl: "u" },
      { name: "Spark", description: "e", tags: [], source: "t" },
    ]);
    expect(merged.Meditate).toMatchObject({ icon: "Meditate.png", iconUrl: "u", description: "d" });
    expect(Object.keys(merged)).toEqual(["Meditate", "Spark"]);
  });

  it("parses 0 rows from an empty page", () => {
    const empty = toDocument("<html><body></body></html>", "https://poe2db.tw/us/X");
    expect(parseItemCards(empty)).toEqual([]);
    expect(parseModifiers(empty)).toEqual([]);
    expect(parseSkillGems(empty)).toEqual([]);
  });
});

describe("poe2db data version (fixture saved 2026-12-12)", () => {
  it("home page names the 1.0.0 league", () => {
    const html = fs.readFileSync(path.join(__dirname, "__fixtures__", "poe2db-home.html"), "utf8");
    expect(html).toContain('<a href="/us/Version_1.0.0">Version 1.0.0');
  });

  it("lists the version pages the home page links", () => {
    const home = fixture("poe2db-home.html", "https://poe2db.tw/us/");
    expect(parseVersionPages(home)).toEqual(["Version_1.0.0"]);
  });

  it("reads a version page's notes, unwrapping poe2db links and dropping heading anchors", () => {
    const doc = toDocument(
      '<div class="card-body markdown-body"><a href="marked?id=Version_1.0.0">Edit</a>' +
        '<div id="markContent"><h2>Campaign<a href="#campaign"></a></h2>' +
        '<p>Fixed <a href="Briarpatch" data-hover="?s=x">Briarpatch</a>.</p>' +
        '<a href="https://pathofexile2.com/purchase">Buy</a>' +
        '<img src="/image/a.webp"></div></div>',
      "https://poe2db.tw/us/Version_1.0.0"
    );
    expect(parseVersionNotes(doc)).toBe(
      "<h2>Campaign</h2><p>Fixed Briarpatch.</p>" +
        '<a href="https://pathofexile2.com/purchase">Buy</a>' +
        '<img src="https://poe2db.tw/image/a.webp">'
    );
    expect(parseVersionNotes(toDocument("<p>none</p>", "https://poe2db.tw/us/x"))).toBe("");
  });
});

describe("poe2db keywords (markup saved 2026-12-13)", () => {
  it("reads keyword names and plain-text definitions", () => {
    const doc = toDocument(
      '<div class="col"><div class="d-flex border-top rounded"><div class="flex-shrink-0"></div>' +
        '<div class="flex-grow-1 ms-2"><a href="Skill_Speed" class="strong fontinSmallCaps">Skill Speed</a>' +
        '<div class="fontinRegular">Stacks with <span class="KeywordPopups">Attack</span> Speed.</div>' +
        "</div></div></div>",
      "https://poe2db.tw/us/Keywords"
    );
    expect(parseKeywords(doc)).toEqual([
      { name: "Skill Speed", description: "Stacks with Attack Speed." },
    ]);
  });
});

describe("parseItemCards placeholders", () => {
  it("skips the game's [DNT] rows", () => {
    const card = (name: string) =>
      `<div class="d-flex border-top rounded"><div class="flex-shrink-0"><img src="x.webp"></div>` +
      `<div class="flex-grow-1"><a href="/us/${name.length}">${name}</a></div></div>`;
    const doc = toDocument(
      `<title>Staves - PoE2DB</title>${card("[DNT-UNUSED] Unused Staff")}${card("Ashen Staff")}`,
      "https://poe2db.tw/us/Staves"
    );
    expect(parseItemCards(doc).map((i) => i.name)).toEqual(["Ashen Staff"]);
  });
});
