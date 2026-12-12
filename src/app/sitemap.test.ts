import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "~/app/sitemap";
import { NewsService } from "~/services/news-service";
import type { NewsPost } from "~/types/news";

const post = (slug: string, title: string, content: string): NewsPost => ({
  id: slug,
  slug,
  title,
  url: `https://example.test/${slug}`,
  author: "GGG",
  date: "2026-10-28",
  type: "patch-note",
  content,
});

describe("sitemap news entries (PA.6)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("drops one-line hotfix notes and keeps fuller notes", async () => {
    vi.spyOn(NewsService, "getAllNews").mockResolvedValue([
      post("thin-hotfix", "0.5.5 Hotfix 6", "<ul>\n<li>Fixed an instance crash.</li>\n</ul>"),
      post("full-hotfix", "0.5.5 Hotfix 2", "<ul><li>Fixed a client crash.</li><li>Fixed an instance crash.</li></ul>"),
      post("short-patch", "0.5.4c Patch Notes", "<ul><li>One change.</li></ul>"),
    ]);
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls.some((u) => u.endsWith("/news/patch-notes/thin-hotfix"))).toBe(false);
    expect(urls.some((u) => u.endsWith("/news/patch-notes/full-hotfix"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/news/patch-notes/short-patch"))).toBe(true);
  });

  it("lists the build planner landing page (PA.1)", async () => {
    vi.spyOn(NewsService, "getAllNews").mockResolvedValue([]);
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain("https://www.poe2.dev/build-planner");
  });
});
