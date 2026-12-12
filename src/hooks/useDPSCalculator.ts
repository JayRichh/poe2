import { track } from "@vercel/analytics";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DPSCalc } from "~/lib/calculations";
import {
  type CalculatorSetup,
  decodeSetup,
  defaultSettings,
  defaultWeapon,
  DPS_SHARE_PARAM,
  encodeSetup,
  type GlobalSettings,
  normalizeSettings,
  normalizeWeapon,
  type WeaponInputs,
} from "~/lib/calculations-state";

import { useLocalStorage } from "./useLocalStorage";

export type { GlobalSettings, WeaponInputs } from "~/lib/calculations-state";
export { defaultSettings, defaultWeapon } from "~/lib/calculations-state";

export interface DPSState {
  weapon1: WeaponInputs;
  weapon2: WeaponInputs;
  settings: GlobalSettings;
  results?: ReturnType<DPSCalc["getResults"]>;
}

const deepClone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

const hasDamage = (w: WeaponInputs) =>
  w.physicalMax + w.lightningMax + w.fireMax + w.coldMax + w.chaosMax > 0;

function compute(weapon1: WeaponInputs, weapon2: WeaponInputs, settings: GlobalSettings) {
  const inputs: Record<string, number | boolean> = { ...settings };
  for (const [n, w] of [
    [1, weapon1],
    [2, weapon2],
  ] as const) {
    for (const [key, value] of Object.entries(w)) {
      // physicalMin -> weapon1PhysicalMin, isBow -> weapon1IsBow
      inputs[`weapon${n}${key.charAt(0).toUpperCase()}${key.slice(1)}`] = value;
    }
  }
  return new DPSCalc(inputs).getResults();
}

/** Read a shared setup from the URL hash (`#s=<token>`). */
function readSetupFromUrl(): CalculatorSetup | null {
  const token = new URLSearchParams(window.location.hash.slice(1)).get(DPS_SHARE_PARAM);
  return token ? decodeSetup(token) : null;
}

export function useDPSCalculator() {
  const [history, setHistory] = useLocalStorage<DPSState[]>("dps-calculator-history", []);
  const [weapon1, setWeapon1] = useState<WeaponInputs>(defaultWeapon);
  const [weapon2, setWeapon2] = useState<WeaponInputs>(defaultWeapon);
  const [settings, setSettings] = useState<GlobalSettings>(defaultSettings);
  const urlLoaded = useRef(false);

  // Results are derived, so they exist from the first render (server and client).
  const results = useMemo(() => compute(weapon1, weapon2, settings), [weapon1, weapon2, settings]);
  const hasWeaponDamage = hasDamage(weapon1) || hasDamage(weapon2);

  // Load a shared setup once on mount.
  useEffect(() => {
    const shared = readSetupFromUrl();
    if (shared) {
      setWeapon1(shared.weapon1);
      setWeapon2(shared.weapon2);
      setSettings(shared.settings);
    }
    urlLoaded.current = true;
  }, []);

  // Keep the URL in step with the inputs so the address bar is always a share link.
  useEffect(() => {
    if (!urlLoaded.current) return;
    const timer = setTimeout(() => {
      const token = encodeSetup({ weapon1, weapon2, settings });
      const url = new URL(window.location.href);
      url.hash = token ? `${DPS_SHARE_PARAM}=${token}` : "";
      window.history.replaceState(window.history.state, "", url.toString());
    }, 300);
    return () => clearTimeout(timer);
  }, [weapon1, weapon2, settings]);

  // Record meaningful comparisons in history (debounced so slider drags make one entry).
  useEffect(() => {
    if (Number.isNaN(results.dpsIncrease) || Math.abs(results.dpsIncrease) <= 0.001) return;
    const timer = setTimeout(() => {
      // #58: compare outside the updater, so the event fires only when an entry is added.
      const lastEntry = history[history.length - 1];
      if (
        lastEntry?.results &&
        Math.abs(lastEntry.results.dpsIncrease - results.dpsIncrease) < 0.001
      ) {
        return;
      }
      const newState: DPSState = deepClone({ weapon1, weapon2, settings, results });
      setHistory([...history, newState].slice(-10));
      // One event per settled comparison, from a browser-only timer (issue #40).
      track("calculate", { tool: "dps" });
    }, 500);
    return () => clearTimeout(timer);
  }, [results, weapon1, weapon2, settings, history, setHistory]);

  const getDamageTypePercentages = useCallback(
    (weaponResults: {
      finalPhysicalDamage: number;
      finalLightningDamage: number;
      finalFireDamage: number;
      finalColdDamage: number;
      finalChaosDamage: number;
    }) => {
      const values = {
        physical: weaponResults.finalPhysicalDamage || 0,
        lightning: weaponResults.finalLightningDamage || 0,
        fire: weaponResults.finalFireDamage || 0,
        cold: weaponResults.finalColdDamage || 0,
        chaos: weaponResults.finalChaosDamage || 0,
      };
      const total = Object.values(values).reduce((s, v) => s + v, 0);
      if (total === 0) return { physical: 0, lightning: 0, fire: 0, cold: 0, chaos: 0 };
      return {
        physical: (values.physical / total) * 100,
        lightning: (values.lightning / total) * 100,
        fire: (values.fire / total) * 100,
        cold: (values.cold / total) * 100,
        chaos: (values.chaos / total) * 100,
      };
    },
    []
  );

  return {
    weapon1,
    weapon2,
    settings,
    results,
    hasWeaponDamage,
    history,
    // Inputs from panels, test cases and old saved state all pass through the normalisers.
    setWeapon1: (w: Partial<WeaponInputs>) => setWeapon1(normalizeWeapon(w)),
    setWeapon2: (w: Partial<WeaponInputs>) => setWeapon2(normalizeWeapon(w)),
    setSettings: (s: Partial<GlobalSettings> | Record<string, unknown>) =>
      setSettings(normalizeSettings(s)),
    getDamageTypePercentages,
  };
}
