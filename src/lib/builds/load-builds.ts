import type { BuildLeague, BuildStatsData, ClassShare } from "../../types/ladder";
import { NINJA_API, asArray, asObj, fetchLeague, getJson } from "../poe-ninja";
import stored from "./build-stats.json";

// poe.ninja names a season's leagues "<name>", "HC <name>", "SSF <name>" and "HC SSF <name>".
const VARIANTS = [
  { label: "Softcore", prefix: "" },
  { label: "Hardcore", prefix: "HC " },
  { label: "SSF", prefix: "SSF " },
  { label: "HC SSF", prefix: "HC SSF " },
];

function parseClasses(v: unknown): ClassShare[] {
  return asArray(v)
    .map(asObj)
    .filter((s) => typeof s.class === "string" && s.class && Number.isFinite(s.percentage))
    .map((s) => ({
      class: s.class as string,
      percentage: Number(s.percentage),
      trend: Number.isFinite(s.trend) ? Number(s.trend) : 0,
    }))
    .sort((a, b) => b.percentage - a.percentage);
}

/** Picks the season's league variants out of build-index-state. Leagues with no class list are dropped. */
export function parseBuildState(state: unknown, season: string): BuildLeague[] {
  const rows = asArray(asObj(state).leagueBuilds).map(asObj);
  const leagues: BuildLeague[] = [];
  for (const { label, prefix } of VARIANTS) {
    const row = rows.find((r) => r.leagueName === prefix + season);
    const classes = parseClasses(row?.statistics);
    if (!row || !classes.length || !(Number(row.total) > 0)) continue;
    leagues.push({
      label,
      name: prefix + season,
      total: Number(row.total),
      hardcore: row.hardcore === true,
      classes,
    });
  }
  return leagues;
}

export async function fetchLiveBuilds(): Promise<BuildStatsData> {
  const [season, { data: state, date }] = await Promise.all([
    fetchLeague(),
    getJson(`${NINJA_API}/data/build-index-state`),
  ]);
  const leagues = parseBuildState(state, season);
  if (!leagues.length) throw new Error("No build data for " + season);
  return { source: "https://poe.ninja/poe2/builds", season, date, leagues };
}

/** Live class shares (cached six hours by Next), or the stored copy on any failure. */
export async function loadBuilds(): Promise<BuildStatsData> {
  try {
    return await fetchLiveBuilds();
  } catch {
    return stored;
  }
}
