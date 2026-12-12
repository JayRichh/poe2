/**
 * DPS calculator state: types, defaults, input bounds, normalisation of untrusted input
 * (saved history, old test cases, shared URLs) and the URL share token.
 */
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";

import {
  DEFAULT_CRIT_MULTIPLIER_PERCENT,
  DEFAULT_EXPOSURE_PERCENT,
  DEFAULT_SHOCK_PERCENT,
} from "./calculations";

export interface WeaponInputs {
  physicalMin: number;
  physicalMax: number;
  lightningMin: number;
  lightningMax: number;
  fireMin: number;
  fireMax: number;
  coldMin: number;
  coldMax: number;
  chaosMin: number;
  chaosMax: number;
  /** "increased Damage with Bows" only applies when this is true. */
  isBow: boolean;
}

export interface GlobalSettings {
  // Attack
  attackSpeed: number;
  attackSpeedIncrease: number;
  totalSkillProjectiles: number;

  // Critical hits
  critChance: number;
  /** Total crit multiplier in % (200 = the default +100% Critical Damage Bonus). */
  critDamage: number;

  // Increased damage (additive per damage type)
  physicalDamageIncrease: number;
  fireDamageIncrease: number;
  coldDamageIncrease: number;
  lightningDamageIncrease: number;
  chaosDamageIncrease: number;
  elementalDamageIncrease: number;
  attackDamageIncrease: number;
  projectileDamageIncrease: number;
  bowDamage: number;

  // More damage (multiplicative)
  physicalDamageMore: number;
  fireDamageMore: number;
  coldDamageMore: number;
  lightningDamageMore: number;
  chaosDamageMore: number;
  /** Generic "more damage %" for all types (support gems, buffs). */
  moreDamage: number;

  // Enemy
  enemyElementalResistance: number;
  enemyChaosResistance: number;
  resPenetration: number;
  exposure: boolean;
  exposureMagnitude: number;
  /** Single-element exposure (stronger of it and `exposureMagnitude` applies) and penetration (adds to `resPenetration`) (#52). */
  fireExposure: number;
  coldExposure: number;
  lightningExposure: number;
  firePenetration: number;
  coldPenetration: number;
  lightningPenetration: number;
  shock: boolean;
  shockMagnitude: number;
}

export type NumericSettingKey = {
  [K in keyof GlobalSettings]: GlobalSettings[K] extends number ? K : never;
}[keyof GlobalSettings];

export const defaultWeapon: WeaponInputs = {
  physicalMin: 0,
  physicalMax: 0,
  lightningMin: 0,
  lightningMax: 0,
  fireMin: 0,
  fireMax: 0,
  coldMin: 0,
  coldMax: 0,
  chaosMin: 0,
  chaosMax: 0,
  isBow: false,
};

export const defaultSettings: GlobalSettings = {
  attackSpeed: 1.0,
  attackSpeedIncrease: 0,
  totalSkillProjectiles: 1,
  critChance: 5,
  critDamage: DEFAULT_CRIT_MULTIPLIER_PERCENT,
  physicalDamageIncrease: 0,
  fireDamageIncrease: 0,
  coldDamageIncrease: 0,
  lightningDamageIncrease: 0,
  chaosDamageIncrease: 0,
  elementalDamageIncrease: 0,
  attackDamageIncrease: 0,
  projectileDamageIncrease: 0,
  bowDamage: 0,
  physicalDamageMore: 0,
  fireDamageMore: 0,
  coldDamageMore: 0,
  lightningDamageMore: 0,
  chaosDamageMore: 0,
  moreDamage: 0,
  enemyElementalResistance: 0,
  enemyChaosResistance: 0,
  resPenetration: 0,
  exposure: false,
  exposureMagnitude: DEFAULT_EXPOSURE_PERCENT,
  fireExposure: 0,
  coldExposure: 0,
  lightningExposure: 0,
  firePenetration: 0,
  coldPenetration: 0,
  lightningPenetration: 0,
  shock: false,
  shockMagnitude: DEFAULT_SHOCK_PERCENT,
};

export interface Bounds {
  min: number;
  max: number;
  step: number;
}

const pct = (min: number, max: number, step = 1): Bounds => ({ min, max, step });

/** Input bounds, shared by the sanitiser and the UI so typed values never snap back. */
export const SETTING_BOUNDS: Record<NumericSettingKey, Bounds> = {
  attackSpeed: { min: 0.1, max: 10, step: 0.01 },
  attackSpeedIncrease: pct(-90, 500),
  totalSkillProjectiles: pct(1, 20),
  critChance: pct(0, 100, 0.1),
  critDamage: pct(100, 1000),
  physicalDamageIncrease: pct(-100, 2000),
  fireDamageIncrease: pct(-100, 2000),
  coldDamageIncrease: pct(-100, 2000),
  lightningDamageIncrease: pct(-100, 2000),
  chaosDamageIncrease: pct(-100, 2000),
  elementalDamageIncrease: pct(-100, 2000),
  attackDamageIncrease: pct(-100, 2000),
  projectileDamageIncrease: pct(-100, 2000),
  bowDamage: pct(-100, 2000),
  physicalDamageMore: pct(-99, 1000),
  fireDamageMore: pct(-99, 1000),
  coldDamageMore: pct(-99, 1000),
  lightningDamageMore: pct(-99, 1000),
  chaosDamageMore: pct(-99, 1000),
  moreDamage: pct(-99, 1000),
  enemyElementalResistance: pct(-200, 100),
  enemyChaosResistance: pct(-200, 100),
  resPenetration: pct(0, 200),
  exposureMagnitude: pct(0, 200),
  fireExposure: pct(0, 200),
  coldExposure: pct(0, 200),
  lightningExposure: pct(0, 200),
  firePenetration: pct(0, 200),
  coldPenetration: pct(0, 200),
  lightningPenetration: pct(0, 200),
  shockMagnitude: pct(0, 500),
};

export const WEAPON_DAMAGE_BOUNDS: Bounds = { min: 0, max: 5000, step: 1 };

const clampTo = (v: number, b: Bounds) => Math.min(Math.max(v, b.min), b.max);

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Merge untrusted settings onto the defaults: keep only known keys of the right type, clamp numbers. */
export function normalizeSettings(raw: unknown): GlobalSettings {
  const out: GlobalSettings = { ...defaultSettings };
  if (!isObject(raw)) return out;
  for (const key of Object.keys(defaultSettings) as (keyof GlobalSettings)[]) {
    const v = raw[key];
    if (typeof defaultSettings[key] === "boolean") {
      if (typeof v === "boolean") (out as unknown as Record<string, unknown>)[key] = v;
    } else if (typeof v === "number" && Number.isFinite(v)) {
      (out as unknown as Record<string, unknown>)[key] = clampTo(v, SETTING_BOUNDS[key as NumericSettingKey]);
    }
  }
  // Legacy state (saved before 1.0): the raw "damageMultiplier" factor becomes generic more %.
  if (raw.moreDamage === undefined && typeof raw.damageMultiplier === "number" && Number.isFinite(raw.damageMultiplier)) {
    out.moreDamage = clampTo(Math.round((raw.damageMultiplier - 1) * 10000) / 100, SETTING_BOUNDS.moreDamage);
  }
  return out;
}

/** Merge an untrusted weapon onto the empty weapon; clamp each roll and keep max >= min. */
export function normalizeWeapon(raw: unknown): WeaponInputs {
  const out: WeaponInputs = { ...defaultWeapon };
  if (!isObject(raw)) return out;
  for (const key of Object.keys(defaultWeapon) as (keyof WeaponInputs)[]) {
    const v = raw[key];
    if (key === "isBow") {
      if (typeof v === "boolean") out.isBow = v;
    } else if (typeof v === "number" && Number.isFinite(v)) {
      out[key] = clampTo(v, WEAPON_DAMAGE_BOUNDS);
    }
  }
  for (const t of ["physical", "lightning", "fire", "cold", "chaos"] as const) {
    if (out[`${t}Max`] < out[`${t}Min`]) out[`${t}Max`] = out[`${t}Min`];
  }
  return out;
}

export interface CalculatorSetup {
  weapon1: WeaponInputs;
  weapon2: WeaponInputs;
  settings: GlobalSettings;
}

/** Hash param that carries a shared calculator setup. */
export const DPS_SHARE_PARAM = "s";
const MAX_TOKEN_LENGTH = 4096;

/** Keep only the values that differ from the defaults, so links stay short. */
function diff<T extends object>(value: T, base: T): Partial<T> {
  const out: Partial<T> = {};
  for (const key of Object.keys(base) as (keyof T)[]) {
    if (value[key] !== base[key]) out[key] = value[key];
  }
  return out;
}

/** Encode a setup into a URL-safe token; empty string when everything is at its default. */
export function encodeSetup(setup: CalculatorSetup): string {
  const payload = {
    w1: diff(setup.weapon1, defaultWeapon),
    w2: diff(setup.weapon2, defaultWeapon),
    s: diff(setup.settings, defaultSettings),
  };
  if (!Object.keys(payload.w1).length && !Object.keys(payload.w2).length && !Object.keys(payload.s).length) {
    return "";
  }
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

/** Decode a token from the URL. Returns null for anything malformed or oversized. */
export function decodeSetup(token: string): CalculatorSetup | null {
  if (!token || token.length > MAX_TOKEN_LENGTH) return null;
  try {
    const json = decompressFromEncodedURIComponent(token);
    if (!json) return null;
    const parsed: unknown = JSON.parse(json);
    if (!isObject(parsed)) return null;
    return {
      weapon1: normalizeWeapon(parsed.w1),
      weapon2: normalizeWeapon(parsed.w2),
      settings: normalizeSettings(parsed.s),
    };
  } catch {
    return null;
  }
}
