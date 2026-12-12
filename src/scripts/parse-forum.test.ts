import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

import { isPatchNoteTitle, parseForumThreads, parseStaffPost } from "./parse-forum";
import { toDocument } from "./scrape-guard";

const fixture = (name: string, url: string) =>
  toDocument(fs.readFileSync(path.join(__dirname, "__fixtures__", name), "utf8"), url);

describe("forum parsers (fixtures saved 2026-12-12)", () => {
  it("reads staff threads from forum 2212, newest first, including the 1.0.0 post", () => {
    const threads = parseForumThreads(
      fixture("forum-2212.html", "https://www.pathofexile.com/forum/view-forum/2212")
    );
    expect(threads.length).toBeGreaterThan(10);
    expect(threads[0]).toMatchObject({
      id: "4023062",
      url: "/forum/view-thread/4023062",
      author: "Stacey_GGG",
      date: "Dec 8, 2026, 2:49:05 PM",
    });
    expect(threads[0].title).toMatch(/^Content Update 1\.0\.0/);
    const notes = threads.filter((t) => isPatchNoteTitle(t.title));
    expect(notes.map((t) => t.id)).toContain("4016665");
    expect(notes.map((t) => t.title)).not.toContain("Server Maintenance");
  });

  it("reads the staff post body of a thread", () => {
    const post = parseStaffPost(
      fixture("thread-4023062.html", "https://www.pathofexile.com/forum/view-thread/4023062")
    );
    expect(post?.content).toContain("https://pathofexile2.com/community/post/683");
  });

  it("parses 0 rows from a page without a forum table", () => {
    expect(parseForumThreads(toDocument("<html><body></body></html>", "https://x.test/"))).toEqual(
      []
    );
  });
});

describe("scrapePatchNotes guard", () => {
  it("rejects when the forum list parses 0 rows and leaves patch-notes.json untouched", async () => {
    const { scrapePatchNotes } = await import("../../scripts/patch-notes-service");
    const guard = await import("./scrape-guard");
    vi.spyOn(guard, "politeFetch").mockResolvedValue("<html><body>moved</body></html>");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pn-guard-"));
    fs.writeFileSync(path.join(dir, "patch-notes.json"), "[]");
    await expect(scrapePatchNotes({ dataDir: dir })).rejects.toThrow(/0 thread rows/);
    expect(fs.readFileSync(path.join(dir, "patch-notes.json"), "utf8")).toBe("[]");
  });
});
