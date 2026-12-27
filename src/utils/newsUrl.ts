import type { NewsPost } from "~/types/news";

import { generateSlug } from "./slug";

export function getNewsUrl(news: NewsPost): string {
  const slug = news.slug || generateSlug(news.title);
  return news.type === "patch-note" ? `/news/patch-notes/${slug}` : `/news/${slug}`;
}
