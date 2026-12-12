import { describe, expect, it } from "vitest";

import { normalizeSettings, normalizeWeapon } from "~/lib/calculations-state";
import { TEST_CASES } from "~/lib/test-cases";

describe("TEST_CASES — bow damage only on bows (PB.6)", () => {
  for (const [name, config] of Object.entries(TEST_CASES)) {
    it(`${name}: bowDamage > 0 implies both weapons load as bows`, () => {
      const settings = normalizeSettings(config.settings);
      const w1 = normalizeWeapon(config.weapon1);
      const w2 = normalizeWeapon(config.weapon2);
      if (settings.bowDamage > 0) {
        expect(w1.isBow).toBe(true);
        expect(w2.isBow).toBe(true);
      }
    });
  }
});

describe("TEST_CASES — 1.0 values (issue #51)", () => {
  for (const [name, config] of Object.entries(TEST_CASES)) {
    it(`${name}: crit multiplier starts at the 1.0 default of 200%`, () => {
      expect(config.settings.critDamage).toBeGreaterThanOrEqual(200);
    });
    it(`${name}: carries no keys the engine ignores and no invented support-gem effect`, () => {
      for (const dead of ["supportGems", "damageMultiplier", "electrocution", "electrocutionDuration"]) {
        expect(config.settings).not.toHaveProperty(dead);
      }
      expect(normalizeSettings(config.settings).moreDamage).toBe(0);
    });
  }
});
