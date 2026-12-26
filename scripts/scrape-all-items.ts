import fs from "fs";

import { POE2DB_BASE, parseItemCards, parseModifiers } from "../src/scripts/parse-poe2db";
import {
  SourceRefusedError,
  dataFile,
  politeFetch,
  runMain,
  toDocument,
  writeIfSane,
} from "../src/scripts/scrape-guard";
import type { AllItemData, ItemCategory, ItemGroup } from "../src/types/itemTypes";

// Define item groups structure
const ITEM_GROUPS: ItemGroup[] = [
  // Spirit gems are listed on the Skill_Gems page (all 26 on poe2db/us/Spirit_Gems), so no own category (#60).
  { name: "Gems", categories: ["Skill_Gems", "Support_Gems"] },
  {
    name: "One Handed Weapons",
    categories: [
      "Claws",
      "Daggers",
      "Wands",
      "One_Hand_Swords",
      "One_Hand_Axes",
      "One_Hand_Maces",
      "Sceptres",
      "Spears",
      "Flails",
    ],
  },
  {
    name: "Two Handed Weapons",
    categories: [
      "Bows",
      "Staves",
      "Two_Hand_Swords",
      "Two_Hand_Axes",
      "Two_Hand_Maces",
      "Quarterstaves",
      "Crossbows",
      "Talismans",
      "Traps",
      "Fishing_Rods",
    ],
  },
  { name: "Off-hand", categories: ["Quivers", "Shields", "Foci"] },
  { name: "Armour", categories: ["Gloves", "Boots", "Body_Armours", "Helmets"] },
  { name: "Jewellery", categories: ["Amulets", "Rings", "Belts"] },
  { name: "Flasks", categories: ["Life_Flasks", "Mana_Flasks", "Charms"] },
  {
    name: "Currency",
    categories: ["Stackable_Currency", "Liquid_Emotions", "Essence", "Splinter", "Catalysts"],
  },
  { name: "Waystones", categories: ["Waystones", "Map_Fragments"] },
  { name: "Jewels", categories: ["Jewels"] },
  {
    name: "Other",
    categories: [
      "Hideout",
      "Strongbox",
      "Expedition_Logbook",
      "Hideout_Doodads",
      "Relics",
      "Inscribed_Ultimatum",
      "Augment",
      "Tablet",
      "Omen",
      "Trial_Coins",
      "Pinnacle_Keys",
    ],
  },
];

/** Categories whose page only links item-class sub-pages; their items are joined under the category. */
const SUB_PAGES: Record<string, string[]> = {
  Shields: [
    "Tower_Shields",
    "Bucklers",
    "Targes",
    "Crest_Shields",
    "Parrying_Shields",
    "Armoured_Shields",
  ],
};

/**
 * Categories whose smaller fresh list may replace the old one, for a reviewed shrink only:
 * POE2_ITEMS_ALLOW_SHRINK=Splinter,Waystones npm run scrape:items. Default: none.
 */
const ALLOW_SHRINK = new Set((process.env.POE2_ITEMS_ALLOW_SHRINK ?? "").split(",").filter(Boolean));

const countItems = (data: AllItemData) =>
  Object.values(data).reduce(
    (n, cats) => n + Object.values(cats).reduce((m, c) => m + c.items.length, 0),
    0
  );

/**
 * Items and modifiers from poe2db category pages (plain fetch, one page at a time).
 * A category that 404s or parses fewer items than before keeps its old data; the file is
 * only written when the total does not shrink, every item has a name and url, and at
 * most 10% of items lack an icon (some map cards have none).
 */
runMain(async () => {
  const file = dataFile("items.json");
  const old: AllItemData = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const scrapedAt = new Date().toISOString();
  const data: AllItemData = {};
  const fresh: ItemCategory["items"] = [];

  for (const group of ITEM_GROUPS) {
    data[group.name] = {};
    for (const category of group.categories) {
      const url = `${POE2DB_BASE}/us/${category}`;
      const before = old[group.name]?.[category];
      let next: ItemCategory | undefined;
      try {
        const doc = toDocument(await politeFetch(url), url);
        const items = parseItemCards(doc);
        for (const sub of SUB_PAGES[category] ?? []) {
          const subUrl = `${POE2DB_BASE}/us/${sub}`;
          const subItems = parseItemCards(toDocument(await politeFetch(subUrl), subUrl));
          // A stub sub-page must not pass silently behind a count-only guard.
          if (subItems.length === 0) console.warn(`${category}/${sub}: sub-page parsed 0 items`);
          items.push(...subItems);
        }
        const shrinkOk = ALLOW_SHRINK.has(category);
        if (items.length > 0 && (shrinkOk || items.length >= (before?.items.length ?? 0))) {
          next = {
            name: category.replace(/_/g, " "),
            url: `/${category}`,
            items,
            modifiers: parseModifiers(doc),
            source: url,
            scrapedAt,
          };
          fresh.push(...items);
        } else console.error(`${category}: parsed ${items.length} items, fewer than the old file`);
      } catch (error) {
        if (error instanceof SourceRefusedError) throw error;
        console.error(`${category}: ${error instanceof Error ? error.message : error}`);
      }
      const kept = next ?? before;
      if (kept) data[group.name][category] = kept;
      console.log(
        `${group.name}/${category}: items ${before?.items.length ?? 0} -> ${kept?.items.length ?? 0}, ` +
          `mods ${before?.modifiers?.length ?? 0} -> ${kept?.modifiers?.length ?? 0}${next ? "" : " (old kept)"}`
      );
    }
  }

  writeIfSane(file, data, {
    count: () => fresh.length,
    // Only freshly scraped items are checked; kept old categories are as they were.
    validate: () => {
      if (fresh.some((i) => !i.name || !i.url)) return "an item has no name or url";
      const noIcon = fresh.filter((i) => !i.icon).length;
      return noIcon > fresh.length / 10 ? `${noIcon} items have no icon` : undefined;
    },
    compare: (next, prev) =>
      countItems(next) < countItems(prev)
        ? `${countItems(next)} items is fewer than the old ${countItems(prev)}`
        : undefined,
  });
  console.log(
    `items.json: ${countItems(old)} -> ${countItems(data)} items (${fresh.length} scraped)`
  );
});
