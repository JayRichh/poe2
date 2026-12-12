import treeVersion from "../../public/data/passive-tree-version.json";

/**
 * Live Path of Exile 2 version. Sources: grindinggear/poe2-skilltree-export tag
 * 1.0.0 (2026-12-11) and pathofexile.com forum thread 4022317 (free to play from
 * December 11 PST).
 */
export const GAME_VERSION = "1.0.0";

/**
 * The game version each tool's data was last checked against. Bump an entry only
 * after its data has been re-checked against an official source for that version.
 */
export const DATA_VERSION = {
  skillTree: treeVersion.gameVersion,
  /** Roster from the official 1.0.0 tree export; older descriptions date from 0.5.x. */
  ascendancies: `${GAME_VERSION} roster`,
  /** Ascendancy descriptions written before 1.0 were last checked against this version. */
  ascendancyDescriptions: "0.5.x",
  mechanics: "0.5.x",
  guides: "0.5.x",
  speedCalculator: "0.5.x",
  currencyCalculator: "0.1.x",
  /**
   * items.json scraped 2026-12-12 from poe2db.tw (home page names Version 1.0.0). Kept from
   * the 2025-01 scrape where poe2db now 404s or lists fewer items: Spirit_Gems,
   * Distilled_Emotions, Splinter, Catalyst, Waystones, Map_Fragments, Misc_Map_Items,
   * Socketable, Trial_Coins, Pinnacle_Keys.
   */
  buildPlanner: GAME_VERSION,
  /** ladder-stats.json snapshot 2025-02-27: after 0.1.1e (forum 3729207), before 0.2.0 (forum 3740562). */
  builds: "0.1.x",
} as const;
