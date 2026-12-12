// Test case configurations for the DPS Calculator
// Each case represents a different progression level or build type

export const TEST_CASES = {
  noob: {
    // Grove Bow - Basic early game bow
    weapon1: {
      physicalMin: 5,
      physicalMax: 15,
      lightningMin: 0,
      lightningMax: 0,
      fireMin: 0,
      fireMax: 0,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    weapon2: {
      physicalMin: 4,
      physicalMax: 12,
      lightningMin: 2,
      lightningMax: 6,
      fireMin: 0,
      fireMax: 0,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    settings: {
      // Basic settings for new player
      attackSpeed: 1.4,
      attackSpeedIncrease: 0,
      totalSkillProjectiles: 1,
      critChance: 5,
      critDamage: 200,
      resPenetration: 0,
      bowDamage: 0,

      // Minimal increases from early passives
      physicalDamageIncrease: 20,
      elementalDamageIncrease: 0,
      attackDamageIncrease: 10,
      projectileDamageIncrease: 0,
      // No sourced value for support-gem effects: left for the user to enter.
      moreDamage: 0,

      // No status effects
      shock: false,
      shockMagnitude: 0,
      exposure: false,
      exposureMagnitude: 0,
    },
  },

  mid: {
    // Storm Bow - Mid game rare bow
    weapon1: {
      physicalMin: 15,
      physicalMax: 45,
      lightningMin: 5,
      lightningMax: 15,
      fireMin: 0,
      fireMax: 0,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    weapon2: {
      physicalMin: 10,
      physicalMax: 30,
      lightningMin: 10,
      lightningMax: 30,
      fireMin: 5,
      fireMax: 15,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    settings: {
      // Mid-game settings
      attackSpeed: 1.5,
      attackSpeedIncrease: 15,
      totalSkillProjectiles: 1,
      critChance: 7,
      critDamage: 200,
      resPenetration: 10,
      bowDamage: 15,

      // Some passive tree progress
      physicalDamageIncrease: 80,
      elementalDamageIncrease: 40,
      attackDamageIncrease: 30,
      projectileDamageIncrease: 25,
      // No sourced value for support-gem effects: left for the user to enter.
      moreDamage: 0,

      // Basic status effects
      shock: true,
      shockMagnitude: 20,
      exposure: false,
      exposureMagnitude: 0,
    },
  },

  max: {
    // Tempest Bow - Endgame unique
    weapon1: {
      physicalMin: 25,
      physicalMax: 75,
      lightningMin: 15,
      lightningMax: 45,
      fireMin: 10,
      fireMax: 30,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    weapon2: {
      physicalMin: 20,
      physicalMax: 60,
      lightningMin: 20,
      lightningMax: 60,
      fireMin: 15,
      fireMax: 45,
      coldMin: 5,
      coldMax: 15,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    settings: {
      // Endgame settings
      attackSpeed: 1.7,
      attackSpeedIncrease: 45,
      totalSkillProjectiles: 2,
      critChance: 8,
      critDamage: 350,
      resPenetration: 30,
      bowDamage: 35,

      // Full passive tree
      physicalDamageIncrease: 150,
      elementalDamageIncrease: 120,
      attackDamageIncrease: 80,
      projectileDamageIncrease: 65,
      // No sourced value for support-gem effects: left for the user to enter.
      moreDamage: 0,

      // Full status effects
      shock: true,
      shockMagnitude: 50,
      exposure: true,
      exposureMagnitude: 30,
    },
  },

  physical: {
    // Physical bow
    weapon1: {
      physicalMin: 80,
      physicalMax: 120,
      lightningMin: 0,
      lightningMax: 0,
      fireMin: 0,
      fireMax: 0,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    weapon2: {
      physicalMin: 90,
      physicalMax: 135,
      lightningMin: 0,
      lightningMax: 0,
      fireMin: 0,
      fireMax: 0,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    settings: {
      attackSpeed: 1.2,
      attackSpeedIncrease: 20,
      totalSkillProjectiles: 1,
      critChance: 5,
      critDamage: 200,
      resPenetration: 0,
      bowDamage: 22,

      physicalDamageIncrease: 43,
      elementalDamageIncrease: 0,
      attackDamageIncrease: 43,
      projectileDamageIncrease: 0,
      // No sourced value for support-gem effects: left for the user to enter.
      moreDamage: 0,

      shock: false,
      shockMagnitude: 0,
      exposure: false,
      exposureMagnitude: 0,
    },
  },

  elemental: {
    // Elemental bow with status effects
    weapon1: {
      physicalMin: 30,
      physicalMax: 45,
      lightningMin: 50,
      lightningMax: 75,
      fireMin: 0,
      fireMax: 0,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    weapon2: {
      physicalMin: 25,
      physicalMax: 40,
      lightningMin: 45,
      lightningMax: 65,
      fireMin: 15,
      fireMax: 20,
      coldMin: 0,
      coldMax: 0,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    settings: {
      attackSpeed: 1.5,
      attackSpeedIncrease: 30,
      totalSkillProjectiles: 1,
      critChance: 15,
      critDamage: 200,
      resPenetration: 20,
      bowDamage: 22,

      physicalDamageIncrease: 43,
      elementalDamageIncrease: 150,
      attackDamageIncrease: 43,
      projectileDamageIncrease: 75,
      // No sourced value for support-gem effects: left for the user to enter.
      moreDamage: 0,

      shock: true,
      shockMagnitude: 40,
      exposure: false,
      exposureMagnitude: 0,
    },
  },

  hybrid: {
    // Hybrid bow: every damage type
    weapon1: {
      physicalMin: 60,
      physicalMax: 90,
      lightningMin: 30,
      lightningMax: 45,
      fireMin: 20,
      fireMax: 30,
      coldMin: 10,
      coldMax: 15,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    weapon2: {
      physicalMin: 50,
      physicalMax: 75,
      lightningMin: 40,
      lightningMax: 60,
      fireMin: 25,
      fireMax: 40,
      coldMin: 15,
      coldMax: 20,
      chaosMin: 0,
      chaosMax: 0,
      isBow: true,
    },
    settings: {
      attackSpeed: 1.8,
      attackSpeedIncrease: 50,
      totalSkillProjectiles: 2,
      critChance: 25,
      critDamage: 250,
      resPenetration: 35,
      bowDamage: 22,

      physicalDamageIncrease: 43,
      elementalDamageIncrease: 150,
      attackDamageIncrease: 43,
      projectileDamageIncrease: 75,
      // No sourced value for support-gem effects: left for the user to enter.
      moreDamage: 0,

      shock: true,
      shockMagnitude: 40,
      exposure: true,
      exposureMagnitude: 25,
    },
  },
} as const;
