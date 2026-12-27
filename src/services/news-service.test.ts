import { describe, expect, it } from "vitest";

import { NewsService, isAvatar, toListPost } from "~/services/news-service";

import type { NewsPost } from "~/types/news";

const post = (content: string): NewsPost => ({
  id: "1",
  title: "1.0.0",
  date: "2026-12-12",
  url: "",
  content,
  author: "GGG",
  type: "patch-note",
  processedContent: "First line",
  fullContent: content,
});

describe("toListPost", () => {
  it("cuts a long body at a block end and drops fullContent", () => {
    const long = "<p>" + "a".repeat(950) + "</p>" + "<p>more</p>".repeat(5000);
    const listed = toListPost(post(long));
    expect(listed.content).toBe("<p>" + "a".repeat(950) + "</p>...");
    expect(listed.contentCut).toBe(true);
    expect(listed.fullContent).toBeUndefined();
    expect(listed.processedContent).toBe("First line");
  });

  it("sanitizes both cut and whole bodies", () => {
    const attack = '<img src="x" onerror="alert(1)"><script>alert(1)</script>';
    for (const body of [attack, attack + "<p>more</p>".repeat(5000)]) {
      expect(toListPost(post(body)).content).not.toMatch(/onerror|<script/);
    }
  });

  it("keeps a short body whole", () => {
    const listed = toListPost(post("<p>short</p>"));
    expect(listed.content).toBe("<p>short</p>");
    expect(listed.contentCut).toBeUndefined();
    expect(listed.fullContent).toBeUndefined();
  });
});

describe("processedContent", () => {
  it("caps the preview of the 1.0.0 notes", async () => {
    const note = await NewsService.getNewsById("4023062");
    expect(note?.content.length).toBeGreaterThan(100_000);
    expect(note?.processedContent?.length).toBeLessThanOrEqual(501);
  });
});

describe("isAvatar", () => {
  it("spots a forum avatar address and leaves a real news picture alone", () => {
    expect(isAvatar("https://web.poecdn.com/gen/image/WzAsMSx7ImlkIjo1NzIsInNpemUiOiJhdmF0YXIifV0/a41a076c1e/Avatar.webp")).toBe(true);
    expect(isAvatar("https://web.poecdn.com/gen/image/WzAsMSx7ImlkIjoyNCwic2l6ZSI6ImF2YXRhciJ9XQ/217ae4d1ca/Path_of_Exile_Gallery_Image.webp")).toBe(true);
    expect(isAvatar("https://web.poecdn.com/public/news/2026-08-27/055Infographic.png")).toBe(false);
    expect(isAvatar(undefined)).toBe(false);
  });
});
