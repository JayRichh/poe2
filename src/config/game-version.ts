import treeVersion from "../../public/data/passive-tree-version.json";

/**
 * Live Path of Exile 2 version. Sources: grindinggear/poe2-skilltree-export commit
 * 1a72b08 "1.0.1" (2026-12-23) and poe2db.tw/us/Version_1.0.1.
 */
export const GAME_VERSION = "1.0.1";

/** The full release: free to play from December 11 PST (pathofexile.com thread 4022317). */
export const FULL_RELEASE_VERSION = "1.0.0";

/**
 * The game version each tool's data was last checked against. Bump an entry only
 * after its data has been re-checked against an official source for that version.
 */
export const DATA_VERSION = {
  skillTree: treeVersion.gameVersion,
  /** Roster and descriptions checked against the official tree export. */
  ascendancies: GAME_VERSION,
  /** Checked against poe2db.tw 1.0.1, poe2wiki.net and the 1.0.1 notes; older rules name their version. */
  mechanics: GAME_VERSION,
  guides: GAME_VERSION,
  speedCalculator: GAME_VERSION,
  /** Item list only; prices are fetched and carry their own date. */
  currencyCalculator: GAME_VERSION,
  /**
   * items.json scraped 2026-12-26 UTC from poe2db.tw (home page names Version 1.0.1). Every
   * category carries its poe2db source and scrapedAt. Strongbox kept its 2026-12-12 rows.
   */
  buildPlanner: GAME_VERSION,
} as const;
