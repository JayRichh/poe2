import type { TreeData } from "../components/TreeViewer/data";

export const STAT_CATEGORIES = ["Offensive", "Defensive", "Other"] as const;
export type StatCategory = (typeof STAT_CATEGORIES)[number];

export interface StatTotal {
  /** The stat line with its first number replaced by "#": one key per stat. */
  key: string;
  /** Summed first number, or null for a line with no number (listed once, not summed). */
  value: number | null;
  category: StatCategory;
}

const FIRST_NUMBER = /\d+(?:\.\d+)?/;

/**
 * Only the first number is summed. Later numbers ("further than 6m", "up to 30%")
 * stay in the key, so lines with different conditions never merge.
 */
export function parseStatLine(line: string): { key: string; value: number | null } {
  const match = line.match(FIRST_NUMBER);
  if (!match) return { key: line, value: null };
  return { key: line.replace(FIRST_NUMBER, "#"), value: parseFloat(match[0]) };
}

const DEFENCE_TYPES = ["armour", "evasion", "energy shield"];
// #65: a defence word that names the enemy's defence, such as Armour Break, is offence;
// Armour Break taken by you stays defence.
const TARGETS_DEFENCE = /armour ?break|break.*armour|broken armour|ignore enemy|damage against/;
const TAKEN = /break\]? taken/;
const OFFENSIVE = ["damage", "attack", "spell", "critical", "speed"];
const DEFENSIVE = ["life", "mana", "resistance", "defence", "block"];

export function statCategory(key: string): StatCategory {
  const text = key.toLowerCase();
  const has = (words: string[]) => words.some((word) => text.includes(word));
  if (has(DEFENCE_TYPES)) {
    return TARGETS_DEFENCE.test(text) && !TAKEN.test(text) ? "Offensive" : "Defensive";
  }
  if (has(OFFENSIVE)) return "Offensive";
  if (has(DEFENSIVE)) return "Defensive";
  return "Other";
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Totals for the allocated nodes, sorted by category, then by size, unsummed lines last. */
export function calculateNodeStats(allocatedNodes: Set<string>, treeData: TreeData): StatTotal[] {
  const totals = new Map<string, StatTotal>();

  for (const nodeId of allocatedNodes) {
    const node = treeData.nodes[nodeId];
    if (!node) continue;
    for (const line of node.description) {
      const { key, value } = parseStatLine(line);
      const existing = totals.get(key);
      if (!existing) {
        totals.set(key, { key, value, category: statCategory(key) });
      } else if (existing.value !== null && value !== null) {
        existing.value = round(existing.value + value);
      }
    }
  }

  const order = (category: StatCategory) => STAT_CATEGORIES.indexOf(category);
  return [...totals.values()].sort(
    (a, b) =>
      order(a.category) - order(b.category) ||
      (b.value ?? -Infinity) - (a.value ?? -Infinity) ||
      a.key.localeCompare(b.key)
  );
}

/** The stat as words with its total in place of "#", e.g. "30% increased chance to Shock". */
export function formatStat({ key, value }: Pick<StatTotal, "key" | "value">): string {
  return value === null ? key : key.replace("#", String(value));
}
