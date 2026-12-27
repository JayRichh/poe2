import { type NextRequest, NextResponse } from "next/server";

import { sectionLabels } from "~/lib/shared/constants";
import { type SearchSection, searchContent } from "~/services/search-service";

const MAX_QUERY = 80;
const MAX_TEXT = 200;

/** Site search. It runs here so the browser does not download the full patch notes (#86). */
export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY);
  const section = request.nextUrl.searchParams.get("section");
  const results = await searchContent(query, {
    section:
      section && Object.hasOwn(sectionLabels, section) ? (section as SearchSection) : undefined,
    limit: 10,
  });
  return NextResponse.json(
    results.map((result) => ({
      ...result,
      description: result.description?.slice(0, MAX_TEXT),
      matchCount: result.matches.length,
      matches: result.matches
        .slice(0, 2)
        .map((match) => ({ ...match, text: excerpt(match.text, query) })),
    })),
    // Results change only with a deploy, which clears the CDN cache.
    { headers: { "Cache-Control": "public, s-maxage=86400" } }
  );
}

/** The part of a long text around the first hit. */
function excerpt(text: string, query: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= MAX_TEXT) return flat;
  const start = Math.max(0, flat.toLowerCase().indexOf(query.toLowerCase()) - 60);
  return (start > 0 ? "…" : "") + flat.slice(start, start + MAX_TEXT) + "…";
}
