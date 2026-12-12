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
  mechanics: "0.5.x",
  guides: "0.5.x",
  speedCalculator: "0.5.x",
  currencyCalculator: "0.1.x",
} as const;
