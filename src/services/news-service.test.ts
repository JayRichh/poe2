import { describe, expect, it } from "vitest";

import { toListPost } from "~/services/news-service";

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

  it("keeps a short body whole", () => {
    const listed = toListPost(post("<p>short</p>"));
    expect(listed.content).toBe("<p>short</p>");
    expect(listed.contentCut).toBeUndefined();
    expect(listed.fullContent).toBeUndefined();
  });
});
