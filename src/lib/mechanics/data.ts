import type {
  BaseContent,
  ContentCategory,
  ContentIcon,
  ContentWithMeta,
} from "~/lib/shared/types";

import { DATA_VERSION } from "~/config/game-version";

import speedKeywords from "../../../public/data/speed-keywords.json";

// Mechanics reference for Path of Exile 2, checked against the 1.0.1 patch notes,
// poe2db.tw/us (Version 1.0.1) and poe2wiki.net. Where a rule's newest source is an
// older patch note or a wiki version history and no 1.0.x note changes it, the text
// says which version it comes from.
// Image fields were intentionally removed: they pointed at /public/mechanics/*
// assets that do not exist and rendered as 404s.
//
export const MECHANICS_DATA_VERSION = DATA_VERSION.mechanics;

export const mechanics: Record<ContentCategory, BaseContent> = {
  "status-effects": {
    title: "Ailments & Status Effects",
    description: "How PoE2's threshold-based ailments and status effects work",
    sections: [
      {
        title: "Ailment Overview",
        // Every cell is taken from the subsection text below; no new text.
        table: {
          caption: "Ailments at a glance",
          columns: ["Ailment", "Kind", "Effect", "Build-up"],
          rows: [
            ["Ignite", "Damaging", "Fire damage over time", "About 1% chance per 5% of the ailment threshold dealt as fire (Flammability)"],
            ["Poison", "Damaging", "Stacks as chaos damage over time", "—"],
            ["Bleed", "Damaging", "Physical damage over time", "Static chance, not threshold-scaled"],
            ["Shock", "Non-damaging", "Target takes increased damage", "About 1% chance per 4% of the ailment threshold dealt as lightning"],
            ["Freeze", "Non-damaging", "Locks the target in place", "Scales with cold relative to the target's threshold"],
            ["Chill", "Non-damaging", "Slows the target", "Scales with cold relative to the target's threshold"],
          ],
        },
        content: [
          "PoE2 uses an ailment-threshold model rather than a flat per-hit chance. Each target has an ailment threshold, and the size of your hit relative to that threshold determines how much you build toward an ailment.",
          "Non-damaging ailments (Shock, Freeze, Chill, Electrocute, Heavy Stun, Pin) and damaging ailments (Ignite, Poison, Bleed) scale differently. Larger hits relative to the target build ailments faster, which is why bosses with very high thresholds are harder to freeze or shock.",
          "Critical strikes and high single-hit damage make ailment application far more reliable than spreading the same damage across many small hits.",
        ],
        subsections: [
          {
            title: "Damaging Ailments",
            content: [
              "Ignite deals fire damage over time and is built up through the Flammability debuff: roughly each 5% of a target's ailment threshold dealt as fire adds about 1% chance to ignite, and at 100% Flammability all fire hits ignite. Ignite lasts 5 seconds by default since 1.0.0 (previously 4). This replaces the old flat per-hit ignite chance.",
              "Poison stacks as chaos damage over time. Its base damage is 20% of the hit's combined pre-mitigation physical and chaos damage per second. It lasts 4 seconds by default since 1.0.0 (previously 2).",
              "Bleed deals physical damage over time, equal to 30% of the hit's pre-mitigation physical damage per second since 1.0.0 (previously 15%), and remains a static chance-based ailment rather than a threshold-scaled one. By default it lasts 8 seconds on monsters since 1.0.0 (previously 5).",
            ],
          },
          {
            title: "Non-Damaging Ailments",
            content: [
              "Shock makes the target take 20% increased damage by default. Build-up is threshold-scaled (around 1% chance per 4% of the ailment threshold dealt as lightning).",
              "Freeze locks a target in place; Chill slows it. Both scale with cold relative to the target's threshold.",
              "Electrocute, Heavy Stun and Pin are additional build-up ailments. Their exact coefficients are not fully confirmed across sources, so plan around the general 'bigger hits build faster' rule rather than precise numbers.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Damage Types",
        description: "How damage types and conversion interact with ailments",
        href: "/mechanics/damage-types",
        type: "mechanic",
      },
      {
        title: "Combat Guide",
        description: "Apply ailments effectively in combat",
        href: "/guides/combat",
        type: "guide",
      },
    ],
  },

  "damage-types": {
    title: "Damage Types & Scaling",
    description: "PoE2's damage calculation order, conversion, crit and resistance rules",
    sections: [
      {
        title: "Damage Calculation Order",
        content: [
          "Damage in PoE2 is built in a fixed order: base damage, plus flat added damage, then multiplied by your total 'increased/reduced' modifiers (added together into one bucket), then multiplied by each separate 'more/less' modifier, then by attack/cast rate, and finally by critical strikes.",
          "'Increased' and 'reduced' modifiers stack additively: 20% increased Fire and 20% increased Elemental combine to x1.4. 'More' and 'less' modifiers are always multiplicative with everything, including each other: two '20% more' modifiers give x1.44, not x1.4.",
          "Because 'more' multipliers compound, a small number of them is often worth more than a large pile of 'increased' modifiers.",
        ],
        subsections: [
          {
            title: "Conversion",
            content: [
              "Conversion always proceeds forward along Physical -> Lightning -> Cold -> Fire -> Chaos, never backward.",
              "Skill-inherent conversion is applied first, then global conversion, normalised so you never convert more than 100% of an original type.",
              "Critical PoE2 rule: after conversion, only modifiers to the resulting type apply. If you fully convert Physical to Cold, 'increased Physical Damage' no longer helps - only Cold modifiers do. 'Gain X% as extra [type]' is different: it adds extra damage without removing the source.",
            ],
          },
          {
            title: "Critical Strikes",
            content: [
              "Base critical chance is set per skill.",
              "The base Critical Damage Bonus is +100%, so a critical strike deals 200% of base damage (double). '+#% to Critical Damage Bonus' raises that bonus.",
              "The Critical Damage Bonus multiplies the damage dealt by Critical Hits.",
            ],
          },
          {
            title: "Resistance, Exposure & Penetration",
            content: [
              "Exposure applies a flat reduction to a single elemental resistance (-30% unless the source says otherwise since 1.0.0, previously -20%). Multiple Exposures of the same element do not stack - only the strongest applies; different elements stack independently.",
              "Exposure and curses both lower resistance and can push it negative.",
              "Key PoE2 difference: penetration does nothing once effective resistance is 0 or negative. Use exposure and curses to push resistance toward 0, then penetration to finish the gap.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Ailments & Status Effects",
        description: "How damage types feed into ailments",
        href: "/mechanics/status-effects",
        type: "mechanic",
      },
      {
        title: "Combat Guide",
        description: "Master the fundamentals of PoE2 combat",
        href: "/guides/combat",
        type: "guide",
      },
    ],
  },

  "character-stats": {
    title: "Attributes & Defences",
    description: "Core attributes, Spirit, speed, and PoE2's defence layers",
    sections: [
      {
        title: "Core Attributes",
        content: [
          "PoE2's three core attributes grant only flat bonuses - they do not give the percentage scaling they did in PoE1.",
          "Strength grants +2 Maximum Life per point (a flat bonus, with no melee or other damage). Dexterity grants +6 Accuracy Rating per point and does NOT grant Evasion. Intelligence grants +2 Mana per point and does NOT grant Energy Shield.",
          "Spirit is a separate resource, not a scaled attribute. It pays reservations for persistent effects such as auras, heralds, permanent minions and persistent buffs. Permanent Spirit comes from campaign quest rewards, gear and ascendancy passives (poe2wiki) - it does not scale from Strength, Dexterity or Intelligence.",
        ],
        subsections: [
          {
            title: "Life, Mana & Energy Shield",
            content: [
              "Life is your primary defence and scales mainly from your level, Strength (+2 per point) and passive tree life nodes.",
              "Mana powers skills and can be reserved by persistent effects (paid via Spirit in many cases).",
              "Energy Shield is a secondary pool that recharges automatically: base recharge is 12.5% of maximum ES per second, beginning after 4 seconds of taking no ES damage. (The old '20%/sec after 2s' framing is incorrect.)",
            ],
          },
        ],
      },
      {
        // In-game keyword text from poe2db.tw/us/Keywords (npm run scrape:keywords, #43).
        title: "Attack, Cast & Movement Speed",
        content: speedKeywords.keywords.map((k) => `${k.name}: ${k.description}`),
      },
      {
        title: "Defence Layers",
        content: [
          "PoE2 layers several defences. No single layer is sufficient for endgame - combine them.",
          "Armour reduces physical damage from hits, Evasion avoids attacks entirely, Block stops hits outright, Deflection reduces hits, Energy Shield and Runic Ward act as extra pools, and recovery (life regen, leech, flasks) keeps you topped up.",
        ],
        subsections: [
          {
            title: "Armour & Evasion",
            content: [
              "Armour reduces physical hit damage by Armour / (Armour + C x damage taken), capped at 90%. The game does not publish C, and community sources give 10 or 12. That puts 50% reduction at roughly 10-12x the hit in armour, 75% at 30-36x, and 90% at 90-108x.",
              "Evasion gives a chance to avoid attacks. Chance to Evade is capped at 95% (poe2wiki). Evasion is not a pure random roll: it uses a deterministic entropy counter, so a hit lands after a set run of evades (poe2wiki, Evasion).",
              "Spells are not evaded and do not use accuracy - they skip the hit check entirely; accuracy and the distance penalty apply only to attacks.",
            ],
          },
          {
            title: "Block & Deflection",
            content: [
              "Base maximum Block is 50% (it was 75% before 0.3.0, per poe2wiki). Modifiers can raise the maximum.",
              "Deflection is a newer layer. Chance to Deflect (the formula the poe2wiki gives since 0.5.0) = 150 x (1 - A / (A + 0.12 x D)), capped at 95%, where A is the attacker's Accuracy Rating and D is your Deflection Rating. A successful deflect reduces that hit's damage by 40%, and unlike Evasion it works against boss attacks.",
            ],
          },
          {
            title: "Runic Ward & Leech Cap",
            content: [
              "Runic Ward is a last line of protection (poe2db): if damage would take your Life to 0, you drop to 1 Life and Runic Ward takes the rest. You still die if the Ward cannot absorb it all. It does not protect against Life loss that is not caused by taking damage. Its source is Runeforging with Verisium.",
              "Leech has a per-hit input cap: for leech calculation only, a single hit is treated as dealing at most 40,000 damage. Hits below 40k are unaffected; a larger hit is treated as 40k for leech purposes. This caps leech input per hit, not total leeched life.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Character Building",
        description: "Plan attributes and defences for your build",
        href: "/guides/character-building",
        type: "guide",
      },
      {
        title: "Combat System",
        description: "How defences hold up in combat",
        href: "/mechanics/combat",
        type: "mechanic",
      },
    ],
  },

  economy: {
    title: "Currency & Crafting",
    description: "PoE2's currency orbs and crafting systems",
    sections: [
      {
        title: "Core Currency Orbs",
        content: [
          "PoE2's economy uses crafting orbs as both crafting tools and trade currency. Prices are league-volatile and reset roughly every 3-5 months, so always check the official trade site for live values rather than relying on fixed ratios.",
          "The most important behavioural change vs PoE1: the Chaos Orb removes one random modifier and adds one new random modifier - it is NOT a full reroll. This has been the behaviour since launch.",
        ],
        subsections: [
          {
            title: "Common Orbs",
            content: [
              "Transmutation: Normal -> Magic (1 mod). Augmentation: adds a 2nd mod to a 1-mod Magic item. Alchemy: Normal or Magic -> Rare (4 mods). Regal: Magic -> Rare (+1 mod).",
              "Exalted: adds a new random mod to a Rare. Divine: rerolls the numeric values of existing mods (not which mods). Chaos: removes one random mod and adds one new random mod on a Rare.",
              "Vaal: permanently corrupts (random outcome). Annulment: removes one random mod. Orb of Chance: Normal -> Unique, or destroys the item. Fracturing Orb: permanently locks one mod on a Rare with at least 4 fracturable mods. Mirror of Kalandra: creates a mirrored copy of an item (rarest).",
            ],
          },
          {
            title: "Tiers & Newer Currency",
            content: [
              "Many orbs come in regular, Greater and Perfect tiers, each forcing a higher minimum modifier level (poe2db). Essences come in tiers and add a guaranteed mod.",
              "Newer crafting items include Hinekora's Lock (foresee the next currency outcome), Soul Cores (socketable augments), Bones / Desecration crafting from Abyss, and Verisium plus 13 Alloy currencies. The Alloys are Runic, Adaptive, Protective, Expansive, Swift, Cyclonic, Prismatic, Mystic, Sovereign, Celestial, Transcendent, the Runebinder's and the Runefather's (poe2db). Atmohua's, Cholotl's and Zantipi's Soul Cores convert 40% of requirements (previously 20%, per the 0.5.5 notes; poe2db lists 40%).",
              "Verisium also powers Runeforging, which adds Runic Ward to armour at the Runeforging bench.",
            ],
          },
          {
            title: "Removed / Not In Game",
            content: [
              "Orb of Alteration is not in the active game - PoE2 has no currency that rerolls a Magic item's modifiers.",
              "Orb of Scouring was removed - there is no scour-to-white currency.",
              "Many other PoE1 orbs (Blessed, Engineer's, Harbinger's, Binding, Horizon, and so on) are not part of the PoE2 system.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Trading Guide",
        description: "Turn currency knowledge into efficient trades",
        href: "/guides/trading",
        type: "guide",
      },
      {
        title: "Equipment & Crafting",
        description: "Apply currency to gear",
        href: "/guides/equipment",
        type: "guide",
      },
    ],
  },

  gameplay: {
    title: "Gameplay Systems",
    description: "Skills, support gems and core PoE2 systems",
    sections: [
      {
        title: "Skills & Support Gems",
        content: [
          "Active skills come from Uncut Skill Gems, which drop at area level. You 'engrave' an Uncut Skill Gem to pick or upgrade a specific skill.",
          "Support gems modify a linked skill. Supports carry tiers (for example Brink I) that set their stat ranges (poe2db). The one-copy-per-character restriction was removed in 0.3.0.",
          "The number 5 is the socket limit: the most support gems you can link to a single skill. Jeweller's Orbs add sockets (Lesser: 2 to 3, Greater: 3 to 4, Perfect: 4 to 5).",
        ],
        subsections: [
          {
            title: "Character Development",
            content: [
              "Leveling grants passive skill points and access to higher-level gems and gear.",
              "Each base class unlocks ascendancy specialisations through the Trial of the Sekhemas and the Trial of Chaos.",
              "Equipment provides defensive and offensive stats plus rune sockets; runes add fixed stats such as resistances or life.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Combat System",
        description: "Put skills into practice",
        href: "/mechanics/combat",
        type: "mechanic",
      },
      {
        title: "Character Building",
        description: "Plan skills and supports for a build",
        href: "/guides/character-building",
        type: "guide",
      },
    ],
  },

  combat: {
    title: "Combat System",
    description: "Offence, defence and accuracy fundamentals in PoE2",
    sections: [
      {
        title: "Combat Fundamentals",
        content: [
          "PoE2 combat blends fast action with deep scaling. Success comes from combining offence, layered defences, positioning and resource management.",
          "Attacks must hit: your chance to hit depends on your Accuracy versus the target's Evasion, and accuracy also suffers a distance penalty. Spells skip the hit check entirely and cannot be evaded.",
        ],
        subsections: [
          {
            title: "Accuracy & Distance",
            content: [
              "You gain +6 base Accuracy per character level and +6 Accuracy per Dexterity point (poe2wiki, since 0.3.0).",
              "Attacks take a distance penalty: there is no penalty within about 2 metres, scaling up to a maximum of around 90% less Accuracy beyond roughly 9 metres.",
              "Only attacks use accuracy and the distance penalty - spells always hit if in range.",
            ],
          },
          {
            title: "Offence & Defence",
            content: [
              "Main skills are scaled with up to five support gems plus passives and gear. Look for 'more' multipliers and conversion synergies rather than just piling on 'increased' modifiers.",
              "Layer defences: armour or evasion, block or deflection, energy shield or runic ward, and reliable recovery. Relying on a single layer is rarely enough for endgame.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Damage Types",
        description: "How your damage is calculated",
        href: "/mechanics/damage-types",
        type: "mechanic",
      },
      {
        title: "Boss Encounters",
        description: "Apply combat skills to bosses",
        href: "/mechanics/boss-fights",
        type: "mechanic",
      },
    ],
  },

  "boss-fights": {
    title: "Boss Encounters",
    description: "Approaching PoE2's campaign and endgame boss fights",
    sections: [
      {
        title: "Boss Mechanics",
        content: [
          "PoE2 bosses use telegraphed attacks, phases and arena hazards that test both your build and your mechanical execution.",
          "Bosses have very high ailment thresholds, so freezing or shocking them reliably requires large hits or heavy investment.",
          "Endgame culminates in pinnacle bosses: the original Arbiter of Ash and the new Arbiter of Divinity added in 0.5.0, plus each league mechanic's own pinnacle boss.",
          "Since the 0.5.5 patch notes, Arbiter of Ash has Fire Resistance and Cold Vulnerability, and Arbiter of Divinity has Lightning Resistance and Fire Vulnerability, instead of All Elemental Resistances. poe2db's monster pages list the same.",
        ],
        subsections: [
          {
            title: "Preparation",
            content: [
              "Cap your resistances and bring a healthy effective health pool plus reliable recovery before attempting pinnacle content.",
              "Learn telegraphs and phase transitions; many deaths come from unexpected abilities rather than raw damage.",
              "Consider a boss-focused skill and flask setup, since mapping configurations are often suboptimal for single-target fights.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Combat System",
        description: "Core combat fundamentals",
        href: "/mechanics/combat",
        type: "mechanic",
      },
      {
        title: "Boss Fight Mechanics",
        description: "Practical boss-fight tips",
        href: "/guides/boss-fights",
        type: "guide",
      },
    ],
  },

  "character-building": {
    title: "Character Building",
    description: "Planning offence, defence and progression for a PoE2 build",
    sections: [
      {
        title: "Build Planning",
        content: [
          "A solid build picks a main skill and damage type, then develops supporting mechanics and defences around it.",
          "Plan your scaling: identify your main 'more' multipliers, your conversion path (if any), and whether you scale ailments or hits. Remember only modifiers to the final damage type apply after conversion.",
          "Plan defences early. Layer armour/evasion with block/deflection, energy shield/runic ward and recovery rather than over-investing in one layer.",
        ],
        subsections: [
          {
            title: "Attributes & Spirit",
            content: [
              "Strength (+2 life each), Dexterity (+6 accuracy each) and Intelligence (+2 mana each) only give flat bonuses, so meet gem and gear requirements without expecting PoE1-style percentage scaling.",
              "Budget Spirit for the auras, heralds and persistent minions you want to run, since it is a limited reservation resource sourced from quests, gear and passives.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Attributes & Defences",
        description: "The stats behind every build",
        href: "/mechanics/character-stats",
        type: "mechanic",
      },
      {
        title: "Character Building Guide",
        description: "Practical build tips",
        href: "/guides/character-building",
        type: "guide",
      },
    ],
  },

  equipment: {
    title: "Equipment & Gearing",
    description: "Item rarities, sockets, runes and crafting in PoE2",
    sections: [
      {
        title: "Equipment Basics",
        content: [
          "Items come in Normal, Magic, Rare and Unique rarities, each with different modifier potential. Item level controls which modifiers can appear.",
          "Armour and weapons can have rune sockets; runes add fixed stats such as resistances or maximum life. Skill and support gems are socketed into your skills (not your gear) - supports link to a skill via support sockets added with Jeweller's Orbs (up to 5).",
        ],
        subsections: [
          {
            title: "Crafting Gear",
            content: [
              "Use currency orbs to craft: Transmutation/Augmentation for Magic, Alchemy/Regal for Rares, Exalted to add mods, Divine to reroll values, and Chaos to swap one mod for another.",
              "Deterministic options include Essences (add a guaranteed mod), Alloys (add a guaranteed mod, replacing an existing one), and Desecration/Bones crafting from Abyss.",
              "Fracturing Orbs lock a desirable mod in place, and Runeforging with Verisium can add Runic Ward to armour.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Currency & Crafting",
        description: "The orbs behind gearing",
        href: "/mechanics/economy",
        type: "mechanic",
      },
      {
        title: "Equipment & Crafting Guide",
        description: "Practical gearing tips",
        href: "/guides/equipment",
        type: "guide",
      },
    ],
  },

  progression: {
    title: "Campaign & Progression",
    description: "PoE2's campaign structure and leveling path",
    sections: [
      {
        title: "Campaign Structure",
        content: [
          "The 1.0 full release has a six-act campaign (official announcement, forum thread 4022317).",
          "1.0.0 removed the three Interludes that followed Act 4 in Early Access. Characters who were in the Interludes moved back to Kingsmarch, the Act 4 town, to play the new Acts 5 and 6. The old 'Cruel' second playthrough was removed in 0.3.0 - you no longer replay the campaign on a harder difficulty.",
          "Finishing the campaign unlocks the Atlas and endgame mapping.",
        ],
        subsections: [
          {
            title: "Leveling",
            content: [
              "Each level grants passive points; pick up resistance and skill-point side quests as you go.",
              "Keep resistances capped and life adequate for the current Act, and upgrade gear and gems regularly.",
              "Unlock your first ascendancy at the Trial of the Sekhemas, and your second at the Trial of Chaos.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Endgame Mapping",
        description: "What comes after the campaign",
        href: "/mechanics/mapping",
        type: "mechanic",
      },
      {
        title: "Progression Guide",
        description: "Practical leveling tips",
        href: "/guides/progression",
        type: "guide",
      },
    ],
  },

  mapping: {
    title: "Endgame & Atlas",
    description: "Waystones, the Atlas tree and PoE2's endgame",
    sections: [
      {
        title: "Atlas & Waystones",
        content: [
          "PoE2's endgame is built on Waystones and the Atlas, not PoE1-style Watchstones. Waystones are map keys consumed in the Map Device and range Tier I-XVI (Tier 16 only comes from corrupting a Tier 15 Waystone, per poe2wiki).",
          "Since 0.5.0, Waystones must be identified before they can be used (poe2wiki; no 1.0.x note removes this).",
          "Precursor Towers reveal the surrounding Atlas and let you apply Tablets to inject league mechanics into nearby maps.",
        ],
        subsections: [
          {
            title: "Atlas Tree & Progression",
            content: [
              "1.0.0 rebuilt the core Atlas Passive Tree with far fewer nodes: 75 points fill it, and some difficulty nodes became optional choices. Points come only from fortress maps with icons and from quest objectives, and more are available than you need.",
              "Each league mechanic (Breach, Delirium, Abyss, Expedition, Ritual) has its own sub-tree, questline and pinnacle boss. Since 1.0.0 a league pinnacle boss awards 3 points for its sub-tree (previously 6; Expedition is unchanged).",
              "Masters of the Atlas (Doryani, Hilda, Jado) each have 12 passives; once their quest is done you can select up to 4 (poe2wiki, added in 0.5.0).",
              "Citadels are boss maps on the Atlas. They include the Copper, Iron and Stone Citadels (poe2wiki), and 0.5.0 added two more.",
              "0.5.5 made Expeditions a core Atlas mechanic, including in Standard (you can find them from Act 4 onwards in the campaign, and the Verisium Anvil unlocks with The Runeseeker quest in Act 4, outside the Runes of Aldur league). In the Forbidden Rites league, which has ended, Sacred Blooms from Rituals could add the Viridian Wildwood to a cluster of Atlas Maps. Per the 0.5.5 notes, a Grand Mirror's Delirium Fog spreads to 10 Maps (previously 8-14 on lower-Tier Maps and 10-16 on high-Tier Maps); no 1.0.x note changes this.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Currency & Crafting",
        description: "Spend your endgame loot",
        href: "/mechanics/economy",
        type: "mechanic",
      },
      {
        title: "Mapping Guide",
        description: "Practical mapping tips",
        href: "/guides/mapping",
        type: "guide",
      },
    ],
  },

  trading: {
    title: "Trading",
    description: "How trading works in PoE2",
    sections: [
      {
        title: "Trading Fundamentals",
        content: [
          "Trade items on the official PoE2 trade site (pathofexile.com/trade/search/poe2), which provides search filters and a contact button that formats whispers for you.",
          "Stackable currency can be traded through the in-game Currency Exchange.",
          "Prices are player-driven and reset each league, so price-check against current listings rather than fixed ratios.",
        ],
        subsections: [
          {
            title: "Price Checking",
            content: [
              "Compare similar items by matching their key modifiers, item level and base type.",
              "Use pseudo-stat searches (such as total resistance) to find equivalent gear quickly.",
              "Account for near-perfect rolls and demand when pricing high-end items, and use live search for rare or high-value targets.",
            ],
          },
        ],
      },
    ],
    relatedContent: [
      {
        title: "Currency & Crafting",
        description: "Understand what you're trading",
        href: "/mechanics/economy",
        type: "mechanic",
      },
      {
        title: "Trading Guide",
        description: "Practical trading tips",
        href: "/guides/trading",
        type: "guide",
      },
    ],
  },
};

const mechanicIconMap: Record<ContentCategory, ContentIcon> = {
  "damage-types": "Zap",
  "status-effects": "Activity",
  "character-stats": "User",
  economy: "Coins",
  gameplay: "Book",
  trading: "Coins",
  "boss-fights": "Sword",
  "character-building": "User",
  equipment: "Box",
  combat: "Crosshair",
  progression: "ArrowUp",
  mapping: "Map",
};

export const mechanicsWithMeta: ContentWithMeta[] = Object.entries(mechanics).map(
  ([id, mechanic]) => ({
    ...mechanic,
    id: id as ContentCategory,
    icon: mechanicIconMap[id as ContentCategory],
  })
);
