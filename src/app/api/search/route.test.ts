import { NextRequest } from "next/server";

import { describe, expect, it } from "vitest";

import { GET } from "./route";

const search = async (params: string) =>
  (await GET(new NextRequest(`http://localhost/api/search?${params}`))).json();

describe("GET /api/search", () => {
  it("finds a note and returns short excerpts, not bodies", async () => {
    const results = await search("q=Fracturing+Orb&section=patch-notes");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r: { section: string }) => r.section === "patch-notes")).toBe(true);
    expect(JSON.stringify(results).length).toBeLessThan(12_000);
    expect(results[0].matches[0].text.toLowerCase()).toContain("fracturing orb");
  });

  it("ignores an unknown section and an empty query", async () => {
    expect(await search("q=")).toEqual([]);
    expect(await search("q=!!!")).toEqual([]);
    expect((await search("q=titan&section=constructor")).length).toBeGreaterThan(0);
  });

  it("lists a patch note once and without stylesheet text", async () => {
    const results = await search("q=forbidden+rites");
    const urls = results.map((r: { url: string }) => r.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(JSON.stringify(results)).not.toContain(".newsPost");
  });

  it("does not match unrelated short words", async () => {
    expect(await search("q=zzqx")).toEqual([]);
  });
});
