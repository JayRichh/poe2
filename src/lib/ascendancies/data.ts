// Path of Exile 2 ascendancy data. Roster: the official 1.0.0 passive tree export
// (grindinggear/poe2-skilltree-export tag 1.0.0) lists 10 base classes with 26
// ascendancies plus the Abyssal Lich variant. Marauder and Templar have no
// ascendancies in that export and are excluded. Descriptions were rechecked against
// the notables in public/data/nodes.json and nodes_desc.json (tree 1.0.1).

import { DATA_VERSION, GAME_VERSION } from "~/config/game-version";

export const POE2_DATA_VERSION = DATA_VERSION.ascendancies;

/** Game version the ascendancy descriptions were checked against (issue #49). */
export function descriptionVersion(): string {
  return GAME_VERSION;
}

/** Key features and mechanics that name a damage type, for the card's damage line. */
export function damageFocus(ascendancy: Pick<Ascendancy, "keyFeatures" | "mechanics">): string[] {
  return [...new Set([...ascendancy.keyFeatures, ...ascendancy.mechanics])].filter((entry) =>
    /\b(physical|fire|cold|lightning|chaos|elemental)\b/i.test(entry)
  );
}

export type BaseClassId =
  | "warrior"
  | "witch"
  | "ranger"
  | "mercenary"
  | "monk"
  | "sorceress"
  | "huntress"
  | "druid"
  | "duelist"
  | "shadow";

export type AscendancyClass =
  // Warrior
  | "warbringer"
  | "titan"
  | "smith-of-kitava"
  // Witch
  | "infernalist"
  | "bloodmage"
  | "lich"
  // Ranger
  | "deadeye"
  | "pathfinder"
  // Mercenary
  | "witchhunter"
  | "gemling"
  | "tactician"
  // Monk
  | "invoker"
  | "acolyte"
  | "martial-artist"
  // Sorceress
  | "stormweaver"
  | "chronomancer"
  | "disciple-of-varashta"
  // Huntress
  | "amazon"
  | "ritualist"
  | "spirit-walker"
  // Druid
  | "shaman"
  | "oracle"
  // Duelist
  | "master-at-arms"
  | "knight"
  // Shadow
  | "assassin"
  | "infiltrator";

export interface BaseClass {
  id: BaseClassId;
  name: string;
  attributes: string;
  description: string;
}

export interface Ascendancy {
  title: string;
  baseClass: BaseClassId;
  /** Patch the ascendancy first became available, e.g. "0.1.0". */
  introduced: string;
  description: string;
  playstyle: string;
  keyFeatures: string[];
  mechanics: string[];
  buildTypes: string[];
}

export interface AscendancyWithMeta extends Ascendancy {
  id: AscendancyClass;
  /** Optional hero image; only the launch (0.1.0) ascendancies have art assets. */
  image?: string;
}

export const baseClasses: Record<BaseClassId, BaseClass> = {
  warrior: {
    id: "warrior",
    name: "Warrior",
    attributes: "Strength",
    description:
      "A heavy melee bruiser that relies on Strength, big two-handed weapons, slams and armour to fight up close.",
  },
  witch: {
    id: "witch",
    name: "Witch",
    attributes: "Intelligence",
    description:
      "An Intelligence spellcaster and summoner who commands minions, fire, chaos and energy shield.",
  },
  ranger: {
    id: "ranger",
    name: "Ranger",
    attributes: "Dexterity",
    description:
      "A Dexterity bow specialist built around mobility, accuracy and projectile damage.",
  },
  mercenary: {
    id: "mercenary",
    name: "Mercenary",
    attributes: "Strength / Dexterity",
    description:
      "A crossbow-wielding hybrid that swaps ammunition types and grenades, scaling on Strength and Dexterity.",
  },
  monk: {
    id: "monk",
    name: "Monk",
    attributes: "Dexterity / Intelligence",
    description:
      "A fast Dexterity/Intelligence martial fighter using quarterstaves, combo strikes and elemental power charges.",
  },
  sorceress: {
    id: "sorceress",
    name: "Sorceress",
    attributes: "Intelligence",
    description:
      "An Intelligence elementalist focused on lightning, cold and fire spellcasting with strong area control.",
  },
  huntress: {
    id: "huntress",
    name: "Huntress",
    attributes: "Dexterity",
    description:
      "A Dexterity spear-and-buckler skirmisher added in 0.2.0 (Dawn of the Hunt), blending melee throws and parries.",
  },
  druid: {
    id: "druid",
    name: "Druid",
    attributes: "Strength / Intelligence",
    description:
      "A Strength/Intelligence shapeshifter added in 0.4.0 (The Last of the Druids) who transforms into Bear, Wolf and Wyvern forms. PoE2's first STR/INT hybrid class.",
  },
  duelist: {
    id: "duelist",
    name: "Duelist",
    attributes: "Strength / Dexterity",
    description:
      "A Strength/Dexterity class whose ascendancies arrived in the 1.0.0 full release: Master at Arms and Knight.",
  },
  shadow: {
    id: "shadow",
    name: "Shadow",
    attributes: "Dexterity / Intelligence",
    description:
      "A Dexterity/Intelligence class whose ascendancies arrived in the 1.0.0 full release: Assassin and Infiltrator.",
  },
};

export const ascendancies: Record<AscendancyClass, Ascendancy> = {
  // ----- Warrior -----
  warbringer: {
    title: "Warbringer",
    baseClass: "warrior",
    introduced: "0.1.0",
    description:
      "A Warrior who fights with Warcries, Totems and a Shield. Warcaller's Bellow makes Warcries explode Corpses, Answered Call adds a Totem and triggers Ancestral Spirits, and Wooden Wall sends part of the damage you take to your nearest Totem. Imploding Impacts lets you break Armour below zero.",
    playstyle: "Warcry, Totem and Shield bruiser",
    keyFeatures: ["Warcaller's Bellow", "Answered Call", "Imploding Impacts", "Turtle Charm"],
    mechanics: ["Warcries", "Totems", "Armour Break", "Block"],
    buildTypes: ["Warcry Slammer", "Totem Warrior"],
  },
  titan: {
    title: "Titan",
    baseClass: "warrior",
    introduced: "0.1.0",
    description:
      "A Warrior built around Slam Skills and size. Earthbreaker gives Slams a chance to cause an Aftershock, Ancestral Empowerment boosts every second Slam and Crushing Impacts adds damage against Heavy Stunned enemies. Stone Skin and Mysterious Lineage raise Body Armour and maximum Life.",
    playstyle: "Slow, durable Slam attacker",
    keyFeatures: ["Earthbreaker", "Ancestral Empowerment", "Crushing Impacts", "Stone Skin"],
    mechanics: ["Aftershocks", "Heavy Stun", "Armour and Life"],
    buildTypes: ["Two-Handed Slammer", "Stun Build"],
  },
  "smith-of-kitava": {
    title: "Smith of Kitava",
    baseClass: "warrior",
    introduced: "0.2.0",
    description:
      "A Warrior ascendancy added in Dawn of the Hunt centred on Body Armour. Most notables add bonuses granted by your Body Armour, Smith's Masterwork requires a Normal Body Armour, and the skills Manifest Weapon and Temper Weapon come from Living Weapon and Against the Anvil.",
    playstyle: "Body Armour-focused Warrior",
    keyFeatures: ["Smith's Masterwork", "Living Weapon", "Against the Anvil", "Fire Resistance sharing"],
    mechanics: ["Body Armour bonuses", "Thorns", "Fire Resistance"],
    buildTypes: ["Body Armour Melee"],
  },

  // ----- Witch -----
  infernalist: {
    title: "Infernalist",
    baseClass: "witch",
    introduced: "0.1.0",
    description:
      "A Witch who trades Life for demonic power. Loyal Hellhound summons an Infernal Hound, Demonic Possession grants Demon Form and Pyromantic Pact adds extra Fire damage. Beidat's Will, Gaze and Hand each reserve Life for Spirit, Mana or Energy Shield.",
    playstyle: "Fire caster and minion summoner",
    keyFeatures: ["Loyal Hellhound", "Demonic Possession", "Pyromantic Pact", "Beidat's Will"],
    mechanics: ["Extra Fire damage", "Infernal Hounds", "Life reservation"],
    buildTypes: ["Fire Caster", "Minion Summoner"],
  },
  bloodmage: {
    title: "Blood Mage",
    baseClass: "witch",
    introduced: "0.1.0",
    description:
      "A Witch who pays for skills with Life. Sanguimancy adds a Life cost equal to the Mana cost and grants Life Remnants, Vitality Siphon leeches Spell damage as Life and Sunder the Flesh sets the base Critical Hit Chance of Spells to 15%. Crimson Power turns Body Armour Energy Shield into extra Life.",
    playstyle: "Life-cost spellcaster",
    keyFeatures: ["Sanguimancy", "Vitality Siphon", "Sunder the Flesh", "Crimson Power"],
    mechanics: ["Life costs", "Life Leech", "Spell Critical Hits"],
    buildTypes: ["Life-Cost Caster", "Crit Spellcaster"],
  },
  lich: {
    title: "Lich",
    baseClass: "witch",
    introduced: "0.2.0",
    description:
      "A Witch ascendancy added in Dawn of the Hunt built on curses, Mana and Energy Shield. Notables give Curses infinite Duration, grant Unholy Might, let Spells consume Power Charges for more damage, let you socket a Jewel in the Phylactery and stop your Life from changing while you have Energy Shield. An unlockable Abyssal Lich variant swaps several notables (it is a variant, not a separate ascendancy).",
    playstyle: "Curse and Energy Shield caster",
    keyFeatures: ["Incessant Cacophony", "Necromantic Conduit", "Crystalline Phylactery", "Eternal Life"],
    mechanics: ["Curses", "Unholy Might", "Energy Shield sacrifice"],
    buildTypes: ["Curse Caster"],
  },

  // ----- Ranger -----
  deadeye: {
    title: "Deadeye",
    baseClass: "ranger",
    introduced: "0.1.0",
    description:
      "A Ranger who fires more projectiles and moves faster. Endless Munitions adds a Projectile to Skills, Gathering Winds grants Tailwind on Skill use and Avidity and Thrilling Chase strengthen Frenzy Charges. Bullseye applies Critical Weakness when you consume a Mark.",
    playstyle: "Mobile projectile specialist",
    keyFeatures: ["Endless Munitions", "Gathering Winds", "Mirage Deadeye", "Bullseye"],
    mechanics: ["Extra Projectiles", "Tailwind", "Frenzy Charges", "Marks"],
    buildTypes: ["Bow Crit", "Projectile Clearer"],
  },
  pathfinder: {
    title: "Pathfinder",
    baseClass: "ranger",
    introduced: "0.1.0",
    description:
      "A Ranger of poisons, flasks and movement. Overwhelming Toxicity doubles how many of your Poisons can affect a target, Enduring Elixirs keeps Life Flask effects running at full Life and Relentless Pursuit stops Slows affecting your speed. Path of the Warrior or Sorceress opens a second starting point on the passive tree.",
    playstyle: "Poison and flask Ranger",
    keyFeatures: ["Overwhelming Toxicity", "Enduring Elixirs", "Sustainable Practices", "Relentless Pursuit"],
    mechanics: ["Poison stacking", "Life Flasks", "Movement"],
    buildTypes: ["Poison Build", "Flask Sustain"],
  },

  // ----- Mercenary -----
  witchhunter: {
    title: "Witchhunter",
    baseClass: "mercenary",
    introduced: "0.1.0",
    description:
      "A Mercenary ascendancy built on breaking enemy Concentration: Witchbane and No Mercy reward damaging it, Obsessive Rituals grants Sorcery Ward, and Judge, Jury, and Executioner grants Decimating Strike. Pitiless Killer adds Culling Strike and Weapon Master converts 100 Passive Skill Points to Weapon Set points.",
    playstyle: "Concentration-breaking executioner",
    keyFeatures: ["Witchbane", "Sorcery Ward", "Pitiless Killer", "Weapon Master"],
    mechanics: ["Enemy Concentration", "Culling Strike", "Corpse explosions"],
    buildTypes: ["Culling Hunter"],
  },
  gemling: {
    title: "Gemling Legionnaire",
    baseClass: "mercenary",
    introduced: "0.1.0",
    description:
      "A Mercenary fused with skill gems. Advanced Thaumaturgy gives Gem Quality an additional effect, Integrated Efficiency and Thaumaturgical Infusion reward the colours of your Support Gems, and Adaptive Capability lets your highest Attribute meet Gem requirements.",
    playstyle: "Gem-scaling hybrid",
    keyFeatures: ["Advanced Thaumaturgy", "Integrated Efficiency", "Adaptive Capability", "Enhanced Effectiveness"],
    mechanics: ["Gem Quality", "Support Gem colours", "Attributes"],
    buildTypes: ["Gem-Scaling Attacker", "Hybrid Caster"],
  },
  tactician: {
    title: "Tactician",
    baseClass: "mercenary",
    introduced: "0.2.0",
    description:
      "A Mercenary ascendancy built on Totems, Banners and Allies. Unleash Hell! grants Supporting Fire, Cannons, Ready! adds a Totem that fires when you fire a Projectile Attack, Whoever Pays Best builds Glory on Banners and Right Where We Want Them lets Projectile damage Pin enemies.",
    playstyle: "Totem, Banner and Pin Mercenary",
    keyFeatures: ["Unleash Hell!", "Cannons, Ready!", "Whoever Pays Best", "Right Where We Want Them"],
    mechanics: ["Totems", "Glory", "Pinned enemies"],
    buildTypes: ["Totem Support"],
  },

  // ----- Monk -----
  invoker: {
    title: "Invoker",
    baseClass: "monk",
    introduced: "0.1.0",
    description:
      "A Monk who gains extra Lightning and Cold damage (I am the Thunder..., I am the Blizzard...), triggers Elemental Expression on Melee Critical Hits, ignores enemy Elemental Resistances with Critical Hits and grants Meditate and Unbound Avatar. Armour Physical Damage Reduction uses combined Armour and Evasion.",
    playstyle: "Elemental quarterstaff combatant",
    keyFeatures: ["Extra Lightning and Cold damage", "Elemental Expression", "Meditate", "Unbound Avatar"],
    mechanics: ["Critical Hits ignoring resistances", "Meta Skills", "Spirit from Energy Shield"],
    buildTypes: ["Elemental Monk"],
  },
  acolyte: {
    title: "Acolyte of Chayula",
    baseClass: "monk",
    introduced: "0.1.0",
    description:
      "A Monk devoted to the Beast Chayula. Notables grant Keeper of the Flame, Void Illusion, Archon of Chayula, Herald of Chayula and Into the Breach, and add Chaos Resistance, Chaos leech and stronger Remnants.",
    playstyle: "Chaos-focused martial caster-hybrid",
    keyFeatures: ["Keeper of the Flame", "Archon of Chayula", "Herald of Chayula", "Chayula's Gift"],
    mechanics: ["Chaos damage and resistance", "Remnants"],
    buildTypes: ["Chaos Monk"],
  },
  "martial-artist": {
    title: "Martial Artist",
    baseClass: "monk",
    introduced: "0.5.0",
    description:
      "A Monk ascendancy added in Return of the Ancients (0.5.0). Hollow Form, Hollow Resonance and Hollow Focus Techniques grant skills, Runic Meridians adds Rune-only tattoo sockets, Way of the Stonefist turns Gloves into Fists of Stone and Martial Master lets Skills build and retain Combo regardless of Weapon Set.",
    playstyle: "Combo-driven unarmed Monk",
    keyFeatures: ["Hollow Form Technique", "Runic Meridians", "Way of the Stonefist", "Martial Master"],
    mechanics: ["Combo", "Mountain's Teachings", "Rune tattoos"],
    buildTypes: ["Combo Striker"],
  },

  // ----- Sorceress -----
  stormweaver: {
    title: "Stormweaver",
    baseClass: "sorceress",
    introduced: "0.1.0",
    description:
      "A Sorceress who masters storms and ailments. Notables let targets carry two Shocks or two Chills, grant constant Arcane Surge, trigger Elemental Storm on Spell Critical Hits and let all Hit damage contribute to Chill and Shock.",
    playstyle: "High-tempo lightning/cold spellcaster",
    keyFeatures: ["Strike Twice", "Constant Gale", "Tempest Caller", "Shaper of Storms"],
    mechanics: ["Shock and Chill stacking", "Arcane Surge", "Elemental Infusions"],
    buildTypes: ["Lightning Caster", "Cold Caster"],
  },
  chronomancer: {
    title: "Chronomancer",
    baseClass: "sorceress",
    introduced: "0.1.0",
    description:
      "A Sorceress who bends time. Notables grant Time Snap, Temporal Rift, Inevitable Agony and Time Freeze, give Spells a chance to Echo or Repeat, Slow nearby enemies and delay part of the damage you take with Phased Form.",
    playstyle: "Time-manipulation control caster",
    keyFeatures: ["Time Snap", "Time Freeze", "Temporal Rift", "Phased Form"],
    mechanics: ["Sands of Time", "Echo and Repeat", "Slows"],
    buildTypes: ["Control Caster"],
  },
  "disciple-of-varashta": {
    title: "Disciple of Varashta",
    baseClass: "sorceress",
    introduced: "0.4.0",
    description:
      "A Sorceress ascendancy added in The Last of the Druids (0.4.0) that commands three Djinn. Its notables grant skills named for Kelari, Navira and Ruzhan (Kelari's Deception, Navira's Well, Ruzhan's Fury and others), take 100% of Elemental Damage from Mana before Life and let you equip a Focus while wielding a Staff.",
    playstyle: "Djinn-commanding caster",
    keyFeatures: ["Barya of Kelari", "Barya of Navira", "Barya of Ruzhan", "Instruments of Power"],
    mechanics: ["Granted skills", "Elemental Damage taken from Mana", "Time-Lost Jewel radius"],
    buildTypes: ["Spellcaster"],
  },

  // ----- Huntress -----
  amazon: {
    title: "Amazon",
    baseClass: "huntress",
    introduced: "0.2.0",
    description:
      "A Huntress ascendancy from Dawn of the Hunt built on accuracy and Open Weakness. Critical Strike converts excess Hit chance into Critical Hit chance, Penetrate adds Physical damage from Accuracy and Predatory Instinct reveals Weaknesses on Rare and Unique enemies. Azmeri Brew lets Life and Mana Flasks recover both.",
    playstyle: "Accuracy and weakness-focused skirmisher",
    keyFeatures: ["Critical Strike", "Penetrate", "Predatory Instinct", "Stalking Panther"],
    mechanics: ["Accuracy", "Open Weakness", "Elemental Surge"],
    buildTypes: ["Accuracy Crit"],
  },
  ritualist: {
    title: "Ritualist",
    baseClass: "huntress",
    introduced: "0.2.0",
    description:
      "A Huntress ascendancy from Dawn of the Hunt. Notables add a Ring slot and a Charm slot, strengthen Rings and Amulets, grant Ritual Sacrifice, Blood Boil and Queen's Procession, and let Elemental damage contribute to Bleeding.",
    playstyle: "Charm, ring and Bleed Huntress",
    keyFeatures: ["Intricate Sigils", "Unfurled Finger", "As the Whispers Demand", "Corrupted Lifeforce"],
    mechanics: ["Charms", "Bleeding", "Ring bonuses"],
    buildTypes: ["Bleed Build"],
  },
  "spirit-walker": {
    title: "Spirit Walker",
    baseClass: "huntress",
    introduced: "0.5.0",
    description:
      "A Huntress ascendancy added in Return of the Ancients (0.5.0) built on Owl Feathers, Vivid Stags and companions. Primal Bounty and Vivid Stampede grant skills, Dodging expends Owl Feathers, Tame Beast can capture Unique Beasts and Idolatry scales Companions from Idols in your equipment.",
    playstyle: "Companion and Spirit Beast Huntress",
    keyFeatures: ["Primal Bounty", "Vivid Stampede", "The Natural Order", "Idolatry"],
    mechanics: ["Owl Feathers", "Vivid Wisps", "Companions"],
    buildTypes: ["Companion Build"],
  },

  // ----- Druid -----
  shaman: {
    title: "Shaman",
    baseClass: "druid",
    introduced: "0.4.0",
    description:
      "A Druid ascendancy that runs on Rage. Notables regenerate Rage, turn it into spell damage, grant +40 Spirit per empty Charm slot, grant Apocalypse and adapt to the highest Elemental damage you take. Turning of the Seasons adds extra random-element damage and Exposure.",
    playstyle: "Rage and adaptation Druid",
    keyFeatures: ["Furious Wellspring", "Druidic Champion", "Bringer of the Apocalypse", "Reactive Growth"],
    mechanics: ["Rage", "Adaptation", "Exposure"],
    buildTypes: ["Rage Caster"],
  },
  oracle: {
    title: "Oracle",
    baseClass: "druid",
    introduced: "0.4.0",
    description:
      "A Druid ascendancy about fate and the Paths Not Taken. Converging Paths grants Moment of Vulnerability, Fateful Vision grants Align Fate, Forced Outcome makes Critical Hits inevitable and Entwined Realities lets passives near allocated Keystones be allocated unconnected. Harmony Within draws Hit damage from Mana before Life while your Mana is the higher of the two.",
    playstyle: "Fate-bending Druid",
    keyFeatures: ["The Unseen Path", "Align Fate", "Forced Outcome", "Entwined Realities"],
    mechanics: ["Paths Not Taken", "Inevitable Critical Hits", "Totems"],
    buildTypes: ["Critical Druid"],
  },

  // ----- Duelist (1.0.0) -----
  "master-at-arms": {
    title: "Master at Arms",
    baseClass: "duelist",
    introduced: "1.0.0",
    description:
      "A Duelist ascendancy from the 1.0.0 full release built on Weapon Masteries and Warbands. Manifold Master grants an additional Weapon Set, and Warband notables reveal new Passive Skills.",
    playstyle: "Weapon-set and Warband-driven Duelist",
    keyFeatures: ["Manifold Master", "Weapon Masteries", "Warband notables", "Lessons in War"],
    mechanics: ["Additional Weapon Set", "Selectable Warband passives"],
    buildTypes: ["Weapon Mastery"],
  },
  knight: {
    title: "Knight",
    baseClass: "duelist",
    introduced: "1.0.0",
    description:
      "A Duelist ascendancy from the 1.0.0 full release built on Glory and Valour. Honourbound grants the Honourbound Blade skill, Esteemed Mentor grants Summon Squire and Glorious Entrance grants Liberator's Chariot.",
    playstyle: "Glory- and Valour-driven Duelist",
    keyFeatures: ["Honourbound", "Esteemed Mentor", "Glorious Entrance", "Righteous Bastion"],
    mechanics: ["Glory generation", "Valour", "Guard from blocked damage"],
    buildTypes: ["Glory Skills"],
  },

  // ----- Shadow (1.0.0) -----
  assassin: {
    title: "Assassin",
    baseClass: "shadow",
    introduced: "1.0.0",
    description:
      "A Shadow ascendancy from the 1.0.0 full release. Marked for Death grants Assassin's Mark, First Blood grants Bloodstalker, Lethal Venom gives non-Necrotic Poison a chance to be re-inflicted as Necrotic Poison and Reaper's Touch adds more damage against Rare and Unique enemies.",
    playstyle: "Poison and single-target Shadow",
    keyFeatures: ["Marked for Death", "Lethal Venom", "Reaper's Touch", "Prospero's Blade"],
    mechanics: ["Necrotic Poison", "Darkness", "Killstreaks"],
    buildTypes: ["Poison"],
  },
  infiltrator: {
    title: "Infiltrator",
    baseClass: "shadow",
    introduced: "1.0.0",
    description:
      "A Shadow ascendancy from the 1.0.0 full release. The official reveal calls it a master thief and covert operative using Poison and Chaos damage or an army of Shades, with poisonous dart traps, mechanical Totems and Kalguuran armour magic.",
    playstyle: "Poison, Chaos and Shade Shadow",
    keyFeatures: ["Perfect Crime", "Target: The Lord's Labyrinth", "Target: Cadigan's Forge", "Expert Planning"],
    mechanics: ["Shades", "Dart Traps", "Runic Ward"],
    buildTypes: ["Poison", "Chaos", "Traps"],
  },
};

// Hero art under /public/ascendancies (source in its README). Files are named by the
// skill tree's image slug: the id without hyphens.
const ASCENDANCIES_WITH_ART = new Set<AscendancyClass>([
  "warbringer",
  "titan",
  "infernalist",
  "bloodmage",
  "deadeye",
  "pathfinder",
  "witchhunter",
  "gemling",
  "invoker",
  "acolyte",
  "stormweaver",
  "chronomancer",
  "lich",
  "master-at-arms",
  "knight",
  "assassin",
  "infiltrator",
  "smith-of-kitava",
  "disciple-of-varashta",
  "amazon",
  "spirit-walker",
  "ritualist",
  "tactician",
  "martial-artist",
  "oracle",
  "shaman",
]);

export const ascendanciesWithMeta: AscendancyWithMeta[] = (
  Object.entries(ascendancies) as [AscendancyClass, Ascendancy][]
).map(([id, data]) => ({
  ...data,
  id,
  image: ASCENDANCIES_WITH_ART.has(id) ? `/ascendancies/${id.replace(/-/g, "")}.webp` : undefined,
}));

export const ascendanciesByBaseClass: { base: BaseClass; ascendancies: AscendancyWithMeta[] }[] =
  (Object.keys(baseClasses) as BaseClassId[]).map((baseId) => ({
    base: baseClasses[baseId],
    ascendancies: ascendanciesWithMeta.filter((a) => a.baseClass === baseId),
  }));
