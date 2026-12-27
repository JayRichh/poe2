import { afterEach, describe, expect, it, vi } from "vitest";

import { formatUpdated, loadPrices, parseExchange } from "./load-prices";
import stored from "./prices.json";

const exchange = (primary: string, lines: unknown[], items: object[]) => ({
  core: { primary, rates: { chaos: 25 } },
  items,
  lines,
});

describe("parseExchange", () => {
  const items = [
    { id: "divine", name: "Divine Orb" },
    { id: "thin", name: "Regal Orb" },
    { id: "nope", name: "Not In Our List" },
  ];

  it("converts the primary value to chaos and applies the volume rule", () => {
    const out = parseExchange(
      exchange(
        "divine",
        [
          { id: "divine", primaryValue: 1, volumePrimaryValue: 900 },
          { id: "thin", primaryValue: 0.5, volumePrimaryValue: 3 },
          { id: "nope", primaryValue: 2, volumePrimaryValue: 900 },
        ],
        items
      )
    );
    expect(out).toEqual({ "Divine Orb": 25 });
  });

  it("uses a chaos primary as is and ignores malformed lines", () => {
    const out = parseExchange(
      exchange(
        "chaos",
        [{ id: "divine", primaryValue: "x", volumePrimaryValue: 900 }, null, { id: "divine", primaryValue: 7, volumePrimaryValue: 100 }],
        items
      )
    );
    expect(out).toEqual({ "Divine Orb": 7 });
  });

  it("throws without a chaos rate", () => {
    expect(() => parseExchange({ core: { primary: "divine", rates: {} } })).toThrow();
  });
});

describe("loadPrices", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("falls back to the stored snapshot when the fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await loadPrices()).toEqual(stored);
  });

  it("falls back when the response has the wrong shape", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ unexpected: true }) }));
    expect(await loadPrices()).toEqual(stored);
  });

  it("uses live prices and survives a failed extra type", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("index-state")) {
          return { ok: true, headers: new Headers(), json: async () => ({ economyLeagues: [{ name: "Test", indexed: true, hardcore: false }] }) };
        }
        if (!url.includes("type=Currency")) return { ok: false, status: 500 };
        const names = ["Divine Orb", "Exalted Orb", "Mirror of Kalandra"];
        return {
          ok: true,
          headers: new Headers({ date: "Sun, 27 Dec 2026 00:00:00 GMT" }),
          json: async () =>
            exchange(
              "chaos",
              names.map((n, i) => ({ id: n, primaryValue: 10 * (i + 1), volumePrimaryValue: 100 })),
              names.map((n) => ({ id: n, name: n }))
            ),
        };
      })
    );
    const data = await loadPrices();
    expect(data.league).toBe("Test");
    expect(data.date).toBe("2026-12-27T00:00:00.000Z");
    expect(data.chaos).toMatchObject({ "Chaos Orb": 1, "Divine Orb": 10, "Mirror of Kalandra": 30 });
  });
});

describe("formatUpdated", () => {
  it("shows time for a date-time and the bare date otherwise", () => {
    expect(formatUpdated("2026-12-27T03:14:15.000Z")).toBe("2026-12-27 03:14 UTC");
    expect(formatUpdated("2026-12-27")).toBe("2026-12-27");
  });
});
