import { describe, expect, it } from "vitest";

import {
  applyArmour,
  applyResistance,
  armourDamageReduction,
  computeAilmentDps,
  computeDamageDps,
  DPSCalc,
  effectiveResistance,
} from "~/lib/calculations";

/**
 * DPS ENGINE SPEC — the PoE2 damage model the engine must satisfy.
 *
 * INTENDED MODEL (per-damage-type, then summed; standard PoE2 pipeline):
 *
 *   1. base damage                        (weapon roll, e.g. avg of min/max)
 *   2. + flat added damage                (additive to base)
 *   3. x (1 + sum(increased%))            ["increased" stacks ADDITIVELY]
 *   4. x product over (1 + more%)         ["more" stacks MULTIPLICATIVELY]
 *   5. x attacks (or casts) per second    (turns hit damage into DPS)
 *   6. x effective crit factor            where
 *        critFactor = 1 + critChance * (critMulti - 1)
 *        (critChance in [0,1]; critMulti as a factor, e.g. 1.5 = "150%")
 *
 * Worked reference example:
 *   base=100, flatAdded=20            -> 120
 *   increased = [50%, 30%] => +80%    -> 120 * 1.8          = 216
 *   more      = [40%, 10%]            -> 216 * 1.4 * 1.1    = 332.64
 *   attacksPerSecond = 2             -> 332.64 * 2          = 665.28  (hit DPS)
 *   crit: chance=0.25, multi=2.0      -> factor 1.25
 *                                      -> 665.28 * 1.25      = 831.6
 *
 * These exercise the REAL engine (`computeDamageDps` + `DPSCalc`), not a local
 * reference, so they lock the shipped arithmetic.
 */

describe("computeDamageDps — PoE2 damage pipeline", () => {
  it("applies flat added damage additively to base before scaling", () => {
    expect(computeDamageDps({ base: 100, flatAdded: 20, attacksPerSecond: 1 })).toBeCloseTo(120, 6);
  });

  it("stacks increased% additively (sum then x(1+sum))", () => {
    // +50% and +30% => x1.8, NOT x1.5*1.3
    expect(
      computeDamageDps({ base: 100, increasedPercents: [50, 30], attacksPerSecond: 1 })
    ).toBeCloseTo(180, 6);
  });

  it("stacks more% multiplicatively (product of (1+more))", () => {
    // +40% and +10% => x1.4*1.1 = x1.54
    expect(
      computeDamageDps({ base: 100, morePercents: [40, 10], attacksPerSecond: 1 })
    ).toBeCloseTo(154, 6);
  });

  it("keeps increased and more in separate buckets (additive vs multiplicative)", () => {
    // increased 50+30=+80% => x1.8 ; more 40,10 => x1.54 ; together x2.772
    expect(
      computeDamageDps({
        base: 100,
        increasedPercents: [50, 30],
        morePercents: [40, 10],
        attacksPerSecond: 1,
      })
    ).toBeCloseTo(277.2, 6);
  });

  it("multiplies by attacks/casts per second to produce DPS", () => {
    expect(computeDamageDps({ base: 100, attacksPerSecond: 2 })).toBeCloseTo(200, 6);
  });

  it("applies effective crit factor = 1 + critChance*(critMulti-1)", () => {
    // 25% crit at 2.0x => factor 1.25x
    expect(
      computeDamageDps({ base: 100, attacksPerSecond: 1, critChance: 0.25, critMulti: 2.0 })
    ).toBeCloseTo(125, 6);
  });

  it("is a no-op crit multiplier when critMulti is 1.0 (no double-counting at 1.0x)", () => {
    expect(
      computeDamageDps({ base: 100, attacksPerSecond: 1, critChance: 0.5, critMulti: 1.0 })
    ).toBeCloseTo(100, 6);
  });

  it("composes the full pipeline end-to-end (worked reference example)", () => {
    expect(
      computeDamageDps({
        base: 100,
        flatAdded: 20,
        increasedPercents: [50, 30],
        morePercents: [40, 10],
        attacksPerSecond: 2,
        critChance: 0.25,
        critMulti: 2.0,
      })
    ).toBeCloseTo(831.6, 4);
  });
});

/** Build a single-weapon DPSCalc input map (weapon 1 only) with sensible defaults. */
function makeInputs(overrides: Record<string, number | boolean | undefined> = {}) {
  return {
    // weapon 1: 100 avg physical (min=max=100), everything else 0
    weapon1PhysicalMin: 100,
    weapon1PhysicalMax: 100,
    weapon1LightningMin: 0,
    weapon1LightningMax: 0,
    weapon1FireMin: 0,
    weapon1FireMax: 0,
    weapon1ColdMin: 0,
    weapon1ColdMax: 0,
    weapon1ChaosMin: 0,
    weapon1ChaosMax: 0,
    // weapon 2 empty
    weapon2PhysicalMin: 0,
    weapon2PhysicalMax: 0,
    weapon2LightningMin: 0,
    weapon2LightningMax: 0,
    weapon2FireMin: 0,
    weapon2FireMax: 0,
    weapon2ColdMin: 0,
    weapon2ColdMax: 0,
    weapon2ChaosMin: 0,
    weapon2ChaosMax: 0,
    // global defaults (all no-ops)
    attackSpeed: 1,
    attackSpeedIncrease: 0,
    totalSkillProjectiles: 1,
    critChance: 0,
    critDamage: 100,
    resPenetration: 0,
    bowDamage: 0,
    physicalDamageIncrease: 0,
    elementalDamageIncrease: 0,
    attackDamageIncrease: 0,
    projectileDamageIncrease: 0,
    ...overrides,
  };
}

describe("DPSCalc — engine integration", () => {
  it("base case: 100 avg damage at 1 APS, no mods => 100 DPS", () => {
    const calc = new DPSCalc(makeInputs());
    expect(calc.totalDpsWeapon1).toBeCloseTo(100, 6);
  });

  it("uses average of min/max base damage (not min only)", () => {
    const calc = new DPSCalc(
      makeInputs({ weapon1PhysicalMin: 50, weapon1PhysicalMax: 150 })
    );
    // avg(50,150) = 100
    expect(calc.totalDpsWeapon1).toBeCloseTo(100, 6);
  });

  it("scales with attack-speed-increase slider (regression: was dead)", () => {
    const calc = new DPSCalc(makeInputs({ attackSpeed: 1, attackSpeedIncrease: 50 }));
    // 100 * 1 * (1 + 0.5) = 150
    expect(calc.totalDpsWeapon1).toBeCloseTo(150, 6);
  });

  it("generic more damage 0% is a no-op and 50% multiplies by 1.5", () => {
    expect(new DPSCalc(makeInputs({ moreDamage: 0 })).totalDpsWeapon1).toBeCloseTo(100, 6);
    expect(new DPSCalc(makeInputs({ moreDamage: 50 })).totalDpsWeapon1).toBeCloseTo(150, 6);
  });

  it("stacks increased-damage sliders additively", () => {
    // +50% physical and +30% attack => additive +80% => 180
    const calc = new DPSCalc(
      makeInputs({ physicalDamageIncrease: 50, attackDamageIncrease: 30 })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(180, 6);
  });

  it("stacks per-type more and generic more multiplicatively", () => {
    // physical more +20% and generic more +20% => x1.2*1.2 = 1.44
    const calc = new DPSCalc(makeInputs({ physicalDamageMore: 20, moreDamage: 20 }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(144, 6);
  });

  it("applies crit factor 1 + critChance*(critMulti-1)", () => {
    // 25% crit, 200% multi => factor 1.25 => 125
    const calc = new DPSCalc(makeInputs({ critChance: 25, critDamage: 200 }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(125, 6);
  });

  it("crit multiplier of 100% is a no-op regardless of crit chance", () => {
    const calc = new DPSCalc(makeInputs({ critChance: 75, critDamage: 100 }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(100, 6);
  });

  it("multiplies by projectile count", () => {
    const calc = new DPSCalc(makeInputs({ totalSkillProjectiles: 3 }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(300, 6);
  });

  it("composes increased + more + speed + crit end-to-end", () => {
    // base 100; increased phys 50 + attack 30 = +80% -> 180
    // more: generic +20% -> 216
    // attack speed 1 * (1+1.0) = 2 APS -> 432
    // crit 50% @ 200% -> factor 1.5 -> 648
    const calc = new DPSCalc(
      makeInputs({
        physicalDamageIncrease: 50,
        attackDamageIncrease: 30,
        moreDamage: 20,
        attackSpeedIncrease: 100,
        critChance: 50,
        critDamage: 200,
      })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(648, 6);
  });

  it("dpsIncrease compares weapon 2 vs weapon 1", () => {
    const calc = new DPSCalc(
      makeInputs({ weapon2PhysicalMin: 200, weapon2PhysicalMax: 200 })
    );
    // w1 = 100, w2 = 200 => +100%
    expect(calc.dpsIncrease).toBeCloseTo(1.0, 6);
  });
});

/**
 * VERIFIED PoE2 0.5.x EXTENSIONS — ailment DoT channel, resistance ordering,
 * and armour DR. Separate from the hit pipeline above (those 20 tests are the
 * frozen contract; these only exercise the new pure functions).
 */
describe("computeAilmentDps — damaging-ailment DoT channel", () => {
  it("ignite = 20% of the hit's fire damage per second", () => {
    expect(computeAilmentDps("ignite", { hit: { fire: 1000 } })).toBeCloseTo(200, 6);
  });

  it("ignite ignores non-fire hit damage", () => {
    expect(computeAilmentDps("ignite", { hit: { physical: 1000, chaos: 500 } })).toBe(0);
  });

  it("bleed = 30% of the hit's physical damage per second (1.0.0, previously 15%)", () => {
    expect(computeAilmentDps("bleed", { hit: { physical: 1000 } })).toBeCloseTo(300, 6);
  });

  it("bleed doubles while the target is moving / aggravated", () => {
    expect(computeAilmentDps("bleed", { hit: { physical: 1000 }, moving: true })).toBeCloseTo(
      600,
      6
    );
  });

  it("poison = 20% of the hit's combined physical + chaos damage per second", () => {
    expect(computeAilmentDps("poison", { hit: { physical: 600, chaos: 400 } })).toBeCloseTo(200, 6);
  });

  it("scales by increased magnitude additively, then more multiplicatively", () => {
    // base 200 × (1 + 0.50) × 1.2 = 360
    const dps = computeAilmentDps("ignite", {
      hit: { fire: 1000 },
      increasedMagnitudePercents: [30, 20],
      morePercents: [20],
    });
    expect(dps).toBeCloseTo(360, 6);
  });
});

describe("effectiveResistance / applyResistance — penetration ordering", () => {
  it("subtracts exposure and curses (which may drive resistance below 0)", () => {
    expect(effectiveResistance({ baseResist: 30, exposure: 25, curse: 10 })).toBe(-5);
  });

  it("penetration only reduces still-positive resistance and is floored at 0", () => {
    // 40 base, 50 pen -> 0 (never negative)
    expect(effectiveResistance({ baseResist: 40, penetration: 50 })).toBe(0);
  });

  it("penetration does NOT apply once resistance is already at/below 0", () => {
    // exposure takes 20 -> -10; penetration must not push it further negative
    expect(effectiveResistance({ baseResist: 10, exposure: 20, penetration: 75 })).toBe(-10);
  });

  it("applyResistance: 75% res halves... no, leaves 25% of the damage", () => {
    expect(applyResistance(1000, { baseResist: 75 })).toBeCloseTo(250, 6);
  });

  it("applyResistance: negative resistance amplifies damage above 100%", () => {
    // -20% res => ×1.2
    expect(applyResistance(1000, { baseResist: 0, exposure: 20 })).toBeCloseTo(1200, 6);
  });
});

describe("armourDamageReduction / applyArmour — hit-size scaling", () => {
  it("DR = Armour / (Armour + C × rawPhysHit)", () => {
    // 1000 armour, 100 hit, C=10 => 1000 / (1000 + 1000) = 0.5
    expect(armourDamageReduction(1000, 100)).toBeCloseTo(0.5, 6);
  });

  it("mitigates small hits far more than large hits", () => {
    const small = armourDamageReduction(5000, 50);
    const large = armourDamageReduction(5000, 5000);
    expect(small).toBeGreaterThan(large);
  });

  it("is hard-capped at 90% reduction", () => {
    expect(armourDamageReduction(1_000_000, 1)).toBe(0.9);
  });

  it("zero armour or zero hit yields no reduction", () => {
    expect(armourDamageReduction(0, 100)).toBe(0);
    expect(armourDamageReduction(1000, 0)).toBe(0);
  });

  it("applyArmour: 50% DR halves the physical hit", () => {
    expect(applyArmour(100, 1000)).toBeCloseTo(50, 6);
  });
});

/** Weapon 1 with only the given average damage per type (min = max). */
function weaponOnly(types: Partial<Record<"Physical" | "Fire" | "Cold" | "Lightning" | "Chaos", number>>) {
  const out: Record<string, number> = {};
  for (const t of ["Physical", "Fire", "Cold", "Lightning", "Chaos"] as const) {
    out[`weapon1${t}Min`] = types[t] ?? 0;
    out[`weapon1${t}Max`] = types[t] ?? 0;
  }
  return out;
}

describe("per-type increased and more buckets", () => {
  it("physical increase does not apply to fire, cold, lightning or chaos", () => {
    const calc = new DPSCalc(
      makeInputs({ ...weaponOnly({ Fire: 100, Cold: 100, Lightning: 100, Chaos: 100 }), physicalDamageIncrease: 50 })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(400, 6);
  });

  it("elemental increase adds to the fire bucket, not to physical or chaos", () => {
    // fire: 100 x (1 + 0.4 + 0.1) = 150 ; physical 100 ; chaos 100
    const calc = new DPSCalc(
      makeInputs({
        ...weaponOnly({ Physical: 100, Fire: 100, Chaos: 100 }),
        elementalDamageIncrease: 40,
        fireDamageIncrease: 10,
      })
    );
    expect(calc.getResults().finalFireDamage).toBeCloseTo(150, 6);
    expect(calc.getResults().finalPhysicalDamage).toBeCloseTo(100, 6);
    expect(calc.getResults().finalChaosDamage).toBeCloseTo(100, 6);
    expect(calc.totalDpsWeapon1).toBeCloseTo(350, 6);
  });

  it("per-type more applies only to its own type", () => {
    // physical 100 x 1.2 = 120 ; cold 100 x 1.5 (increased) = 150 => 270
    const calc = new DPSCalc(
      makeInputs({ ...weaponOnly({ Physical: 100, Cold: 100 }), physicalDamageMore: 20, coldDamageIncrease: 50 })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(270, 6);
  });

  it("attack increase applies to every type", () => {
    const calc = new DPSCalc(
      makeInputs({ ...weaponOnly({ Physical: 100, Lightning: 100 }), attackDamageIncrease: 50 })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(300, 6);
  });

  it("per-type results sum to the total DPS", () => {
    const r = new DPSCalc(
      makeInputs({ ...weaponOnly({ Physical: 80, Fire: 40, Chaos: 20 }), critChance: 30, critDamage: 250 })
    ).getResults();
    const sum =
      r.finalPhysicalDamage + r.finalFireDamage + r.finalColdDamage + r.finalLightningDamage + r.finalChaosDamage;
    expect(sum).toBeCloseTo(r.totalDpsWeapon1, 9);
  });
});

describe("enemy resistance, penetration and exposure", () => {
  it("enemy elemental resistance reduces fire damage", () => {
    const calc = new DPSCalc(makeInputs({ ...weaponOnly({ Fire: 100 }), enemyElementalResistance: 50 }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(50, 6);
  });

  it("penetration lowers positive resistance", () => {
    const calc = new DPSCalc(
      makeInputs({ ...weaponOnly({ Fire: 100 }), enemyElementalResistance: 50, resPenetration: 20 })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(70, 6);
  });

  it("regression: penetration against 0% resistance is a no-op (old engine gave x1.2)", () => {
    const calc = new DPSCalc(makeInputs({ ...weaponOnly({ Fire: 100 }), resPenetration: 20 }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(100, 6);
  });

  it("exposure defaults to -30% and can push resistance negative; penetration then stops", () => {
    // 10 - 30 = -20% => x1.2 ; penetration cannot go further below 0
    const calc = new DPSCalc(
      makeInputs({
        ...weaponOnly({ Cold: 100 }),
        enemyElementalResistance: 10,
        exposure: true,
        exposureMagnitude: undefined,
        resPenetration: 50,
      })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(120, 6);
  });

  it("exposure and penetration together: 50 - 30 = 20, then 20 pen => 0%", () => {
    const calc = new DPSCalc(
      makeInputs({
        ...weaponOnly({ Lightning: 100 }),
        enemyElementalResistance: 50,
        exposure: true,
        exposureMagnitude: 30,
        resPenetration: 20,
      })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(100, 6);
  });

  it("elemental resistance and penetration do not touch physical or chaos; chaos has its own resistance", () => {
    const calc = new DPSCalc(
      makeInputs({
        ...weaponOnly({ Physical: 100, Chaos: 100 }),
        enemyElementalResistance: 75,
        resPenetration: 50,
        enemyChaosResistance: 25,
      })
    );
    expect(calc.getResults().finalPhysicalDamage).toBeCloseTo(100, 6);
    expect(calc.getResults().finalChaosDamage).toBeCloseTo(75, 6);
  });
});

describe("per-element exposure and penetration (#52)", () => {
  it("fire exposure lowers fire resistance only: 50 - 30 = 20% fire, cold stays at 50%", () => {
    const r = new DPSCalc(
      makeInputs({ ...weaponOnly({ Fire: 100, Cold: 100 }), enemyElementalResistance: 50, fireExposure: 30 })
    ).getResults();
    expect(r.finalFireDamage).toBeCloseTo(80, 9);
    expect(r.finalColdDamage).toBeCloseTo(50, 9);
    expect(r.totalDpsWeapon1).toBeCloseTo(130, 9);
  });

  it("cold penetration adds to all-elements penetration for cold only", () => {
    // cold: 50 - (10 + 25) = 15% => 85 ; lightning: 50 - 10 = 40% => 60
    const r = new DPSCalc(
      makeInputs({
        ...weaponOnly({ Cold: 100, Lightning: 100 }),
        enemyElementalResistance: 50,
        resPenetration: 10,
        coldPenetration: 25,
      })
    ).getResults();
    expect(r.finalColdDamage).toBeCloseTo(85, 9);
    expect(r.finalLightningDamage).toBeCloseTo(60, 9);
  });

  it("exposure does not stack: the stronger of all-elements and lightning exposure applies; penetration then stops below 0", () => {
    // 20 - max(30, 15) = -10% => x1.1 ; 40 lightning penetration cannot lower it further
    const inputs = {
      ...weaponOnly({ Lightning: 100 }),
      enemyElementalResistance: 20,
      exposure: true,
      exposureMagnitude: 30,
      lightningExposure: 15,
      lightningPenetration: 40,
    };
    expect(new DPSCalc(makeInputs(inputs)).totalDpsWeapon1).toBeCloseTo(110, 9);
    // a stronger single-element exposure wins: 20 - 45 = -25% => x1.25
    expect(new DPSCalc(makeInputs({ ...inputs, lightningExposure: 45 })).totalDpsWeapon1).toBeCloseTo(125, 9);
  });
});

describe("shock is a separate damage-taken multiplier", () => {
  it("100 base, 50% increased physical, 20% shock => 180 (old additive model gave 170)", () => {
    const calc = new DPSCalc(makeInputs({ physicalDamageIncrease: 50, shock: true, shockMagnitude: 20 }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(180, 6);
  });

  it("defaults to 20% when no magnitude is given, and does nothing when off", () => {
    expect(new DPSCalc(makeInputs({ shock: true, shockMagnitude: undefined })).totalDpsWeapon1).toBeCloseTo(120, 6);
    expect(new DPSCalc(makeInputs({ shock: false, shockMagnitude: 50 })).totalDpsWeapon1).toBeCloseTo(100, 6);
  });
});

describe("removed multipliers", () => {
  it("electrocution and the old support toggles no longer change damage", () => {
    const calc = new DPSCalc(
      makeInputs({
        electrocution: true,
        electrocutionDuration: 50,
        martialTempo: true,
        primalArmament: true,
        lightningInfusion: true,
        iceBite: true,
      })
    );
    expect(calc.totalDpsWeapon1).toBeCloseTo(100, 6);
  });
});

describe("bow damage and projectiles", () => {
  it("bow damage applies only when the weapon is a bow", () => {
    expect(new DPSCalc(makeInputs({ bowDamage: 50 })).totalDpsWeapon1).toBeCloseTo(100, 6);
    expect(new DPSCalc(makeInputs({ bowDamage: 50, weapon1IsBow: true })).totalDpsWeapon1).toBeCloseTo(150, 6);
  });

  it("bow damage changes a bow vs non-bow comparison", () => {
    const calc = new DPSCalc(
      makeInputs({ weapon2PhysicalMin: 100, weapon2PhysicalMax: 100, weapon2IsBow: true, bowDamage: 50 })
    );
    expect(calc.dpsIncrease).toBeCloseTo(0.5, 6);
  });

  it("multiplies by the projectiles-that-hit input", () => {
    expect(new DPSCalc(makeInputs({ totalSkillProjectiles: 3 })).totalDpsWeapon1).toBeCloseTo(300, 6);
  });
});

describe("crit model", () => {
  it("defaults to a 200% multiplier (+100% Critical Damage Bonus)", () => {
    const calc = new DPSCalc(makeInputs({ critChance: 50, critDamage: undefined }));
    expect(calc.totalDpsWeapon1).toBeCloseTo(150, 6);
  });

  it("does not cap crit chance at 95%", () => {
    expect(new DPSCalc(makeInputs({ critChance: 97, critDamage: 200 })).totalDpsWeapon1).toBeCloseTo(197, 6);
  });

  it("clamps crit chance to 100%", () => {
    expect(new DPSCalc(makeInputs({ critChance: 120, critDamage: 200 })).totalDpsWeapon1).toBeCloseTo(200, 6);
  });
});
