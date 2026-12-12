"use client";

import { defaultSettings, defaultWeapon, useDPSCalculator } from "~/hooks/useDPSCalculator";
import { useHeaderScroll } from "~/hooks/useHeaderScroll";
import type { GlobalSettings, WeaponInputs } from "~/hooks/useDPSCalculator";

import { TEST_CASES } from "~/lib/test-cases";

// Plain imports: every panel renders on first paint, and next/dynamic's chunk preload links
// carry no CSP nonce, so they logged blocked-script errors (PD.40).
import { DPSCalculatorHeader } from "./DPSCalculatorHeader";
import { GlobalSettingsPanel } from "./GlobalSettingsPanel";
import { HistoryPanel } from "./HistoryPanel";
import { formatDiff, formatDps } from "./results";
import { ResultsPanel } from "./ResultsPanel";
import { WeaponPanel } from "./WeaponPanel";

// Keep only numbers and booleans from panel updates (isBow is a boolean).
const sanitizeWeaponUpdates = (updates: Partial<WeaponInputs>): Partial<WeaponInputs> => {
  const result: Record<string, number | boolean> = {};
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value === "boolean" || (typeof value === "number" && !isNaN(value))) {
      result[key] = value;
    }
  }
  return result as Partial<WeaponInputs>;
};

const sanitizeSettingsUpdates = (updates: Partial<GlobalSettings>): Partial<GlobalSettings> => {
  const result: Record<string, number | boolean> = {};
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value === "boolean" || (typeof value === "number" && !isNaN(value))) {
      result[key] = value;
    }
  }
  return result as Partial<GlobalSettings>;
};

export function DPSCalculator() {
  const {
    weapon1,
    weapon2,
    settings,
    results,
    hasWeaponDamage,
    history,
    setWeapon1,
    setWeapon2,
    setSettings,
    getDamageTypePercentages,
  } = useDPSCalculator();
  const headerVisible = useHeaderScroll();

  const handleLoadTestCase = (testCase: string) => {
    if (testCase in TEST_CASES) {
      const config = TEST_CASES[testCase as keyof typeof TEST_CASES];
      setWeapon1(config.weapon1);
      setWeapon2(config.weapon2);
      setSettings(config.settings);
    }
  };

  const handleReset = () => {
    setWeapon1(defaultWeapon);
    setWeapon2(defaultWeapon);
    setSettings(defaultSettings);
  };

  const handleWeapon1Change = (updates: Partial<WeaponInputs>) => {
    const sanitizedUpdates = sanitizeWeaponUpdates(updates);
    if (Object.keys(sanitizedUpdates).length > 0) {
      setWeapon1({ ...weapon1, ...sanitizedUpdates });
    }
  };

  const handleWeapon2Change = (updates: Partial<WeaponInputs>) => {
    const sanitizedUpdates = sanitizeWeaponUpdates(updates);
    if (Object.keys(sanitizedUpdates).length > 0) {
      setWeapon2({ ...weapon2, ...sanitizedUpdates });
    }
  };

  const handleSettingsChange = (updates: Partial<GlobalSettings>) => {
    const sanitizedUpdates = sanitizeSettingsUpdates(updates);
    if (Object.keys(sanitizedUpdates).length > 0) {
      setSettings({ ...settings, ...sanitizedUpdates });
    }
  };

  const percentagesFor = (weapon: 1 | 2) => {
    const s = weapon === 2 ? "2" : "";
    return getDamageTypePercentages({
      finalPhysicalDamage: results[`finalPhysicalDamage${s}`],
      finalLightningDamage: results[`finalLightningDamage${s}`],
      finalFireDamage: results[`finalFireDamage${s}`],
      finalColdDamage: results[`finalColdDamage${s}`],
      finalChaosDamage: results[`finalChaosDamage${s}`],
    });
  };

  return (
    <div className="space-y-6">
      <DPSCalculatorHeader onLoadTestCase={handleLoadTestCase} onReset={handleReset} />

      {/* Phone and tablet: a compact summary that stays in view under the site header. It sits
          at the top because the AdSense anchor ad takes the bottom of the screen. Offsets are the
          measured bottom of the fixed nav + search bar: 93px / 109px shown, 45px when the nav hides. */}
      <div
        className={`sticky ${headerVisible ? "top-[93px] sm:top-[109px]" : "top-[45px]"} transition-[top] duration-300 z-30 -mx-4 sm:-mx-6 lg:-mx-8 border-y border-border/60 bg-background/95 px-4 sm:px-6 lg:px-8 py-2 backdrop-blur-md xl:hidden`}
        aria-hidden="true"
      >
        <div className="flex items-baseline gap-3 text-sm tabular-nums">
          <span
            className={`shrink-0 text-base font-semibold ${
              !hasWeaponDamage ? "text-foreground-secondary" : results.dpsIncrease >= 0 ? "text-success" : "text-error"
            }`}
          >
            {hasWeaponDamage ? formatDiff(results.dpsIncrease) : "Add weapon damage"}
          </span>
          {hasWeaponDamage && (
            <span className="min-w-0 truncate">
              {formatDps(results.totalDpsWeapon1)}
              <span className="text-foreground-secondary"> vs </span>
              {formatDps(results.totalDpsWeapon2)}
              <span className="text-foreground-secondary"> DPS</span>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Inputs */}
        <div className="min-w-0 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <WeaponPanel
              weapon={weapon1}
              onChange={handleWeapon1Change}
              label="Weapon 1"
              percentages={percentagesFor(1)}
            />
            <WeaponPanel
              weapon={weapon2}
              onChange={handleWeapon2Change}
              label="Weapon 2"
              percentages={percentagesFor(2)}
            />
          </div>

          <GlobalSettingsPanel settings={settings} onChange={handleSettingsChange} />
        </div>

        {/* Results beside the inputs on wide screens; after them on narrow ones. */}
        <div className="min-w-0 space-y-6 xl:sticky xl:top-20 xl:self-start">
          <ResultsPanel results={results} hasWeaponDamage={hasWeaponDamage} />
          <HistoryPanel history={history} />
        </div>
      </div>
    </div>
  );
}
