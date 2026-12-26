import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

import {
  attachPoe2dbNotes,
  attachedPoe2dbVersionPages,
  findMalformedNote,
  noteForVersion,
  poe2dbVersionUrl,
  savePatchNotes,
} from "../../scripts/patch-notes-service";
import type { NewsPost } from "../../scripts/patch-notes-service";

const post = (id: string, date: string, content = "x"): NewsPost => ({
  id,
  title: id,
  date,
  url: `https://example.test/${id}`,
  content,
  author: "a",
  type: "patch-note",
});

const poe2dbPage = (innerHtml: string) =>
  `<html><body><div class="card-body markdown-body"><div id="markContent">${innerHtml}</div></div></body></html>`;

describe("savePatchNotes", () => {
  it("keeps curated entries, updates scraped ones, sorts newest first", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pn-"));
    const file = path.join(dir, "patch-notes.json");
    fs.writeFileSync(
      file,
      JSON.stringify([post("poe2-0-4-0", "Dec 12, 2025"), post("100", "Sep 3, 2026", "old")])
    );
    await savePatchNotes([post("100", "Sep 3, 2026", "new"), post("200", "Oct 6, 2026")], dir);
    const out: NewsPost[] = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(out.map((p) => p.id)).toEqual(["200", "100", "poe2-0-4-0"]);
    expect(out[1].content).toBe("new");
    fs.rmSync(dir, { recursive: true });
  });
});

describe("findMalformedNote (#61)", () => {
  it("returns the id of a note with no content or a bad date, else undefined", () => {
    expect(findMalformedNote([post("a", "2026-12-01")])).toBeUndefined();
    expect(findMalformedNote([post("a", "2026-12-01"), post("b", "2026-12-02", "")])).toBe("b");
    expect(findMalformedNote([post("c", "not a date")])).toBe("c");
  });
});

describe("noteForVersion", () => {
  it("matches unattached forum notes and notes already sourced from that same poe2db version page", () => {
    const notes = [
      { ...post("1", "Dec 9, 2026"), title: "1.0.0b Hotfix" },
      { ...post("2", "Dec 8, 2026"), title: "Content Update 1.0.0 — Full Release" },
    ];
    expect(noteForVersion(notes, "Version_1.0.0")?.id).toBe("2");
    expect(noteForVersion(notes, "Version_1.0.0b")?.id).toBe("1");
    expect(noteForVersion(notes, "Version_1.0.0c")).toBeUndefined();

    // Already attached to the same poe2db page: still matched for refresh (#85).
    expect(
      noteForVersion([{ ...notes[1], source: poe2dbVersionUrl("Version_1.0.0") }], "Version_1.0.0")
        ?.id
    ).toBe("2");

    // Different custom source: left alone.
    expect(
      noteForVersion([{ ...notes[1], source: "https://other.example/notes" }], "Version_1.0.0")
    ).toBeUndefined();
  });
});

describe("attachedPoe2dbVersionPages", () => {
  it("collects unique poe2db Version_<x> pages from stored patch notes only", () => {
    const notes: NewsPost[] = [
      { ...post("1", "Dec 8, 2026"), source: "https://poe2db.tw/us/Version_1.0.0" },
      { ...post("2", "Dec 9, 2026"), source: "https://poe2db.tw/us/Version_1.0.0" },
      { ...post("3", "Dec 10, 2026"), source: "https://poe2db.tw/us/Version_1.0.0b" },
      { ...post("4", "Dec 11, 2026"), source: "https://other.example/us/Version_1.0.0c" },
      {
        ...post("5", "Dec 12, 2026"),
        type: "announcement",
        source: "https://poe2db.tw/us/Version_1.1.0",
      },
    ];
    expect(attachedPoe2dbVersionPages(notes)).toEqual(["Version_1.0.0", "Version_1.0.0b"]);
  });
});

describe("attachPoe2dbNotes (#85)", () => {
  it("attaches poe2db notes to a pointer post, skips unchanged refreshes, and updates when content differs", async () => {
    const pointerNote: NewsPost = {
      ...post("4023062", "Dec 8, 2026", "See full notes on pathofexile2.com"),
      title: "Content Update 1.0.0 — Path of Exile 2: Full Release",
    };

    const pages: Record<string, string> = {
      "https://poe2db.tw/us/": `<a href="/us/Version_1.0.0">1.0.0</a>`,
      "https://poe2db.tw/us/Version_1.0.0": poe2dbPage("<p>Initial release notes</p>"),
    };
    const fetchHtml = vi.fn(async (url: string) => {
      const html = pages[url];
      if (!html) throw new Error(`Unexpected URL ${url}`);
      return html;
    });

    // First run attaches full notes and records source.
    const first = await attachPoe2dbNotes([pointerNote], fetchHtml);
    expect(first).toHaveLength(1);
    expect(first[0]).toMatchObject({
      id: "4023062",
      title: pointerNote.title,
      date: pointerNote.date,
      content: "<p>Initial release notes</p>",
      source: "https://poe2db.tw/us/Version_1.0.0",
    });

    // Second run with identical remote content returns no updates so patch-notes.json stays untouched.
    const unchanged = await attachPoe2dbNotes(first, fetchHtml);
    expect(unchanged).toEqual([]);

    // Third run after poe2db adds lines returns the refreshed note while keeping forum metadata.
    pages["https://poe2db.tw/us/Version_1.0.0"] = poe2dbPage(
      "<p>Initial release notes</p><p>Added endgame balance line</p>"
    );
    const refreshed = await attachPoe2dbNotes(first, fetchHtml);
    expect(refreshed).toHaveLength(1);
    expect(refreshed[0].id).toBe("4023062");
    expect(refreshed[0].date).toBe("Dec 8, 2026");
    expect(refreshed[0].content).toBe(
      "<p>Initial release notes</p><p>Added endgame balance line</p>"
    );
    expect(refreshed[0].source).toBe("https://poe2db.tw/us/Version_1.0.0");
  });

  it("refreshes an already-attached poe2db note even after the home page drops its link", async () => {
    const attachedNote: NewsPost = {
      ...post("4023062", "Dec 8, 2026", "<p>Old notes</p>"),
      title: "Content Update 1.0.0 — Path of Exile 2: Full Release",
      source: "https://poe2db.tw/us/Version_1.0.0",
    };

    const fetchHtml = vi.fn(async (url: string) => {
      if (url === "https://poe2db.tw/us/") return "<html><body>No version links</body></html>";
      if (url === "https://poe2db.tw/us/Version_1.0.0") {
        return poe2dbPage("<p>Old notes</p><p>Hotfix addendum</p>");
      }
      throw new Error(`Unexpected URL ${url}`);
    });

    const refreshed = await attachPoe2dbNotes([attachedNote], fetchHtml);
    expect(refreshed).toHaveLength(1);
    expect(refreshed[0].content).toBe("<p>Old notes</p><p>Hotfix addendum</p>");
  });

  it("skips version pages without a matching forum note and throws if a version page has no notes body", async () => {
    const note: NewsPost = {
      ...post("1", "Dec 8, 2026", "<p>Old</p>"),
      title: "Content Update 1.0.0",
    };
    const warnSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const fetchUnmatched = vi.fn(async (url: string) => {
      if (url === "https://poe2db.tw/us/") return `<a href="/us/Version_9.9.9">9.9.9</a>`;
      throw new Error(`Should not fetch ${url}`);
    });
    expect(await attachPoe2dbNotes([note], fetchUnmatched)).toEqual([]);

    const fetchEmptyBody = vi.fn(async (url: string) => {
      if (url === "https://poe2db.tw/us/") return `<a href="/us/Version_1.0.0">1.0.0</a>`;
      return "<html><body><div>Empty markup</div></body></html>";
    });
    await expect(attachPoe2dbNotes([note], fetchEmptyBody)).rejects.toThrow(
      /no notes body found/
    );

    warnSpy.mockRestore();
  });

  it("keeps a stored note when its page is dead and still returns the others (#103)", async () => {
    const stored = (id: string, version: string): NewsPost => ({
      ...post(id, "Dec 17, 2026", "<p>Old</p>"),
      title: `${version.toLowerCase()} Patch Notes`,
      source: poe2dbVersionUrl(`Version_${version}`),
    });
    const warnSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const updated = await attachPoe2dbNotes(
      [stored("a", "1.0.0B"), stored("b", "1.0.0C")],
      async (url) => {
        if (url === "https://poe2db.tw/us/") return "<html></html>";
        if (url.endsWith("1.0.0B")) throw new Error("HTTP 404");
        return poe2dbPage("<p>New</p>");
      }
    );
    expect(updated.map((n) => [n.id, n.content])).toEqual([["b", "<p>New</p>"]]);
    warnSpy.mockRestore();
  });
});
