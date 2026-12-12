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
