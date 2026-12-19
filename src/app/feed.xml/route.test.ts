import { describe, expect, it } from "vitest";

import { GET } from "./route";

describe("feed.xml", () => {
  it("escapes the type query param so it cannot inject XML elements", async () => {
    const res = await GET(new Request("https://www.poe2.dev/feed.xml?type=<script>alert(1)</script>"));
    const xml = await res.text();
    expect(xml).not.toContain("<script>");
    expect(xml).toContain("&lt;script&gt;alert(1)&lt;/script&gt; Feed");
  });
});
