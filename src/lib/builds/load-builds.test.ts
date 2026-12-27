import { afterEach, describe, expect, it, vi } from "vitest";

import stored from "./build-stats.json";
import { loadBuilds, parseBuildState } from "./load-builds";

const row = (leagueName: string, total: number, statistics: unknown[], hardcore = false) => ({
  leagueName,
  total,
  hardcore,
  statistics,
});
const stat = (c: string, percentage: number) => ({ class: c, percentage, trend: 1 });

describe("parseBuildState", () => {
  const state = {
    leagueBuilds: [
      row("HC Test", 50, [stat("Titan", 9), stat("Lich", 12), { class: 5, percentage: 1 }, stat("Bad", NaN)], true),
      row("Test", 1000, [stat("Knight", 8), stat("Titan", 20)]),
      row("Standard", 800, [stat("Knight", 30)]),
      row("SSF Test", 0, [stat("Knight", 30)]),
      row("Private (PL1)", 2, []),
    ],
  };

  it("keeps the season's variants in tab order, sorted, with bad rows dropped", () => {
    const leagues = parseBuildState(state, "Test");
    expect(leagues.map((l) => l.label)).toEqual(["Softcore", "Hardcore"]);
    expect(leagues[0].classes.map((c) => c.class)).toEqual(["Titan", "Knight"]);
    expect(leagues[1].classes.map((c) => c.class)).toEqual(["Lich", "Titan"]);
    expect(leagues[1].hardcore).toBe(true);
  });

  it("returns nothing for a garbage payload", () => {
    expect(parseBuildState(null, "Test")).toEqual([]);
    expect(parseBuildState({ leagueBuilds: "x" }, "Test")).toEqual([]);
  });
});

describe("loadBuilds", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("falls back to the stored data when the fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await loadBuilds()).toEqual(stored);
  });

  it("stored data covers the season's leagues", () => {
    expect(stored.leagues.length).toBeGreaterThan(0);
    expect(stored.leagues[0].classes.length).toBeGreaterThan(0);
  });
});
