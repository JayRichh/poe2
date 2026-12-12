import keywordsJson from "../../../../public/data/keywords.json";
import skillsJson from "../../../../public/data/skills.json";
import type { Keyword, Skill } from "../components/TreeViewer/data";

interface RawEntry {
  name: string;
  stats?: string[];
  description?: string;
  icon?: string;
  iconUrl?: string;
}

/**
 * Strips the export's stat markup: `[Key|Label]` -> Label, `[Key]` -> Key,
 * `{Skill}` -> Skill, and inline tags such as `<underline>`.
 */
export function cleanStatText(text: string): string {
  return text
    .replace(/<\/?[a-z]+>/gi, "")
    .replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$2")
    .replace(/\[([^\]]+)\]/g, "$1")
    .replace(/\{([^}]+)\}/g, "$1");
}

/** One stat string can hold several lines; each becomes its own clean line. */
export function cleanStatLines(stats: readonly string[]): string[] {
  return stats
    .flatMap((stat) => stat.split("\n"))
    .map((line) => cleanStatText(line).trim())
    .filter(Boolean);
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whole-word, case-insensitive, longest term first so "Heavy Stunned" wins over "Heavy Stun". */
export function buildTermRegex(terms: readonly string[]): RegExp | null {
  const unique = [...new Set(terms)].filter(Boolean);
  if (unique.length === 0) return null;
  const pattern = unique
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  return new RegExp(`\\b(${pattern})\\b`, "gi");
}

interface TermIndex<T> {
  byTerm: Map<string, T>;
  regex: RegExp | null;
}

// Keys and names are both match terms ("Heavy Stunned" is an alias of "Heavy Stun"); one entry per name.
function buildIndex<T extends { name: string }>(
  raw: Record<string, RawEntry>,
  make: (entry: RawEntry) => T
): TermIndex<T> {
  const byName = new Map<string, T>();
  for (const [key, entry] of Object.entries(raw)) {
    if (!byName.has(entry.name) || key === entry.name) byName.set(entry.name, make(entry));
  }
  const byTerm = new Map<string, T>();
  for (const [key, entry] of Object.entries(raw)) {
    const item = byName.get(entry.name)!;
    byTerm.set(key.toLowerCase(), item);
    byTerm.set(entry.name.toLowerCase(), item);
  }
  return { byTerm, regex: buildTermRegex([...byTerm.keys()]) };
}

const SKILLS = buildIndex<Skill>(skillsJson as Record<string, RawEntry>, (entry) => ({
  name: entry.name,
  description: cleanStatLines(entry.stats ?? (entry.description ? [entry.description] : [])).join(" "),
  icon: entry.icon,
  iconUrl: entry.iconUrl,
}));

const KEYWORDS = buildIndex<Keyword>(keywordsJson as Record<string, RawEntry>, (entry) => ({
  name: entry.name,
  description: cleanStatLines(entry.stats ?? (entry.description ? [entry.description] : [])).join(" "),
}));

const ALL_TERMS = buildTermRegex([...SKILLS.byTerm.keys(), ...KEYWORDS.byTerm.keys()]);

function findMatches<T>(lines: readonly string[], index: TermIndex<T>): T[] {
  if (!index.regex) return [];
  const found = new Set<T>();
  for (const line of lines) {
    for (const match of line.matchAll(index.regex)) {
      const item = index.byTerm.get(match[0].toLowerCase());
      if (item) found.add(item);
    }
  }
  return [...found];
}

/** Skills from `skills.json` named in a node's clean stat lines (e.g. "Grants Skill: Time Snap"). */
export const skillsForLines = (lines: readonly string[]): Skill[] => findMatches(lines, SKILLS);

/** Keywords from `keywords.json` named in a node's clean stat lines. */
export const keywordsForLines = (lines: readonly string[]): Keyword[] =>
  findMatches(lines, KEYWORDS);

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

/**
 * Escaped HTML for one stat line with skill and keyword names wrapped in
 * `.is-skill` / `.is-keyword` spans. The text is escaped, so the only markup in
 * the result is those spans.
 */
export function highlightStatHtml(text: string): string {
  if (!ALL_TERMS) return escapeHtml(text);
  let html = "";
  let last = 0;
  for (const match of text.matchAll(ALL_TERMS)) {
    const start = match.index ?? 0;
    const cls = SKILLS.byTerm.has(match[0].toLowerCase()) ? "is-skill" : "is-keyword";
    html += `${escapeHtml(text.slice(last, start))}<span class="${cls}">${escapeHtml(match[0])}</span>`;
    last = start + match[0].length;
  }
  return html + escapeHtml(text.slice(last));
}
