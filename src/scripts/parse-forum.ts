/** Parsers for pathofexile.com forum pages (server-rendered HTML). */

export interface ForumThread {
  id: string;
  title: string;
  url: string;
  date: string;
  author: string;
  replies: number;
  lastReplyBy?: string;
  lastReplyDate?: string;
}

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim() ?? "";

/** Thread rows of a view-forum page. Staff threads only (they carry a staff author link). */
export function parseForumThreads(doc: Document): ForumThread[] {
  return Array.from(doc.querySelectorAll(".forumTable tbody tr"))
    .map((row) => {
      const link = row.querySelector(".thread .title a");
      const href = link?.getAttribute("href") ?? "";
      return {
        id: href.match(/view-thread\/(\d+)/)?.[1] ?? "",
        title: text(link),
        url: href,
        date: text(row.querySelector(".postBy .post_date")).replace(/^,\s*/, ""),
        author: text(row.querySelector(".postBy .profile-link.staff a")),
        replies: parseInt(text(row.querySelector(".views span")) || "0", 10),
        lastReplyBy: text(row.querySelector(".last_post .profile-link a")) || undefined,
        lastReplyDate: text(row.querySelector(".last_post .post_date a")) || undefined,
      };
    })
    .filter((t) => t.id && t.author);
}

/** Patch notes, hotfixes and content updates (the 1.0.0 "Content Update" post has no "patch notes" in its title). */
export const isPatchNoteTitle = (title: string) => /patch notes|hotfix|content update/i.test(title);

/** First staff post of a view-thread page. */
export function parseStaffPost(doc: Document): { content: string; imageUrl?: string } | null {
  const post = doc.querySelector("tr.newsPost") ?? doc.querySelector("tr.staff");
  const content = post?.querySelector(".content");
  if (!post || !content) return null;
  // Only a picture from the post body: the poster's avatar is tiny and is not a banner.
  const img = content.querySelector("img")?.getAttribute("src") ?? undefined;
  return { content: content.innerHTML.trim(), imageUrl: img };
}
