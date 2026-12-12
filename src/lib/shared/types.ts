export interface ImageData {
  src: string;
  alt: string;
}

/** A small data table built from a section's existing text. */
export interface ContentTable {
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface ContentBlockFields {
  /** Render `content` as a numbered list of steps instead of paragraphs. */
  steps?: boolean;
  table?: ContentTable;
}

export interface ContentSection extends ContentBlockFields {
  title: string;
  /** Anchor id; defaults to the slug of the title. */
  id?: string;
  content: string[];
  image?: ImageData;
  subsections?: ({
    title: string;
    content: string[];
    image?: ImageData;
  } & ContentBlockFields)[];
}

export interface RelatedContent {
  title: string;
  description: string;
  href: string;
  type: "guide" | "mechanic" | "tool";
}

export interface BaseContent {
  title: string;
  description: string;
  sections: ContentSection[];
  relatedContent?: RelatedContent[];
}

export type ContentCategory =
  | "gameplay"
  | "trading"
  | "boss-fights"
  | "character-building"
  | "equipment"
  | "combat"
  | "progression"
  | "mapping"
  | "damage-types"
  | "status-effects"
  | "character-stats"
  | "economy";

export type ContentIcon =
  | "Book"
  | "Coins"
  | "Sword"
  | "Shield"
  | "User"
  | "Box"
  | "Crosshair"
  | "ArrowUp"
  | "Map"
  | "Zap"
  | "Activity";

export interface ContentWithMeta extends BaseContent {
  id: ContentCategory;
  icon: ContentIcon;
}

// Section organization
export type SectionKey =
  | "getting_started"
  | "combat_equipment"
  | "progression_economy"
  | "game_mechanics"
  | "additional";

export const sectionTitles: Record<SectionKey, string> = {
  getting_started: "Getting Started",
  combat_equipment: "Combat & Equipment",
  progression_economy: "Progression & Economy",
  game_mechanics: "Game Mechanics",
  additional: "Additional Content",
};
