import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsContent } from "~/components/news/NewsContent";
import { NewsLayout } from "~/components/news/NewsLayout";

import { NewsService, toListPost } from "~/services/news-service";
import type { NewsPost, NewsQueryParams } from "~/types/news";

export const metadata: Metadata = {
  title: "News & Updates",
  description:
    "Stay updated with the latest Path of Exile 2 news, patch notes, community announcements, event schedules, and marketplace updates affecting builds, skills, and mechanics.",
  alternates: {
    canonical: "/news",
  },
  openGraph: {
    title: "POE2 News & Updates",
    description:
      "The Path of Exile 2 news hub: latest updates, patch notes, and community announcements.",
    type: "website",
    images: ["/android-chrome-512x512.png"],
  },
};

export const revalidate = 3600; // Revalidate every hour

interface PageProps {
  searchParams:
    | Promise<{
        category?: string;
        source?: string;
        timeRange?: string;
        page?: string;
        itemsPerPage?: string;
      }>
    | undefined;
}

export default async function NewsPage({ searchParams }: PageProps) {
  if (!searchParams) return null;

  try {
    // Await searchParams before using
    const params = await searchParams;
    const { category, page, itemsPerPage, timeRange } = params;

    // Convert pagination params
    const queryParams: NewsQueryParams = {
      page: page ? parseInt(page) : 1,
      itemsPerPage: itemsPerPage ? parseInt(itemsPerPage) : 10,
      timeRange,
    };

    // Add type filter based on category
    if (category === "announcements") {
      queryParams.type = "announcement";
    } else if (category === "patch-notes") {
      queryParams.type = "patch-note";
    }

    // Get paginated news
    const paginatedNews = await NewsService.getLatestNews(queryParams);

    // Get featured items (latest from each category) only for main view
    let featuredNews: NewsPost[] = [];
    if (!category) {
      const [announcements, patchNotes] = await Promise.all([
        NewsService.getLatestNews({
          type: "announcement",
          itemsPerPage: 1,
          page: 1,
          timeRange,
        }),
        NewsService.getLatestNews({
          type: "patch-note",
          itemsPerPage: 1,
          page: 1,
          timeRange,
        }),
      ]);
      featuredNews = [...announcements.items, ...patchNotes.items].filter(Boolean).map((post) => toListPost(post));
    }

    // Get category counts for tabs (respect timeRange filter)
    const [announcementsCount, patchNotesCount, dataAsOf] = await Promise.all([
      NewsService.getLatestNews({ type: "announcement", itemsPerPage: 1, timeRange }).then(
        (r) => r.metadata.totalItems
      ),
      NewsService.getLatestNews({ type: "patch-note", itemsPerPage: 1, timeRange }).then(
        (r) => r.metadata.totalItems
      ),
      NewsService.getDataAsOf(),
    ]);

    const asOfLabel = dataAsOf
      ? `Path of Exile 2 news archive — latest entry as of ${new Date(dataAsOf).toLocaleDateString(
          "en-US",
          { year: "numeric", month: "long", day: "numeric" }
        )}`
      : "Path of Exile 2 news and announcements";

    return (
      <NewsLayout titleAs="h1" title="News" description={asOfLabel}>
        <NewsContent
          news={{ ...paginatedNews, items: paginatedNews.items.map((post) => toListPost(post)) }}
          featuredNews={featuredNews}
          categoryCounts={{
            announcements: announcementsCount,
            patchNotes: patchNotesCount,
          }}
        />
      </NewsLayout>
    );
  } catch (error) {
    console.error("Error loading news:", error);
    notFound();
  }
}
