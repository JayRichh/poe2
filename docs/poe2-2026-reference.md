# PoE2 2026 reference

Facts cited by `src/components/home/poe2-timeline.ts`, `src/lib/mechanics/data.ts` and the news data. Every row names its official source (pathofexile.com forum threads, `/forum/view-thread/<id>`).

## 1. Version timeline (0.5.x)

| Version | Name / league | Date | Source |
|---|---|---|---|
| 0.5.0 | Return of the Ancients / The Runes of Aldur | May 2026 | 3932540 |
| 0.5.5 | Forbidden Rites (event league: Standard, Hardcore, Solo Self-Found) | patch notes Sep 3 2026, launch Sep 4 2026 1 PM PDT | 4000864, 4000871, 4001078 |
| 0.5.5b | Patch notes | Sep 11 2026 | 4004106 |
| 0.5.5c | Patch notes | Sep 18 2026 | 4006357 |
| 0.5.5d | Patch notes | Sep 28 2026 | 4008534 |
| 0.5.5e | Patch notes (current) | Oct 6 2026 | 4009785 |
| 0.5.5e Hotfix 1 | Latest hotfix | Oct 28 2026 | 4012026 |

Full release: Path of Exile 2 launches as a free-to-play action RPG on December 11 (PST), thread 3999366.

## 2. 0.5.5 facts used on the site (thread 4000864)

- Expeditions are a core Atlas mechanic, including in Standard; they can be found from Act 4 onwards. The Verisium Anvil unlocks via The Runeseeker quest in Act 4.
- Sacred Blooms are a Ritual reward that can add the Viridian Wildwood to a cluster of Atlas Maps. They can only be found in Forbidden Rites. The Viridian Wildwood Unique Map is disabled.
- Trial of Chaos: a reward chest ends each room; completing a run rewards only Currency and Soul Cores; corrupted items are no longer a reward.
- A Grand Mirror's Delirium Fog spreads to 10 Maps, down from 8-14 (lower-Tier Maps) and 10-16 (high-Tier Maps).
- Arbiter of Ash: Fire Resistance and Cold Vulnerability; Arbiter of Divinity: Lightning Resistance and Fire Vulnerability (both replace All Elemental Resistances).
- 17 new Soul Cores (13 Jiquani, 4 Atziri). Atmohua's, Cholotl's and Zantipi's Soul Cores convert 40% of requirements (was 20%).
- No skill or support gem balance changes are listed in 0.5.5 to 0.5.5e.

## 1.0.0 facts used on the site (added 2026-12-12)

| Fact | Source |
|---|---|
| Path of Exile 2 is free to play from December 11 (PST), with a six-act campaign | forum thread 4022317 |
| Passive tree data 1.0.0: 5,422 nodes, 6,436 connections | grindinggear/poe2-skilltree-export tag 1.0.0 (commit 73854d1, 2026-12-11) |
| 10 base classes have ascendancies; 26 ascendancies plus the Abyssal Lich variant | same export, `classes[].ascendancies` |
| Duelist (Str 11 / Dex 11 / Int 7): Master at Arms, Knight. Shadow (Str 7 / Dex 11 / Int 11): Assassin, Infiltrator | same export; absent from the 0.5.5h export (commit 3817b72) |
| Infiltrator: thief and covert operative; Poison, Chaos, Shades, dart traps, mechanical Totems, Kalguuran armour magic | forum thread 4022027 |
| Last Early Access patch: 0.5.5h | forum thread 4016665 (Nov 18 2026) |

Not confirmed from an official source here, so not written on the site: crit changes.

## 1.0.0 to 1.0.1 facts used on the site (added 2026-12-27)

| Fact | Source |
|---|---|
| Exposure applies -30% to Elemental Resistances unless otherwise specified (was -20%) | poe2db.tw/us/Version_1.0.0 |
| Base durations: Poison 4 s (was 2), Ignite 5 s (was 4), Bleeding 8 s on monsters (was 5) | poe2db.tw/us/Version_1.0.0 |
| Interludes removed; characters in them moved to Kingsmarch | poe2db.tw/us/Version_1.0.0 |
| The Hooded One reshapes skill and support gems into uncut gems for gold; its sockets go back to 2 | poe2db.tw/us/Version_1.0.0, Version_1.0.0C |
| League name: Conquerors of Wraeclast | poe2db.tw/us/Version_1.0.0 |
| Core Atlas tree rebuilt: 75 points, from fortress maps with icons and quest objectives; league pinnacle bosses give 3 points (was 6) | poe2db.tw/us/Version_1.0.0 |
| Dexterity grants +6 Accuracy Rating per point | poe2db.tw/us/Accuracy |
| Passive tree 1.0.1: 5,459 nodes, 6,462 connections | grindinggear/poe2-skilltree-export commit 1a72b08 (2026-12-23) |
| 1.0.0b, 1.0.0c and 1.0.1 dates: Dec 14, Dec 17 and Dec 23 2026 | poecaddy.com/patch-notes; 1.0.0c and 1.0.1 also match the tree export commits. GGG's own posts load from an API that its robots.txt disallows |
