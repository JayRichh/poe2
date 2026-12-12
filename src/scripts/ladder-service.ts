import { dataFile, politeFetch, toDocument, writeIfSane } from "./scrape-guard";

interface LadderEntry {
  rank: number;
  account: string;
  character: string;
  class: string;
  level: number;
  experience: number;
}

interface ClassDistribution {
  className: string;
  count: number;
  percentage: number;
}

interface LadderStats {
  timestamp: string;
  ladders: {
    [key: string]: {
      total: number;
      distribution: ClassDistribution[];
    };
  };
  overall: {
    total: number;
    distribution: ClassDistribution[];
  };
}

// Source: the official PoE2 ladder at pathofexile2.com/ladder/<league>. Checked
// 2026-12-12: those pages are a JavaScript-only shell (`<div id="app">`) and their data
// comes from /api/ and /ladder/export-csv/, both disallowed by pathofexile2.com/robots.txt.
// So this scraper parses 0 rows today and exits non-zero without touching the file
// (data rule: no browser automation, no robots-disallowed paths). The row selector is
// the pre-1.0 one and is unverified against any current server-rendered markup.
const LADDER_BASE_URL = "https://pathofexile2.com/ladder";

const LADDER_LEAGUES: Record<string, string> = {
  Standard: "Standard",
  Hardcore: "Hardcore",
  SSF: "Solo Self-Found",
  "HC SSF": "Hardcore SSF",
};

/** Ladder rows of a server-rendered ladder page. */
export function parseLadderRows(doc: Document): LadderEntry[] {
  return Array.from(doc.querySelectorAll(".league-ladder__entry")).map((row) => {
    const cells = row.querySelectorAll("td");
    return {
      rank: parseInt(cells[0]?.textContent || "0", 10),
      account: cells[1]?.querySelector("a")?.textContent?.trim() || "",
      character: cells[2]?.textContent?.trim() || "",
      class: cells[3]?.textContent?.trim() || "",
      level: parseInt(cells[4]?.textContent || "0", 10),
      experience: parseInt(cells[5]?.textContent?.replace(/,/g, "") || "0", 10),
    };
  });
}

async function scrapeLadder(url: string): Promise<LadderEntry[]> {
  const rows = parseLadderRows(toDocument(await politeFetch(url), url));
  if (rows.length === 0)
    throw new Error(`${url}: parsed 0 ladder rows; ladder-stats.json untouched`);
  return rows;
}

export function calculateDistribution(entries: LadderEntry[]): ClassDistribution[] {
  const classCounts = entries.reduce(
    (acc, entry) => {
      acc[entry.class] = (acc[entry.class] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const total = entries.length;
  const distribution = Object.entries(classCounts)
    .map(([className, count]) => ({
      className,
      count,
      percentage: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  return distribution;
}

export async function scrapeLadderStats(): Promise<LadderStats> {
  const ladderData: { [key: string]: LadderEntry[] } = {};
  for (const [name, league] of Object.entries(LADDER_LEAGUES)) {
    const url = `${LADDER_BASE_URL}/${encodeURIComponent(league)}`;
    console.log(`Scraping ${name} ladder: ${url}`);
    ladderData[name] = await scrapeLadder(url);
  }

  const allEntries = Object.values(ladderData).flat();
  const stats: LadderStats = {
    timestamp: new Date().toISOString(),
    ladders: {},
    overall: { total: allEntries.length, distribution: calculateDistribution(allEntries) },
  };
  for (const [name, entries] of Object.entries(ladderData)) {
    stats.ladders[name] = { total: entries.length, distribution: calculateDistribution(entries) };
  }
  return stats;
}

/** Writes only when every ladder has rows and the snapshot keeps all the old ladders. */
export async function saveLadderStats(stats: LadderStats, file = dataFile("ladder-stats.json")) {
  writeIfSane(file, stats, {
    count: (s) => s.overall.total,
    validate: (s) =>
      Object.entries(s.ladders).find(([, l]) => l.total === 0 || !l.distribution.length)?.[0],
    compare: (next, old) =>
      Object.keys(old.ladders).some((k) => !next.ladders[k]) ? "a ladder is missing" : undefined,
  });
}

export type { LadderEntry, LadderStats, ClassDistribution };
