import { describe, expect, it } from "vitest";

import { DPSCalc } from "~/lib/calculations";

import {
  decodeSetup,
  defaultSettings,
  defaultWeapon,
  encodeSetup,
  normalizeSettings,
  normalizeWeapon,
} from "~/lib/calculations-state";

describe("normalizeSettings — saved history and old test cases still load", () => {
  it("fills new fields from defaults and keeps old shared fields", () => {
    // Shape saved to localStorage before this change.
    const legacy = {
      attackSpeed: 1.6,
      attackSpeedIncrease: 20,
      totalSkillProjectiles: 1,
      damageMultiplier: 1.5,
      critChance: 25,
      critDamage: 150,
      resPenetration: 10,
      bowDamage: 30,
      physicalDamageIncrease: 80,
      elementalDamageIncrease: 0,
      attackDamageIncrease: 10,
      projectileDamageIncrease: 0,
      supportGems: { martialTempo: true, primalArmament: false, lightningInfusion: false, iceBite: false },
      shock: true,
      shockMagnitude: 0,
      electrocution: true,
      electrocutionDuration: 20,
      exposure: false,
      exposureMagnitude: 0,
    };
    const s = normalizeSettings(legacy);
    expect(s.attackSpeed).toBe(1.6);
    expect(s.critDamage).toBe(150);
    expect(s.physicalDamageIncrease).toBe(80);
    expect(s.moreDamage).toBe(50); // 1.5x legacy factor
    expect(s.fireDamageIncrease).toBe(0);
    expect(s.enemyElementalResistance).toBe(0);
    expect(s.fireExposure + s.coldExposure + s.lightningExposure).toBe(0);
    expect(s.firePenetration + s.coldPenetration + s.lightningPenetration).toBe(0);
    expect("supportGems" in s).toBe(false);
    expect("electrocution" in s).toBe(false);
  });

  it("drops non-finite and wrongly typed values and clamps to bounds", () => {
    const s = normalizeSettings({ critChance: 500, attackSpeed: Number.NaN, shock: "yes", moreDamage: -500 });
    expect(s.critChance).toBe(100);
    expect(s.attackSpeed).toBe(defaultSettings.attackSpeed);
    expect(s.shock).toBe(false);
    expect(s.moreDamage).toBe(-99);
  });

  it("returns defaults for non-objects", () => {
    expect(normalizeSettings(null)).toEqual(defaultSettings);
    expect(normalizeSettings([1, 2])).toEqual(defaultSettings);
  });
});

describe("normalizeWeapon", () => {
  it("adds isBow=false to old weapons and keeps max >= min", () => {
    const w = normalizeWeapon({ physicalMin: 50, physicalMax: 10, fireMin: -5 });
    expect(w.isBow).toBe(false);
    expect(w.physicalMax).toBe(50);
    expect(w.fireMin).toBe(0);
  });
});

describe("encodeSetup / decodeSetup — shareable URL state", () => {
  it("round-trips a setup", () => {
    const setup = {
      weapon1: { ...defaultWeapon, physicalMin: 40, physicalMax: 90, isBow: true },
      weapon2: { ...defaultWeapon, coldMin: 20, coldMax: 60 },
      settings: { ...defaultSettings, critChance: 30, exposure: true, enemyElementalResistance: 40 },
    };
    expect(decodeSetup(encodeSetup(setup))).toEqual(setup);
  });

  it("a link shared before per-element exposure (#52) loads with those inputs at 0 and the same DPS", () => {
    // Token from the pre-#52 encoder: fire 100 + cold 50, enemy res 50, exposure on, 10% penetration.
    const token =
      "N4Ig7gjCBcoGYEsBOBTAsggdjCAGXANCIqmgIYAeO+RAxgPYA2AJhttAKyEgMvlWdcAXyJgATDGAiQAZ0kgUmFAFsAngFFGKxQBcyjAEooZCGXsy0UMLkRQUADvRkBXVDB1JnKIqhkAFRRQPMh0EenY8ISEgA";
    const setup = decodeSetup(token);
    expect(setup).not.toBeNull();
    const s = setup!.settings;
    expect([s.fireExposure, s.coldExposure, s.lightningExposure]).toEqual([0, 0, 0]);
    expect([s.firePenetration, s.coldPenetration, s.lightningPenetration]).toEqual([0, 0, 0]);
    const inputs: Record<string, number | boolean> = { ...s };
    for (const [k, v] of Object.entries(setup!.weapon1)) inputs[`weapon1${k[0].toUpperCase()}${k.slice(1)}`] = v;
    // 141.75 is what the engine on main before #52 returns for this token.
    expect(new DPSCalc(inputs).totalDpsWeapon1).toBeCloseTo(141.75, 9);
  });

  it("encodes an all-default setup as an empty token", () => {
    expect(encodeSetup({ weapon1: defaultWeapon, weapon2: defaultWeapon, settings: defaultSettings })).toBe("");
  });

  it("rejects garbage and oversized tokens", () => {
    expect(decodeSetup("not-a-token")).toBeNull();
    expect(decodeSetup("")).toBeNull();
    expect(decodeSetup("a".repeat(5000))).toBeNull();
  });
});
