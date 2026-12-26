import treeVersion from "../../public/data/passive-tree-version.json";

/**
 * Live Path of Exile 2 version. Sources: grindinggear/poe2-skilltree-export commit
 * 1a72b08 "1.0.1" (2026-12-23) and poe2db.tw/us/Version_1.0.1.
 */
export const GAME_VERSION = "1.0.1";

/** The full release: free to play from December 11 PST (pathofexile.com thread 4022317). */
export const FULL_RELEASE_VERSION = "1.0.0";

/** Text written for 0.5.x, then corrected wherever the 1.0.0 to 1.0.1 patch notes contradict it. */
const CORRECTED_FROM_NOTES = `0.5.x + ${GAME_VERSION} patch notes`;

/**
 * The game version each tool's data was last checked against. Bump an entry only
 * after its data has been re-checked against an official source for that version.
 */
export const DATA_VERSION = {
  skillTree: treeVersion.gameVersion,
  /** Roster from the official tree export; older descriptions date from 0.5.x. */
  ascendancies: `${GAME_VERSION} roster`,
  /** Ascendancy descriptions written before 1.0 were last checked against this version. */
  ascendancyDescriptions: "0.5.x",
  mechanics: CORRECTED_FROM_NOTES,
  guides: CORRECTED_FROM_NOTES,
  speedCalculator: "0.5.x",
  currencyCalculator: "0.1.x",
  /**
   * items.json scraped 2026-12-26 UTC from poe2db.tw (home page names Version 1.0.1). Every
   * category carries its poe2db source and scrapedAt. Strongbox kept its 2026-12-12 rows.
   */
  buildPlanner: GAME_VERSION,
  /** ladder-stats.json snapshot 2025-02-27: after 0.1.1e (forum 3729207), before 0.2.0 (forum 3740562). */
  builds: "0.1.x",
} as const;
