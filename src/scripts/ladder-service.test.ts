import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { parseLadderRows, saveLadderStats } from "./ladder-service";
import type { LadderStats } from "./ladder-service";
import { toDocument } from "./scrape-guard";

describe("ladder scraper (fixture saved 2026-12-12)", () => {
  it("parses 0 rows from the official ladder page, which is a JavaScript-only shell", () => {
    const html = fs.readFileSync(
      path.join(__dirname, "__fixtures__", "poe2-ladder-standard.html"),
      "utf8"
    );
    expect(html).toContain('<div id="app"></div>');
    expect(parseLadderRows(toDocument(html, "https://pathofexile2.com/ladder/Standard"))).toEqual(
      []
    );
  });

  it("reads rows from server-rendered ladder markup", () => {
    const doc = toDocument(
      '<table><tr class="league-ladder__entry"><td>1</td><td><a>acc</a></td><td>char</td><td>Titan</td><td>98</td><td>1,234</td></tr></table>',
      "https://x.test/"
    );
    expect(parseLadderRows(doc)).toEqual([
      { rank: 1, account: "acc", character: "char", class: "Titan", level: 98, experience: 1234 },
    ]);
  });

  it("refuses to write an empty snapshot and leaves the file untouched", async () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ladder-")), "ladder-stats.json");
    fs.writeFileSync(file, "old");
    const empty: LadderStats = {
      timestamp: "t",
      ladders: {},
      overall: { total: 0, distribution: [] },
    };
    await expect(saveLadderStats(empty, file)).rejects.toThrow(/0 rows/);
    expect(fs.readFileSync(file, "utf8")).toBe("old");
  });
});
