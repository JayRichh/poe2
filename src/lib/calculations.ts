/**
 * POE2 DPS Calculator — engine
 * Core logic for calculating and comparing weapon DPS in Path of Exile 2.
 *
 * DAMAGE MODEL (standard PoE2 pipeline, per-hit then turned into DPS):
 *
 *   effectiveDamage =
 *       (base + flatAdded)
 *     × (1 + Σ increased%)          // "increased" = ADDITIVE bucket (one factor)
 *     × ∏ (1 + more%)               // "more"      = MULTIPLICATIVE (each its own factor)
 *     × attacksOrCastsPerSecond     // turns hit damage into DPS
 *     × critFactor                  // critFactor = 1 + critChance × (critMulti − 1)
 *
 * Notes:
 *   - `increased%` modifiers that apply to a damage type are summed into ONE
 *     additive bucket for that type, not multiplied against each other.
 *   - `more%` modifiers (per-type more and the generic more input) are applied
 *     as independent multiplicative factors.
 *   - Attack speed scales as base × (1 + attackSpeedIncrease%). The previous
 *     engine ignored the attack-speed-increase slider entirely.
 *   - Crit factor uses `1 + critChance × (critMulti − 1)`, so critMulti = 1.0
 *     (i.e. "100%") is a no-op regardless of crit chance.
 *   - All five damage types use the average of (min + max). The previous engine
 *     summed only the `*Min` rolls for elemental/chaos.
 *
 * Game version: rules checked against Path of Exile 2 1.0.1 (official 1.0.0 notes + 1.0.0b, 1.0.0c, 1.0.1 checked, no change to these rules; patch notes
 * https://pathofexile2.com/community/post/683 and in-game glossary text quoted by
 * https://poe2db.tw/us/Keywords). `DPSCalc` routes each damage type through its own
 * increased and more buckets, then applies enemy resistance (exposure, penetration),
 * shock as a damage-taken multiplier, and the projectile count.
 *
 * Not modelled: Spirit, "damage as extra <type>" / conversion, accuracy, armour on the
 * DPS path, and named support gems (their 1.0 values are entered as generic "more" %).
 */
export const FORMULA_GAME_VERSION = "1.0.1";

export interface DamagePipelineParams {
  /** Base damage (e.g. average of a weapon's min/max roll). */
  base: number;
  /** Flat added damage, additive to base before any scaling. */
  flatAdded?: number;
  /** "increased" modifiers in PERCENT (e.g. 50 for +50%); summed additively. */
  increasedPercents?: number[];
  /** "more" modifiers in PERCENT (e.g. 40 for +40% more); applied multiplicatively. */
  morePercents?: number[];
  /** Attacks (or casts) per second. */
  attacksPerSecond: number;
  /** Critical strike chance as a fraction in [0, 1]. */
  critChance?: number;
  /** Critical strike multiplier as a factor (e.g. 1.5 = "150%" = +50%). */
  critMulti?: number;
}

/**
 * Reference implementation of the PoE2 damage pipeline.
 * `computeDamageDps` is the single source of truth the engine and tests share.
 */
export function computeDamageDps(params: DamagePipelineParams): number {
  const {
    base,
    flatAdded = 0,
    increasedPercents = [],
    morePercents = [],
    attacksPerSecond,
    critChance = 0,
    critMulti = 1,
  } = params;

  const withFlat = base + flatAdded;
  const sumIncreased = increasedPercents.reduce((sum, p) => sum + p, 0);
  const afterIncreased = withFlat * (1 + sumIncreased / 100);
  const afterMore = morePercents.reduce((acc, p) => acc * (1 + p / 100), afterIncreased);
  const hitDps = afterMore * attacksPerSecond;
  const critFactor = 1 + critChance * (critMulti - 1);
  return hitDps * critFactor;
}

/* ───────────────────────────────────────────────────────────────────────────
 * Verified PoE2 1.0.x extensions (additive — do not touch the pipeline above).
 *
 * These are independent, pure functions encoding mechanics confirmed against
 * current (1.0.0 "Full Release" through 1.0.1) sources:
 *   - Damaging ailments are a SEPARATE damage-over-time channel: they do NOT
 *     crit and are NOT hits. Magnitude is a % of the inflicting hit's
 *     pre-mitigation typed damage, then scaled only by ailment-magnitude / more
 *     mods. Duration affects total damage, not DPS.
 *   - Resistance: damageTaken = dmg × (1 − effRes/100). Exposure/curses subtract
 *     first and MAY drive resistance below 0; penetration applies LAST, only
 *     while resistance is still positive, and is floored at 0 (it can never make
 *     resistance negative — exposure/curses are the only sub-0 path).
 *   - Armour: physical DR = Armour / (Armour + C × rawPhysHit), hard-capped at
 *     90%. C is a tunable constant (~10, medium confidence) exposed as a param.
 * ─────────────────────────────────────────────────────────────────────────── */

/** Damaging ailment kinds modelled as a parallel DoT channel. */
export type AilmentKind = "ignite" | "bleed" | "poison";

/**
 * Base ailment magnitude as a fraction of the relevant hit damage, per second.
 * Source: poe2db glossary "Ignite", "Bleeding", "Poison" (https://poe2db.tw/us/Keywords);
 * bleed 30% also in the 1.0.0 patch notes (https://pathofexile2.com/community/post/683).
 */
export const AILMENT_BASE_MAGNITUDE: Record<AilmentKind, number> = {
  ignite: 0.2, // 20% of the hit's FIRE damage / s
  bleed: 0.3, // 30% of the hit's pre-mitigation PHYSICAL damage / s (1.0.0, previously 15%)
  poison: 0.2, // 20% of the hit's pre-mitigation (PHYSICAL + CHAOS) damage / s as chaos
};

export interface AilmentParams {
  /** Pre-mitigation typed damage of the inflicting hit. */
  hit: { physical?: number; fire?: number; chaos?: number };
  /** "increased" ailment / DoT magnitude % (summed additively). */
  increasedMagnitudePercents?: number[];
  /** "more" ailment / DoT multipliers in % (applied multiplicatively). */
  morePercents?: number[];
  /** Bleed deals double while the target is moving or the bleed is aggravated. */
  moving?: boolean;
}

/**
 * Damage-per-second of a single damaging ailment, before enemy resistance.
 * Magnitude is locked from the inflicting hit; only ailment-magnitude / more
 * mods scale it afterward (never the hit's increased/more buckets).
 */
export function computeAilmentDps(kind: AilmentKind, params: AilmentParams): number {
  const { hit, increasedMagnitudePercents = [], morePercents = [], moving = false } = params;
  const phys = Math.max(0, hit.physical ?? 0);
  const fire = Math.max(0, hit.fire ?? 0);
  const chaos = Math.max(0, hit.chaos ?? 0);

  const source =
    kind === "ignite" ? fire : kind === "bleed" ? phys : /* poison */ phys + chaos;
  if (source <= 0) return 0;

  let dps = source * AILMENT_BASE_MAGNITUDE[kind];
  if (kind === "bleed" && moving) dps *= 2;

  const sumIncreased = increasedMagnitudePercents.reduce((s, p) => s + p, 0);
  dps *= 1 + sumIncreased / 100;
  dps = morePercents.reduce((acc, p) => acc * (1 + p / 100), dps);
  return Math.max(0, dps);
}

export interface ResistanceParams {
  /** Enemy base resistance to this damage type, in %. */
  baseResist: number;
  /** Resistance reduction from Exposure (%) — may push resistance below 0. */
  exposure?: number;
  /** Resistance reduction from curses (%) — may push resistance below 0. */
  curse?: number;
  /** Penetration (%) — applied LAST; only reduces still-positive resistance, floored at 0. */
  penetration?: number;
}

/**
 * Effective enemy resistance after exposure/curses (which can go negative) and
 * THEN penetration (floored at 0; cannot drive resistance negative).
 */
export function effectiveResistance(p: ResistanceParams): number {
  const { baseResist, exposure = 0, curse = 0, penetration = 0 } = p;
  let res = baseResist - exposure - curse;
  if (penetration > 0 && res > 0) {
    res = Math.max(0, res - penetration);
  }
  return res;
}

/** Elemental/chaos damage actually taken after resistance. */
export function applyResistance(damage: number, p: ResistanceParams): number {
  return Math.max(0, damage) * (1 - effectiveResistance(p) / 100);
}

/**
 * Physical damage reduction from enemy armour with PoE2's hit-size scaling:
 *   DR = Armour / (Armour + C × rawPhysHit), hard-capped at 90%.
 * Big hits are mitigated proportionally less than small hits.
 */
export function armourDamageReduction(armour: number, rawPhysHit: number, c = 10): number {
  const a = Math.max(0, armour);
  const hit = Math.max(0, rawPhysHit);
  if (a <= 0 || hit <= 0) return 0;
  return Math.min(a / (a + c * hit), 0.9);
}

/** Physical damage actually taken after enemy armour. */
export function applyArmour(rawPhysHit: number, armour: number, c = 10): number {
  return Math.max(0, rawPhysHit) * (1 - armourDamageReduction(armour, rawPhysHit, c));
}

type InputMap = { [key: string]: number | boolean | string | undefined };

const num = (v: number | boolean | string | undefined): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const avg = (min: number, max: number): number => (min + max) / 2;

const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);

export const DAMAGE_TYPES = ["physical", "fire", "cold", "lightning", "chaos"] as const;
export type DamageType = (typeof DAMAGE_TYPES)[number];

/**
 * "The three Elemental damage types are Fire, Cold, and Lightning."
 * Source: poe2db glossary "Elemental Damage Types", https://poe2db.tw/us/Keywords
 */
export const ELEMENTAL_TYPES: readonly DamageType[] = ["fire", "cold", "lightning"];

/**
 * Default Critical Damage Bonus: "Critical Hits deal +100% extra damage (i.e. twice as much
 * damage) by default." Source: poe2db glossary "Critical Hits", https://poe2db.tw/us/Keywords
 * The calculator's `critDamage` input is the total multiplier, so the default is 200%.
 */
export const DEFAULT_CRIT_MULTIPLIER_PERCENT = 200;

/**
 * Exposure: "Exposure now applies -30% to Elemental Resistances if not otherwise specified
 * (previously -20%)." Source: Content Update 1.0.0 patch notes,
 * https://pathofexile2.com/community/post/683 (Player Changes).
 */
export const DEFAULT_EXPOSURE_PERCENT = 30;

/**
 * Shock: "Shock is an Ailment that causes targets to take 20% increased damage".
 * Source: poe2db glossary "Shock", https://poe2db.tw/us/Keywords
 * No official cap on Shock magnitude was found, so the magnitude is a user input and no cap
 * is applied here.
 */
export const DEFAULT_SHOCK_PERCENT = 20;

type PerType = Record<DamageType, number>;

const zeroPerType = (): PerType => ({ physical: 0, fire: 0, cold: 0, lightning: 0, chaos: 0 });

/** Per-weapon inputs the engine consumes (one weapon at a time). */
interface WeaponDamage {
  base: PerType;
  isBow: boolean;
}

export class DPSCalc {
  private i: InputMap;

  constructor(inputs: InputMap) {
    this.i = inputs;
  }

  // ---------------------------------------------------------------------------
  // Shared (global) modifiers
  // ---------------------------------------------------------------------------

  /** Attacks per second after the attack-speed-increase input. */
  get attacksPerSecond(): number {
    const base = Math.max(0, num(this.i.attackSpeed));
    const inc = num(this.i.attackSpeedIncrease) / 100;
    return Math.max(0, base * (1 + inc));
  }

  /**
   * Crit chance as a fraction. Clamped to [0, 1] because it is a probability; no official
   * maximum below 100% was found (poe2db "Critical Hits" states none).
   */
  get critChance(): number {
    return clamp(num(this.i.critChance) / 100, 0, 1);
  }

  /** Crit multiplier as a factor (200% -> 2.0, the +100% default bonus), floored at 1.0. */
  get critMulti(): number {
    const raw = this.i.critDamage === undefined ? DEFAULT_CRIT_MULTIPLIER_PERCENT : num(this.i.critDamage);
    return Math.max(1, raw / 100);
  }

  /** Crit factor = 1 + critChance * (critMulti - 1). */
  get critFactor(): number {
    return 1 + this.critChance * (this.critMulti - 1);
  }

  /**
   * Projectiles that hit the target. This is an assumption the user sets: by default "only one"
   * projectile of a group fired at the same time can hit each target, "unless otherwise specified".
   * Source: poe2db glossary "Projectile", https://poe2db.tw/us/Keywords
   */
  get projectiles(): number {
    return Math.max(1, num(this.i.totalSkillProjectiles));
  }

  /** Shock is a separate "damage taken" multiplier, not part of the attacker's increased bucket. */
  get shockFactor(): number {
    if (this.i.shock !== true) return 1;
    const magnitude = this.i.shockMagnitude === undefined ? DEFAULT_SHOCK_PERCENT : num(this.i.shockMagnitude);
    return 1 + Math.max(0, magnitude) / 100;
  }

  /** Additive "increased %" entries that apply to damage type `t` of a weapon. */
  private increasedFor(t: DamageType, isBow: boolean): number[] {
    const out = [
      num(this.i[`${t}DamageIncrease`]),
      // Attack and projectile increases apply to every damage type of the hit.
      num(this.i.attackDamageIncrease),
      num(this.i.projectileDamageIncrease),
    ];
    if (ELEMENTAL_TYPES.includes(t)) out.push(num(this.i.elementalDamageIncrease));
    // "increased Damage with Bows" applies only while the weapon is a bow.
    if (isBow) out.push(num(this.i.bowDamage));
    return out;
  }

  /** Multiplicative "more %" factors that apply to damage type `t`. */
  private moreFor(t: DamageType): number[] {
    return [num(this.i[`${t}DamageMore`]), num(this.i.moreDamage)].filter((p) => p !== 0);
  }

  /**
   * Fraction of damage type `t` the enemy takes after resistance.
   * Exposure and penetration act on elemental resistance only; penetration is floored at 0%
   * ("Penetration can't reduce a target's Resistance below 0% by default", poe2db glossary
   * "Resistance Penetration", https://poe2db.tw/us/Keywords). Chaos uses its own resistance.
   * Physical mitigation (armour) is not modelled here.
   * Per-element inputs (`fireExposure`, `coldPenetration`, ...) default to 0, so older setups are
   * unchanged. Penetration adds to the all-elements value. Exposure takes the stronger of the
   * all-elements and the element's value: "Debuffs of the same type do not stack - only the copy
   * with the strongest effect applies" (poe2db glossary "Debuffs", https://poe2db.tw/us/Keywords).
   */
  resistanceFactor(t: DamageType): number {
    if (t === "physical") return 1;
    if (t === "chaos") return Math.max(0, 1 - num(this.i.enemyChaosResistance) / 100);
    const exposure =
      this.i.exposure === true
        ? this.i.exposureMagnitude === undefined
          ? DEFAULT_EXPOSURE_PERCENT
          : num(this.i.exposureMagnitude)
        : 0;
    return Math.max(
      0,
      applyResistance(1, {
        baseResist: num(this.i.enemyElementalResistance),
        exposure: Math.max(0, exposure, num(this.i[`${t}Exposure`])),
        penetration: Math.max(0, num(this.i.resPenetration)) + Math.max(0, num(this.i[`${t}Penetration`])),
      })
    );
  }

  // ---------------------------------------------------------------------------
  // Per-weapon damage
  // ---------------------------------------------------------------------------

  private weapon(n: 1 | 2): WeaponDamage {
    const base = zeroPerType();
    for (const t of DAMAGE_TYPES) {
      const cap = t.charAt(0).toUpperCase() + t.slice(1);
      base[t] = Math.max(0, avg(num(this.i[`weapon${n}${cap}Min`]), num(this.i[`weapon${n}${cap}Max`])));
    }
    return { base, isBow: this.i[`weapon${n}IsBow`] === true };
  }

  /**
   * DPS per damage type: each type runs the pipeline with its own increased and more buckets,
   * then enemy resistance, shock and the projectile count apply.
   */
  private typeDps(w: WeaponDamage): PerType {
    const out = zeroPerType();
    for (const t of DAMAGE_TYPES) {
      if (w.base[t] <= 0) continue;
      const dps = computeDamageDps({
        base: w.base[t],
        increasedPercents: this.increasedFor(t, w.isBow),
        morePercents: this.moreFor(t),
        attacksPerSecond: this.attacksPerSecond,
        critChance: this.critChance,
        critMulti: this.critMulti,
      });
      out[t] = Math.max(0, dps * this.resistanceFactor(t) * this.shockFactor * this.projectiles);
    }
    return out;
  }

  private static sum(p: PerType): number {
    return DAMAGE_TYPES.reduce((s, t) => s + p[t], 0);
  }

  get typeDpsWeapon1(): PerType {
    return this.typeDps(this.weapon(1));
  }

  get typeDpsWeapon2(): PerType {
    return this.typeDps(this.weapon(2));
  }

  get totalDpsWeapon1(): number {
    return DPSCalc.sum(this.typeDpsWeapon1);
  }

  get totalDpsWeapon2(): number {
    return DPSCalc.sum(this.typeDpsWeapon2);
  }

  /** Percentage DPS increase of weapon 2 over weapon 1. */
  get dpsIncrease(): number {
    const w1 = this.totalDpsWeapon1;
    if (w1 <= 0) return 0;
    return this.totalDpsWeapon2 / w1 - 1;
  }

  /** Structured results consumed by the UI. Per-type values are DPS and sum to the total. */
  getResults() {
    const w1 = this.typeDpsWeapon1;
    const w2 = this.typeDpsWeapon2;
    const total1 = DPSCalc.sum(w1);
    const total2 = DPSCalc.sum(w2);
    return {
      // Primary output
      dpsIncrease: total1 > 0 ? total2 / total1 - 1 : 0,

      // Total DPS
      totalDpsWeapon1: total1,
      totalDpsWeapon2: total2,

      // Shared modifier state (useful for debugging / display)
      attacksPerSecond: this.attacksPerSecond,
      critFactor: this.critFactor,
      projectiles: this.projectiles,

      // Per-type DPS — weapon 1
      finalPhysicalDamage: w1.physical,
      finalLightningDamage: w1.lightning,
      finalFireDamage: w1.fire,
      finalColdDamage: w1.cold,
      finalChaosDamage: w1.chaos,

      // Per-type DPS — weapon 2
      finalPhysicalDamage2: w2.physical,
      finalLightningDamage2: w2.lightning,
      finalFireDamage2: w2.fire,
      finalColdDamage2: w2.cold,
      finalChaosDamage2: w2.chaos,
    };
  }
}
