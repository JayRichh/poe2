/** One entry of public/data/skills.json (keyed by skill name). */
export interface SkillEntry {
  name: string;
  type: string;
  stats: string[];
  icon?: string;
}

/** Skill types present in the data, with how many skills each holds, in first-seen order. */
export function skillTypeCounts(skills: SkillEntry[]): { type: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const skill of skills) counts.set(skill.type, (counts.get(skill.type) ?? 0) + 1);
  return [...counts].map(([type, count]) => ({ type, count }));
}

/** Skills of the chosen type (or all) whose name or stat text contains the query, case-insensitive. */
export function filterSkills(skills: SkillEntry[], type: string | null, query: string): SkillEntry[] {
  const q = query.trim().toLowerCase();
  return skills.filter(
    (skill) =>
      (type === null || skill.type === type) &&
      (q === "" ||
        skill.name.toLowerCase().includes(q) ||
        skill.stats.some((line) => line.toLowerCase().includes(q)))
  );
}

/** Normalise the raw JSON (an object keyed by name) into a list; drops malformed entries. */
export function parseSkills(raw: unknown): SkillEntry[] {
  if (typeof raw !== "object" || raw === null) return [];
  return Object.values(raw as Record<string, unknown>).flatMap((value) => {
    if (typeof value !== "object" || value === null) return [];
    const s = value as Partial<SkillEntry> & { tags?: unknown; description?: unknown };
    // Scraped gems carry tags and a description in place of type and stats.
    const type = typeof s.type === "string" ? s.type : Array.isArray(s.tags) ? s.tags[0] : undefined;
    const stats = Array.isArray(s.stats) ? s.stats : typeof s.description === "string" ? [s.description] : undefined;
    if (typeof s.name !== "string" || typeof type !== "string" || !stats) return [];
    return [{ name: s.name, type, stats, icon: s.icon }];
  });
}

/** Support sockets on one skill gem, with a Perfect Jeweller's Orb. */
export const SUPPORT_SOCKETS = 5;
export const MAX_SKILL_GROUPS = 30;

/** One skill gem and the support gems in its sockets. */
export interface SkillGroup {
  skill: string | null;
  supports: (string | null)[];
}

export const emptySkillGroup = (skill: string | null = null): SkillGroup => ({
  skill,
  supports: Array<string | null>(SUPPORT_SOCKETS).fill(null),
});

const gemName = (value: unknown) => (typeof value === "string" && value ? value.slice(0, 100) : null);

/**
 * Read a saved or shared skills section. Builds saved before 1.0 hold a grid keyed by armour
 * piece whose cells were all skill gems, so each filled cell becomes its own skill (#59).
 */
export function readSkillGroups(stored: unknown): SkillGroup[] {
  if (typeof stored !== "object" || stored === null) return [];
  const { groups } = stored as { groups?: unknown };
  if (Array.isArray(groups)) {
    return groups.slice(0, MAX_SKILL_GROUPS).flatMap((group) => {
      if (typeof group !== "object" || group === null) return [];
      const supports: unknown[] = Array.isArray(group.supports) ? group.supports : [];
      return [
        {
          skill: gemName(group.skill),
          supports: emptySkillGroup().supports.map((_, i) => gemName(supports[i])),
        },
      ];
    });
  }
  return Object.values(stored)
    .flatMap((slots) => (Array.isArray(slots) ? slots : []))
    .map((slot) => gemName(slot?.name))
    .filter((name) => name !== null)
    .slice(0, MAX_SKILL_GROUPS)
    .map((name) => emptySkillGroup(name));
}
