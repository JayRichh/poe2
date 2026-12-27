/** One class's share of the characters poe.ninja has indexed for a league. */
export interface ClassShare {
  class: string;
  /** Percent, 0 to 100. */
  percentage: number;
  /** poe.ninja's trend flag: 1 up, -1 down, 0 flat. */
  trend: number;
}

export interface BuildLeague {
  /** Tab label: Softcore, Hardcore, SSF or HC SSF. */
  label: string;
  name: string;
  total: number;
  hardcore: boolean;
  /** Only the top classes poe.ninja lists, highest share first. */
  classes: ClassShare[];
}

export interface BuildStatsData {
  source: string;
  /** Base league name of the season, e.g. "Conquerors of Wraeclast". */
  season: string;
  /** ISO date or date-time the data was fetched. */
  date: string;
  leagues: BuildLeague[];
}
