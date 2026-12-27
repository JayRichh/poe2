import { describe, expect, it } from "vitest";

import patchNotes from "../../public/data/patch-notes.json";
import { listPostHtml, previewHtml, sanitizeHtml } from "./sanitizeHtml";

describe("sanitizeHtml", () => {
  it.each([
    ["<script>alert(1)</script>ok", "ok"],
    ['<img src="x" onerror="alert(1)">', '<img src="x" />'],
    ['<a href="javascript:alert(1)">x</a>', "<a>x</a>"],
    ['<a href="java&#10;script:alert(1)">x</a>', "<a>x</a>"],
    ['<iframe src="https://evil.example"></iframe>', ""],
    ["<svg><style><img src=x onerror=alert(1)></style></svg>", ""],
    ['<img src="data:text/html,x">', "<img />"],
    ['<p style="position:fixed" onclick="x()">t</p>', "<p>t</p>"],
  ])("strips active markup from %s", (dirty, clean) => {
    expect(sanitizeHtml(dirty)).toBe(clean);
  });

  it("handles missing content", () => {
    expect(sanitizeHtml(undefined)).toBe("");
  });

  it("keeps the text and lists of every stored note and nothing active", () => {
    for (const note of patchNotes) {
      const html = sanitizeHtml(note.content);
      expect(html).not.toMatch(/<(script|style|iframe|form|input)|\son\w+=|javascript:/i);
      expect(html.match(/<li/g)?.length).toBe(note.content.match(/<li/g)?.length);
    }
  });

  it("sanitizes the list and preview forms", () => {
    expect(listPostHtml("a<br><br>b<script>1</script>")).not.toContain("script");
    expect(previewHtml("<h3>1.0.1</h3><b onclick=x>a</b><br><br>rest")).toBe("<b>a</b>");
  });
});
