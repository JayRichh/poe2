export interface ImportedTreeBuild {
  nodes: string[];
  ascendancy: string;
  name?: string;
  sourceFormat: "ggg-build" | "poe2dev-tree" | "poe2dev-planner";
}

const ASCENDANCY_NAMES: Record<string, string> = {
  Witch1: "Infernalist",
  Witch2: "Blood Mage",
  Witch3: "Lich",
  Witch3b: "Abyssal Lich",
  Ranger1: "Deadeye",
  Ranger3: "Pathfinder",
  Duelist1: "Master at Arms",
  Duelist2: "Knight",
  Shadow1: "Assassin",
  Shadow2: "Infiltrator",
  Warrior1: "Titan",
  Warrior2: "Warbringer",
  Warrior3: "Smith of Kitava",
  Sorceress1: "Stormweaver",
  Sorceress2: "Chronomancer",
  Sorceress3: "Disciple of Varashta",
  Huntress1: "Amazon",
  Huntress2: "Spirit Walker",
  Huntress3: "Ritualist",
  Mercenary1: "Tactician",
  Mercenary2: "Witchhunter",
  Mercenary3: "Gemling Legionnaire",
  Monk1: "Martial Artist",
  Monk2: "Invoker",
  Monk3: "Acolyte of Chayula",
  Druid1: "Oracle",
  Druid2: "Shaman",
};

const ASCENDANCY_ALIASES = new Map(
  Object.entries(ASCENDANCY_NAMES).flatMap(([id, name]) => [
    [id.toLowerCase(), name],
    [name.toLowerCase(), name],
    // URL slug form used by /ascendancies/<id>, e.g. "smith-of-kitava".
    [name.toLowerCase().replace(/\s+/g, "-"), name],
  ])
);

ASCENDANCY_ALIASES.set("gemling", "Gemling Legionnaire");
ASCENDANCY_ALIASES.set("bloodmage", "Blood Mage");
ASCENDANCY_ALIASES.set("acolyte", "Acolyte of Chayula");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNodeIds(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const nodes = value.map((entry) => {
    if (typeof entry === "string") return entry;
    if (isRecord(entry) && typeof entry.id === "string") return entry.id;
    return null;
  });
  return nodes.every((node): node is string => node !== null) ? nodes : null;
}

// Own-property lookup: guards against inherited keys like "constructor" or
// "__proto__" (a raw record[key] returns a Function for those, which then
// crashes string callers downstream — a reflected client-side DoS via ?a=).
function ownLookup(record: Record<string, string>, key: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
}

// Keeps only ids that are own keys of the tree map (drops "__proto__", "constructor", unknown ids).
export function filterKnownNodeIds(ids: readonly string[], nodes: object): string[] {
  return ids.filter((id) => Object.hasOwn(nodes, id));
}

// Returns the same Set when every id is known, so a state update can bail out.
export function pruneUnknownNodes(ids: ReadonlySet<string>, nodes: object): ReadonlySet<string> {
  const known = filterKnownNodeIds([...ids], nodes);
  return known.length === ids.size ? ids : new Set(known);
}

export function normalizeAscendancy(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "None";
  const trimmed = value.trim();
  return (
    ownLookup(ASCENDANCY_NAMES, trimmed) ?? ASCENDANCY_ALIASES.get(trimmed.toLowerCase()) ?? trimmed
  );
}

const KNOWN_NAMES = new Set(Object.values(ASCENDANCY_NAMES));

/** The ascendancy's display name, or undefined when the value names no known ascendancy. */
export function knownAscendancyName(value: unknown): string | undefined {
  const name = normalizeAscendancy(value);
  return KNOWN_NAMES.has(name) ? name : undefined;
}

export function ascendancyImageSlug(value: string): string {
  const name = normalizeAscendancy(value);
  const known: Record<string, string> = {
    "Acolyte of Chayula": "acolyte",
    "Blood Mage": "bloodmage",
    "Gemling Legionnaire": "gemling",
  };
  return ownLookup(known, name) ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/** #76: the ascendancy list the tree data yields, so the sidebar does not reflow when it loads. */
export const ASCENDANCY_LIST = [
  "None",
  "Acolyte of Chayula",
  "Amazon",
  "Assassin",
  "Blood Mage",
  "Chronomancer",
  "Deadeye",
  "Disciple of Varashta",
  "Gemling Legionnaire",
  "Infernalist",
  "Infiltrator",
  "Invoker",
  "Knight",
  "Lich",
  "Martial Artist",
  "Master at Arms",
  "Oracle",
  "Pathfinder",
  "Ritualist",
  "Shaman",
  "Smith of Kitava",
  "Spirit Walker",
  "Stormweaver",
  "Tactician",
  "Titan",
  "Warbringer",
  "Witchhunter",
];

/** Pixel side of each square public/ascendancies/<slug>.webp, cropped from the official sheets (#42); a test checks it against the files. */
export const ASCENDANCY_IMAGE_SIZES: Readonly<Record<string, number>> = {
  acolyte: 1500,
  bloodmage: 1500,
  chronomancer: 1500,
  deadeye: 1500,
  gemling: 1500,
  infernalist: 1500,
  invoker: 1500,
  pathfinder: 1500,
  stormweaver: 1500,
  titan: 1500,
  warbringer: 1500,
  witchhunter: 1500,
  abyssallich: 1500,
  amazon: 1500,
  assassin: 1500,
  discipleofvarashta: 1500,
  infiltrator: 1500,
  knight: 1500,
  lich: 1500,
  martialartist: 1500,
  masteratarms: 1500,
  oracle: 1500,
  ritualist: 1500,
  shaman: 1500,
  smithofkitava: 1500,
  spiritwalker: 1500,
  tactician: 1500,
};

/** Fallback share image with its real size (#42); a test checks it against the file. */
export const SKILL_TREE_IMAGE = { url: "/skill-tree.png", width: 2750, height: 2864 } as const;

/** The ascendancy's art with its true size, or null when there is no art for it. */
export function ascendancyImage(value: string): { url: string; width: number; height: number } | null {
  const slug = ascendancyImageSlug(value);
  if (!Object.prototype.hasOwnProperty.call(ASCENDANCY_IMAGE_SIZES, slug)) return null;
  const side = ASCENDANCY_IMAGE_SIZES[slug];
  return { url: `/ascendancies/${slug}.webp`, width: side, height: side };
}

export function hasAscendancyImage(value: string): boolean {
  return ascendancyImage(value) !== null;
}

export function parseTreeBuild(value: unknown): ImportedTreeBuild {
  if (!isRecord(value)) throw new Error("Build must be a JSON object");

  const gggPassives = readNodeIds(value.passives);
  if (gggPassives) {
    return {
      nodes: gggPassives,
      ascendancy: normalizeAscendancy(value.ascendancy),
      name: typeof value.name === "string" ? value.name : undefined,
      sourceFormat: "ggg-build",
    };
  }

  const plannerData = isRecord(value.data) ? value.data : null;
  const passiveTree =
    plannerData && isRecord(plannerData.passiveTree) ? plannerData.passiveTree : null;
  const plannerNodes = passiveTree ? readNodeIds(passiveTree.nodes) : null;
  if (passiveTree && plannerNodes) {
    return {
      nodes: plannerNodes,
      ascendancy: normalizeAscendancy(
        passiveTree.sourceAscendancyId ?? passiveTree.ascendancyName ?? passiveTree.ascendancy
      ),
      name: typeof value.name === "string" ? value.name : undefined,
      sourceFormat: "poe2dev-planner",
    };
  }

  const legacyNodes = readNodeIds(value.nodes);
  if (legacyNodes) {
    return {
      nodes: legacyNodes,
      ascendancy: normalizeAscendancy(value.ascendancy),
      name: typeof value.name === "string" ? value.name : undefined,
      sourceFormat: "poe2dev-tree",
    };
  }

  throw new Error("Expected official passives, planner passiveTree.nodes, or tree nodes");
}

export function parseTreeBuildJson(text: string): ImportedTreeBuild {
  return parseTreeBuild(JSON.parse(text));
}
