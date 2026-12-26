/**
 * PoE2 major-version timeline + live roster counts.
 *
 * Single source of truth for the landing "update timeline" showcase and the
 * GameSystems class/ascendancy counts. Data is transcribed verbatim from
 * docs/poe2-2026-reference.md (§1 Version Timeline, §2 Class & Ascendancy
 * Roster) — the verified 2026 reference. Do NOT invent values here; update
 * only against that doc / official patch notes.
 *
 * Live game: 1.0.1 (Dec 23 2026). 1.0.0 was the full release, free to play from Dec 11 2026 (PST), per
 * forum threads 3999366 and 4022317 and the grindinggear/poe2-skilltree-export
 * tag 1.0.0. The last Early Access patch was 0.5.5h (Nov 18 2026, thread 4016665).
 */

import { FULL_RELEASE_VERSION, GAME_VERSION } from "~/config/game-version";
import { ascendanciesWithMeta, baseClasses } from "~/lib/ascendancies/data";

export interface Poe2Version {
  version: string;
  /** Human date as shipped. */
  date: string;
  /** Update codename (0.1.0 was simply the EA launch — no league name). */
  codename: string;
  /** Separate challenge-league name where it differs from the codename. */
  league?: string;
  /** 1-2 headline features. */
  headlines: string[];
  /** Mark the current live version. */
  current?: boolean;
}

export const POE2_VERSIONS: Poe2Version[] = [
  {
    version: "0.1.0",
    date: "Dec 6, 2024",
    codename: "Early Access Launch",
    headlines: [
      "6 classes + 12 ascendancies; Acts 1-3 campaign",
      "Atlas / Waystone endgame; record-breaking GGG launch",
    ],
  },
  {
    version: "0.2.0",
    date: "Apr 4, 2025",
    codename: "Dawn of the Hunt",
    league: "Dawn of the Hunt",
    headlines: [
      "Huntress class (spear + buckler); 5 new ascendancies",
      "100+ support gems & uniques; Recombinators, Fracturing Orbs",
    ],
  },
  {
    version: "0.3.0",
    date: "Aug 29, 2025",
    codename: "The Third Edict",
    league: "Rise of the Abyssals",
    headlines: [
      "Act 4 + 3 Interludes replace Cruel; first full challenge league",
      "Support-gem tier overhaul; async trade; sprinting for all",
    ],
  },
  {
    version: "0.4.0",
    date: "Dec 12, 2025",
    codename: "The Last of the Druids",
    league: "Fate of the Vaal",
    headlines: [
      "Druid class (STR/INT shapeshifter) + 2 ascendancies",
      "Fate of the Vaal temple-building league; endgame rebalancing",
    ],
  },
  {
    version: "0.5.0",
    date: "May 29, 2026",
    codename: "Return of the Ancients",
    league: "Runes of Aldur",
    headlines: [
      "Martial Artist (Monk) + Spirit Walker (Huntress) ascendancies",
      "Massive endgame overhaul: 300+ node Atlas, Precursor Fortress, Arbiter of Divinity",
    ],
  },
  {
    version: "0.5.5",
    date: "Sep 4, 2026",
    codename: "Forbidden Rites",
    league: "Forbidden Rites",
    headlines: [
      "Campaign Rituals; Forbidden Rites-only Sacred Blooms open the Viridian Wildwood; Trial of Chaos reworked",
      "Expeditions move into the core Atlas; 17 new Soul Cores",
    ],
  },
  {
    version: FULL_RELEASE_VERSION,
    date: "Dec 11, 2026",
    codename: "Full Release",
    league: "Conquerors of Wraeclast",
    headlines: [
      "Free to play, with a six-act campaign (forum thread 4022317)",
      "Duelist (Master at Arms, Knight) and Shadow (Assassin, Infiltrator) ascendancies (official 1.0.0 tree export)",
    ],
  },
  {
    version: GAME_VERSION,
    date: "Dec 23, 2026",
    codename: "Conquerors of Wraeclast",
    current: true,
    headlines: [
      "Traps, crossbows and Cyclone buffed; new Witch and Sorceress passive clusters",
      "New Toxic Residue and Scattered Fragments supports; harder, better-rewarded Sevira fight",
    ],
  },
];

export const POE2_CURRENT_VERSION = POE2_VERSIONS.find((v) => v.current) ?? POE2_VERSIONS.at(-1)!;

/** 1.0 milestone facts (reference §1.0 launch). */
export const POE2_MILESTONES = {
  gameVersion: GAME_VERSION,
  fullReleaseVersion: FULL_RELEASE_VERSION,
  fullLaunchTarget: "Dec 11, 2026",
} as const;

/** Live roster counts, derived from the ascendancy data. Drives the GameSystems "classes" copy. */
export const POE2_ROSTER = {
  classesLive: Object.keys(baseClasses).length,
  classesPlanned: 12,
  ascendanciesLive: ascendanciesWithMeta.length,
} as const;
