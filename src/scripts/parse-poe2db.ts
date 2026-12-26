/** Parsers for poe2db.tw pages (server-rendered HTML; in-game text). */
import type { ItemBase, ItemModifier, ModifierTier } from "~/types/itemTypes";

export const POE2DB_BASE = "https://poe2db.tw";

const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

/** poe2db links are relative ("The_Wicked_Quill") or "/us/X"; keep the old "/us/X" form. */
const toUsPath = (href: string) =>
  href.startsWith("/us/") || /^https?:/.test(href) ? href : `/us/${href.replace(/^\//, "")}`;

/** Tabs that repeat other tabs or are not item lists (anointment passives, map recipes, tables). */
const SKIPPED_TAB =
  /\bRef\b|Gemcutting|Tier Level|Drop Level|Modifiers Calc|Passives|Recipes|Penalty|Levels|Content|EndGame Maps|Skills\b/;

/** "<Category> Acronym" tabs list loosely related things, not the category's items (#84). */
const ACRONYM_TAB = /\bAcronym\b/;

/** Lower-case CDN paths: the form the old file and item-image-mapping.json keys use (the CDN serves both). */
const lowerUrl = (src: string | null | undefined) => (src ?? "").toLowerCase();

const tabName = (doc: Document, paneId: string) =>
  clean(doc.querySelector(`.nav-link[href="#${paneId}"]`)?.textContent);

function parseCard(card: Element, category: string): ItemBase | null {
  const body = card.querySelector(".flex-grow-1");
  const link = body?.querySelector("a[href]");
  const href = link?.getAttribute("href");
  if (!body || !link || !href) return null;
  const name = clean(link.querySelector(".uniqueName")?.textContent ?? link.textContent);
  if (!name) return null;

  const level = clean(body.querySelector(".requirements")?.textContent).match(/Level (\d+)/)?.[1];
  const skillLink = body.querySelector(".implicitMod a[href]");
  const modifiers = Array.from(body.querySelectorAll(".explicitMod"))
    .map((m) => clean(m.textContent))
    .filter(Boolean);
  const description = clean(body.querySelector(".description")?.textContent) || undefined;

  return {
    name,
    icon: lowerUrl(card.querySelector(".flex-shrink-0 img")?.getAttribute("src")),
    url: toUsPath(href),
    category,
    requirements: level ? { level: parseInt(level, 10) } : undefined,
    grantedSkill: skillLink
      ? {
          name: clean(skillLink.textContent),
          icon: lowerUrl(body.querySelector(".implicitMod img")?.getAttribute("src")),
          url: toUsPath(skillLink.getAttribute("href") ?? ""),
        }
      : undefined,
    modifiers,
    description,
    tabSource: category,
  };
}

/** Item cards from every item tab of a category page, de-duplicated across tabs. */
export function parseItemCards(doc: Document): ItemBase[] {
  const items: ItemBase[] = [];
  const seen = new Set<string>();
  const panes: (readonly [Element, string])[] = Array.from(
    doc.querySelectorAll(".tab-content > .tab-pane[id]")
  ).map((pane) => [pane, tabName(doc, pane.id)] as const);
  // Some category pages (Trial_Coins, Pinnacle_Keys) list their cards without tabs (#60).
  if (panes.length === 0) panes.push([doc.body, clean(doc.title.split(" - ")[0])]);
  for (const [pane, name] of panes) {
    if (!name || SKIPPED_TAB.test(name) || ACRONYM_TAB.test(name)) continue;
    for (const card of Array.from(pane.querySelectorAll(".d-flex.border-top.rounded"))) {
      const item = parseCard(card, name);
      // "[DNT]" marks the game's own unused placeholders.
      if (!item || item.name.startsWith("[DNT")) continue;
      const key = `${item.name}|${item.url}|${item.grantedSkill?.name ?? ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }
  }
  return items;
}

interface RawMod {
  Name: string;
  Level: string;
  ModGenerationTypeID: string;
  ModFamilyList?: string[];
  str: string;
  mod_no?: string[];
}

/** The JSON object passed to `new ModsView(...)` in an inline script, if present. */
function readModsView(doc: Document): { normal?: RawMod[] } | null {
  const marker = "new ModsView(";
  const script = Array.from(doc.querySelectorAll("script")).find((s) =>
    s.textContent?.includes(marker)
  )?.textContent;
  if (!script) return null;
  const start = script.indexOf(marker) + marker.length;
  // Walk to the matching brace, skipping string contents.
  let depth = 0;
  let inString = false;
  for (let i = start; i < script.length; i++) {
    const c = script[i];
    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return JSON.parse(script.slice(start, i + 1));
  }
  return null;
}

/** Prefix and suffix families from the Modifiers Calc data (ModGenerationTypeID 1 and 2). */
export function parseModifiers(doc: Document): ItemModifier[] {
  const raw = readModsView(doc)?.normal ?? [];
  const toText = (html: string) => {
    const el = doc.createElement("div");
    el.innerHTML = html.replace(/<br\s*\/?>/gi, "\n");
    return (el.textContent ?? "").split("\n").map(clean).filter(Boolean);
  };
  const families = new Map<string, ItemModifier>();
  for (const mod of raw) {
    const type =
      mod.ModGenerationTypeID === "1"
        ? "prefix"
        : mod.ModGenerationTypeID === "2"
          ? "suffix"
          : null;
    if (!type) continue;
    const family = (mod.ModFamilyList ?? []).join(", ") || mod.Name;
    const key = `${type}|${family}`;
    let entry = families.get(key);
    if (!entry) {
      const tags = (mod.mod_no ?? []).flatMap((b) => b.match(/data-tag="([^"]+)"/)?.[1] ?? []);
      entry = { family, type, tags, tiers: [] };
      families.set(key, entry);
    }
    const tier: ModifierTier = {
      name: mod.Name,
      level: parseInt(mod.Level, 10),
      stats: toText(mod.str),
    };
    entry.tiers.push(tier);
  }
  const out = Array.from(families.values());
  out.forEach((f) => f.tiers.sort((a, b) => a.level - b.level));
  return out;
}

export interface SkillGem {
  name: string;
  description: string;
  tags: string[];
  tier?: number;
  iconUrl?: string;
  source: string;
}

/** skills.json: keyed by skill name; read by the skill tree as {name, description, icon?}. */
export type SkillsFile = Record<string, Record<string, unknown> & { name: string }>;

/**
 * Union by name with the old file; scraped fields win on a shared name. `icon` (a local
 * /skills/ file name) is left alone: the CDN image goes in `iconUrl`.
 */
export function mergeSkills(old: SkillsFile, gems: SkillGem[]): SkillsFile {
  const out: SkillsFile = { ...old };
  for (const gem of gems) out[gem.name] = { ...old[gem.name], ...gem };
  return out;
}

/** Gems of the "Skill Gems Summary" tab (cards with tags, tier, description and icon). */
export function parseSkillGems(doc: Document): SkillGem[] {
  const pane = doc.querySelector("#SkillGemsSummary");
  if (!pane) return [];
  const gems: SkillGem[] = [];
  const seen = new Set<string>();
  for (const card of Array.from(pane.querySelectorAll(".d-flex.border-top.rounded"))) {
    const body = card.querySelector(".flex-grow-1");
    const link = body?.querySelector("a[href]");
    const name = clean(link?.textContent);
    // First card per name wins (later repeats are variants without a tier);
    // "[DNT]" marks untranslated placeholder data.
    if (!body || !link || !name || seen.has(name) || name.startsWith("[DNT]")) continue;
    seen.add(name);
    const tagsEl = body.querySelector(".default");
    const tags = tagsEl ? clean(tagsEl.textContent).split(",").map(clean).filter(Boolean) : [];
    let tier: number | undefined;
    const descParts: string[] = [];
    // Description is the text after the name, tag and "Tier: N" lines.
    for (const node of Array.from(body.childNodes)) {
      if (node === link.parentElement || node === tagsEl) continue;
      const m = clean(node.textContent).match(/^Tier: (\d+)$/);
      if (m) tier = parseInt(m[1], 10);
      else descParts.push(node.nodeName === "BR" ? " " : (node.textContent ?? ""));
    }
    gems.push({
      name,
      description: clean(descParts.join("")),
      tags,
      tier,
      iconUrl: card.querySelector(".flex-shrink-0 img")?.getAttribute("src") ?? undefined,
      source: `${POE2DB_BASE}${toUsPath(link.getAttribute("href") ?? "")}`,
    });
  }
  return gems;
}

/** "Version_1.0.0"-style page names linked from a poe2db page (the home page lists live ones). */
export function parseVersionPages(doc: Document): string[] {
  const names = Array.from(doc.querySelectorAll('a[href*="Version_"]'))
    .map((a) => a.getAttribute("href")?.match(/(?:^|\/us\/)(Version_[\w.]+)$/)?.[1])
    .filter((n): n is string => !!n);
  return [...new Set(names)];
}

/**
 * The patch-note body of a poe2db Version_<x> page (a copy of the official notes), with
 * links and images made absolute so they still resolve off poe2db.
 */
export function parseVersionNotes(doc: Document): string {
  const card = doc.querySelector(".card-body.markdown-body");
  // #markContent holds the notes; the card also has poe2db's own Edit button.
  const body = card?.querySelector("#markContent") ?? card;
  if (!body) return "";
  const base = `${POE2DB_BASE}/us/`;
  // Hover-popup keys are poe2db's own and do nothing off poe2db.
  for (const el of Array.from(body.querySelectorAll("[data-hover]"))) el.removeAttribute("data-hover");
  for (const a of Array.from(body.querySelectorAll("a[href]"))) {
    const url = new URL(a.getAttribute("href")!, base);
    // Heading anchors point at fragments that only exist on poe2db (#80): drop them.
    if (url.href.startsWith(`${base}#`) && !a.textContent?.trim()) a.remove();
    // Keyword links to poe2db pages become plain text, so the page sends no links there (#80).
    else if (url.hostname === "poe2db.tw") a.replaceWith(...Array.from(a.childNodes));
    else a.setAttribute("href", url.href);
  }
  for (const img of Array.from(body.querySelectorAll("img[src]")))
    img.setAttribute("src", new URL(img.getAttribute("src")!, base).href);
  return body.innerHTML.trim();
}

/** Keyword definitions (in-game text) from poe2db.tw/us/Keywords, as plain text. */
export function parseKeywords(doc: Document): { name: string; description: string }[] {
  return Array.from(doc.querySelectorAll(".d-flex.border-top.rounded"))
    .map((card) => ({
      name: clean(card.querySelector("a.fontinSmallCaps")?.textContent),
      description: clean(card.querySelector(".fontinRegular")?.textContent),
    }))
    .filter((k) => k.name && k.description);
}
