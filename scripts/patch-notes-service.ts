import fs from "fs";
import path from "path";

import { isPatchNoteTitle, parseForumThreads, parseStaffPost } from "../src/scripts/parse-forum";
import { POE2DB_BASE, parseVersionNotes, parseVersionPages } from "../src/scripts/parse-poe2db";
import { politeFetch, toDocument } from "../src/scripts/scrape-guard";

interface NewsPost {
  id: string;
  title: string;
  date: string;
  url: string;
  content: string;
  author: string;
  lastBumped?: string;
  replies?: number;
  lastReplyBy?: string;
  lastReplyDate?: string;
  type: "announcement" | "patch-note";
  imageUrl?: string;
  /** Where `content` was read from, when that is not `url` (a poe2db copy of the notes). */
  source?: string;
}

type PatchNote = NewsPost;

const defaultDataDir = () => path.join(path.resolve(__dirname, ".."), "public", "data");

const FORUM_BASE = "https://www.pathofexile.com";

/**
 * Forum 2212 (Early Access Patch Notes) holds every PoE2 note up to the 1.0.0 pointer
 * post (thread 4023062, Dec 8 2026). From 1.0.0 on, GGG posts notes at
 * pathofexile2.com/community/post/<id>: a JavaScript-only page whose data comes from
 * /api/, which pathofexile2.com/robots.txt disallows, so they are not fetched. Their text
 * is read from poe2db.tw/us/Version_<x> instead (attachPoe2dbNotes, #44).
 */
const PATCHNOTES_FORUM_ID = process.env.POE2_PATCHNOTES_FORUM_ID ?? "2212";
const ANNOUNCEMENTS_FORUM_ID = process.env.POE2_ANNOUNCEMENTS_FORUM_ID ?? "2211";

async function scrapeForum(
  forumId: string,
  type: NewsPost["type"],
  knownIds: Set<string>
): Promise<NewsPost[]> {
  const listUrl = `${FORUM_BASE}/forum/view-forum/${forumId}`;
  const threads = parseForumThreads(toDocument(await politeFetch(listUrl), listUrl));
  if (threads.length === 0) throw new Error(`${listUrl}: parsed 0 thread rows (markup change?)`);
  const wanted = threads.filter(
    (t) => (type === "patch-note") === isPatchNoteTitle(t.title) && !knownIds.has(t.id)
  );

  const posts: NewsPost[] = [];
  for (const thread of wanted) {
    const url = `${FORUM_BASE}${thread.url}`;
    const post = parseStaffPost(toDocument(await politeFetch(url), url));
    if (!post) {
      console.error(`No staff post found in ${url}; skipped`);
      continue;
    }
    posts.push({ ...thread, url, type, ...post });
  }
  return posts;
}

/**
 * New patch notes from the official forum: threads already in patch-notes.json are not
 * re-fetched. Pass includeAnnouncements to also read forum 2211.
 */
export async function scrapePatchNotes(
  { includeAnnouncements = false, dataDir = defaultDataDir() } = {}
): Promise<NewsPost[]> {
  const known = (name: string) => {
    const file = path.join(dataDir, name);
    if (!fs.existsSync(file)) return new Set<string>();
    return new Set((JSON.parse(fs.readFileSync(file, "utf8")) as NewsPost[]).map((p) => p.id));
  };
  const notes = await scrapeForum(PATCHNOTES_FORUM_ID, "patch-note", known("patch-notes.json"));
  const news = includeAnnouncements
    ? await scrapeForum(ANNOUNCEMENTS_FORUM_ID, "announcement", known("announcements.json"))
    : [];
  return [...news, ...notes].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

/** Required fields of a scraped note; returns the first bad id, if any. */
export function findMalformedNote(posts: NewsPost[]): string | undefined {
  return posts.find(
    (p) => !p.id || !p.title || !p.content || Number.isNaN(new Date(p.date).getTime())
  )?.id;
}

const POE2DB_VERSION_URL_RE = /^https:\/\/poe2db\.tw\/us\/(Version_[\w.]+)$/;

/** Canonical poe2db URL for a `Version_<x>` page name. */
export function poe2dbVersionUrl(page: string): string {
  return `${POE2DB_BASE}/us/${page}`;
}

/** `Version_<x>` page names already attached via `source` on stored patch notes. */
export function attachedPoe2dbVersionPages(notes: NewsPost[]): string[] {
  const pages: string[] = [];
  for (const note of notes) {
    if (note.type !== "patch-note" || !note.source) continue;
    const match = note.source.match(POE2DB_VERSION_URL_RE);
    if (match?.[1]) pages.push(match[1]);
  }
  return [...new Set(pages)];
}

/**
 * The forum note for a poe2db version page: its title names the version ("Content Update 1.0.0").
 * Matches both unattached pointer posts and notes already sourced from that same poe2db page
 * so subsequent runs can refresh the body when poe2db adds new lines (#85).
 */
export function noteForVersion(notes: NewsPost[], page: string): NewsPost | undefined {
  const version = page.replace(/^Version_/, "").replace(/\./g, "\\.");
  // poe2db writes 1.0.0C where GGG writes 1.0.0c.
  const re = new RegExp(`(^|\\s)${version}(\\s|$)`, "i");
  const expectedSource = poe2dbVersionUrl(page);
  return notes.find(
    (n) =>
      n.type === "patch-note" &&
      (!n.source || n.source === expectedSource) &&
      re.test(n.title)
  );
}

/**
 * From 1.0.0 the forum holds only a pointer post per release. For each Version_<x> page the
 * poe2db home page links (as well as any previously attached poe2db Version_<x> pages), the
 * matching pointer post gets the full notes from poe2db as its content, keeping its forum id,
 * title and date. Entries whose content and source are unchanged are omitted so callers leave
 * patch-notes.json untouched. A page with no matching forum post is skipped: its date would
 * not come from a source. Add such a release to patch-notes.json by hand with its date and
 * `source`; later runs then refresh its text.
 */
export async function attachPoe2dbNotes(
  notes: NewsPost[],
  fetchHtml: (url: string) => Promise<string> = politeFetch
): Promise<NewsPost[]> {
  const home = `${POE2DB_BASE}/us/`;
  const homePages = parseVersionPages(toDocument(await fetchHtml(home), home));
  const attached = new Set(attachedPoe2dbVersionPages(notes));
  const pages = [...new Set([...homePages, ...attached])];
  const updated: NewsPost[] = [];
  let failed = 0;
  for (const page of pages) {
    const note = noteForVersion(notes, page);
    if (!note) {
      console.error(`${page}: no forum post names this version; skipped`);
      continue;
    }
    const url = poe2dbVersionUrl(page);
    let content: string;
    try {
      content = parseVersionNotes(toDocument(await fetchHtml(url), url));
      if (!content) throw new Error(`${url}: no notes body found (markup change?)`);
    } catch (error) {
      if (!attached.has(page)) throw error;
      // A dead page must not lose the other notes in the run (#103).
      console.error(`${page}: refresh failed, stored note kept (${error})`);
      failed++;
      continue;
    }
    if (note.content === content && note.source === url) continue;
    updated.push({ ...note, content, source: url });
  }
  if (failed > 1 && failed === attached.size)
    throw new Error(`all ${failed} stored poe2db pages failed to refresh (markup change?)`);
  return updated;
}

/** Union by id (incoming wins on a shared id), newest first. Curated entries survive. */
export function mergeById(existing: NewsPost[], incoming: NewsPost[]): NewsPost[] {
  const byId = new Map(existing.map((p) => [p.id, p]));
  for (const p of incoming) byId.set(p.id, p);
  return [...byId.values()].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

async function saveMerged(file: string, posts: NewsPost[]): Promise<void> {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let existing: NewsPost[] = [];
  if (fs.existsSync(file)) existing = JSON.parse(await fs.promises.readFile(file, "utf8"));
  await fs.promises.writeFile(file, JSON.stringify(mergeById(existing, posts), null, 2));
}

export async function savePatchNotes(posts: NewsPost[], dataDir = defaultDataDir()): Promise<void> {
  await saveMerged(
    path.join(dataDir, "patch-notes.json"),
    posts.filter((post) => post.type === "patch-note")
  );
}

export async function saveAnnouncements(
  posts: NewsPost[],
  dataDir = defaultDataDir()
): Promise<void> {
  await saveMerged(
    path.join(dataDir, "announcements.json"),
    posts.filter((post) => post.type === "announcement")
  );
}

export type { NewsPost, PatchNote };
