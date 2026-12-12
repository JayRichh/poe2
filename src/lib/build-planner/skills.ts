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
