import { ChevronLeft, Clock } from "lucide-react";

import { Suspense } from "react";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NewsLayout } from "~/components/news/NewsLayout";
import { Text } from "~/components/ui/Text";

import { JsonLd } from "~/components/seo/JsonLd";

import { articleJsonLd } from "~/utils/metadata";
import { NewsService } from "~/services/news-service";

import { demoteH1, sanitizeHtml } from "~/utils/sanitizeHtml";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const news = await NewsService.getNewsById(slug);
    if (!news) return {};

    const first = news.content.split("<br>")[0]?.replace(/<[^>]*>/g, "").trim() ?? "";
    // First line of a patch note is often just "Hotfix 2"; pad to a useful snippet.
    const description =
      first.length >= 80
        ? first.slice(0, 160)
        : `${news.title} for Path of Exile 2: the full official patch notes with balance changes, bug fixes and new content.`;
    return {
      title: news.title,
      description,
      alternates: {
        canonical: `/news/patch-notes/${news.slug || news.id}`,
      },
      openGraph: {
        title: news.title,
        description,
        type: "article",
        publishedTime: news.date,
        modifiedTime: news.date,
      },
    };
  } catch {
    return {};
  }
}

export default async function PatchNotePage({ params }: PageProps) {
  try {
    const { slug } = await params;
    const news = await NewsService.getNewsById(slug);
    if (!news || news.type !== "patch-note") notFound();

    const timeAgo = (date: string) => {
      const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);

      let interval = seconds / 31536000;
      if (interval > 1) return Math.floor(interval) + " years ago";
      interval = seconds / 2592000;
      if (interval > 1) return Math.floor(interval) + " months ago";
      interval = seconds / 86400;
      if (interval > 1) return Math.floor(interval) + " days ago";
      interval = seconds / 3600;
      if (interval > 1) return Math.floor(interval) + " hours ago";
      interval = seconds / 60;
      if (interval > 1) return Math.floor(interval) + " minutes ago";
      return Math.floor(seconds) + " seconds ago";
    };

    return (
      <>
      <JsonLd
        data={articleJsonLd(
          { headline: news.title, description: `${news.title} for Path of Exile 2: official patch notes.`, path: `/news/patch-notes/${news.slug || news.id}`, datePublished: news.date },
          [
            { name: "Home", path: "/" },
            { name: "Patch Notes", path: "/news/patch-notes" },
            { name: news.title, path: `/news/patch-notes/${news.slug || news.id}` },
          ]
        )}
      />
      <NewsLayout title={news.title}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Suspense
            fallback={
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              </div>
            }
          >
            <article className="prose prose-invert max-w-none">
              <div className="flex items-center gap-4 text-sm text-foreground/60 mb-8">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {timeAgo(news.date)}
                </div>
                <span className="text-foreground/40">•</span>
                <span>Patch Notes</span>
                {news.replies && (
                  <>
                    <span className="text-foreground/40">•</span>
                    <span>{news.replies} replies</span>
                  </>
                )}
              </div>

              <div className="space-y-6">
                <Text as="h1" variant="h1" className="!mt-0">
                  {news.title}
                </Text>

                {news.imageUrl && (
                  <div className="relative w-full h-64 mb-8">
                    <img
                      src={news.imageUrl}
                      alt={news.title}
                      width={768}
                      height={256}
                      decoding="async"
                      className="object-cover w-full h-full rounded-lg"
                    />
                  </div>
                )}

                <div
                  className="mt-8 prose prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: demoteH1(sanitizeHtml(news.content)) }}
                />

                {/* Back to Patch Notes Link */}
                <div className="mt-12 pt-6 border-t border-border/30">
                  <Link
                    href="/news/patch-notes"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back to Patch Notes
                  </Link>
                </div>
              </div>
            </article>
          </Suspense>
        </div>
      </NewsLayout>
      </>
    );
  } catch (error) {
    console.error("Error loading patch note:", error);
    notFound();
  }
}
