import fs from "fs";
import path from "path";

import { isPatchNoteTitle, parseForumThreads, parseStaffPost } from "../src/scripts/parse-forum";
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
}

type PatchNote = NewsPost;

const defaultDataDir = () => path.join(path.resolve(__dirname, ".."), "public", "data");

const FORUM_BASE = "https://www.pathofexile.com";

/**
 * Forum 2212 (Early Access Patch Notes) holds every PoE2 note up to the 1.0.0 pointer
 * post (thread 4023062, Dec 8 2026). From 1.0.0 on, GGG posts notes at
 * pathofexile2.com/community/post/<id>: a JavaScript-only page whose data comes from
 * /api/, which pathofexile2.com/robots.txt disallows. Those are not scraped (P-E rule:
 * no browser automation, no robots-disallowed paths).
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

/** Union by id (incoming wins on a shared id), newest first. Curated entries survive. */
/** Required fields of a scraped note; returns the first bad id, if any. */
export function findMalformedNote(posts: NewsPost[]): string | undefined {
  return posts.find(
    (p) => !p.id || !p.title || !p.content || Number.isNaN(new Date(p.date).getTime())
  )?.id;
}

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
