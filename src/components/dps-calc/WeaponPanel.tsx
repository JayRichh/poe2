"use client";

import { useEffect, useState } from "react";

import { Card } from "~/components/ui/Card";
import { TabGroup } from "~/components/ui/TabGroup";
import { Text } from "~/components/ui/Text";

import type { WeaponInputs } from "~/hooks/useDPSCalculator";

import { WEAPON_DAMAGE_BOUNDS } from "~/lib/calculations-state";

import { SliderField } from "./SliderField";

interface WeaponPanelProps {
  weapon: WeaponInputs;
  onChange: (updates: Partial<WeaponInputs>) => void;
  label: string;
  percentages: {
    physical: number;
    lightning: number;
    fire: number;
    cold: number;
    chaos: number;
  } | null;
}

type DamageKey = Exclude<keyof WeaponInputs, "isBow">;

interface DamageInput {
  key: DamageKey;
  label: string;
  min: number;
  max: number;
  step?: number;
  tooltip?: string;
  relatedKey?: DamageKey; // For min/max pairs
}

// Ensure numeric values are valid and within the accepted weapon range
const sanitizeNumber = (value: number): number => {
  if (typeof value !== "number" || isNaN(value)) return WEAPON_DAMAGE_BOUNDS.min;
  return Math.min(Math.max(value, WEAPON_DAMAGE_BOUNDS.min), WEAPON_DAMAGE_BOUNDS.max);
};

export function WeaponPanel({ weapon, onChange, label, percentages }: WeaponPanelProps) {
  const [clientPercentages, setClientPercentages] = useState<typeof percentages>(null);

  useEffect(() => {
    setClientPercentages(percentages);
  }, [percentages]);

  const handleSliderChange = (key: DamageKey, value: number, input: DamageInput) => {
    const sanitizedValue = sanitizeNumber(value);

    // Handle min/max relationships
    if (input.relatedKey) {
      const isMin = key.toString().toLowerCase().includes("min");
      const currentRelatedValue = weapon[input.relatedKey];

      if (isMin) {
        // If this is a min value, ensure it doesn't exceed the max
        if (sanitizedValue > currentRelatedValue) {
          onChange({
            [key]: sanitizedValue,
            [input.relatedKey]: sanitizedValue,
          });
          return;
        }
      } else {
        // If this is a max value, ensure it doesn't go below the min
        if (sanitizedValue < currentRelatedValue) {
          onChange({
            [key]: sanitizedValue,
            [input.relatedKey]: sanitizedValue,
          });
          return;
        }
      }
    }

    // Only update if the value has actually changed
    if (sanitizedValue !== weapon[key]) {
      onChange({ [key]: sanitizedValue });
    }
  };

  const renderDamageInputs = (typeLabel: string, inputs: DamageInput[]) => (
    <div className="grid gap-4">
      {inputs.map((input) => (
        <SliderField
          key={input.key}
          label={`${typeLabel} ${input.label.toLowerCase()}`}
          value={weapon[input.key]}
          bounds={WEAPON_DAMAGE_BOUNDS}
          sliderMin={input.min}
          sliderMax={input.max}
          sliderStep={input.step}
          onChange={(value: number) => handleSliderChange(input.key, value, input)}
        />
      ))}
    </div>
  );

  const damageTypes = [
    {
      id: "physical",
      label: "Physical",
      color: "var(--damage-physical)",
      inputs: [
        {
          key: "physicalMin",
          label: "Minimum",
          min: 0,
          max: 500,
          step: 5,
          relatedKey: "physicalMax",
          tooltip: "Base physical damage minimum (0-500)",
        },
        {
          key: "physicalMax",
          label: "Maximum",
          min: 0,
          max: 800,
          step: 5,
          relatedKey: "physicalMin",
          tooltip: "Base physical damage maximum (0-800)",
        },
      ] as DamageInput[],
    },
    {
      id: "lightning",
      label: "Lightning",
      color: "var(--damage-lightning)",
      inputs: [
        {
          key: "lightningMin",
          label: "Minimum",
          min: 0,
          max: 300,
          step: 2,
          relatedKey: "lightningMax",
          tooltip: "Lightning damage minimum (0-300)",
        },
        {
          key: "lightningMax",
          label: "Maximum",
          min: 0,
          max: 600,
          step: 5,
          relatedKey: "lightningMin",
          tooltip: "Lightning damage maximum (0-600)",
        },
      ] as DamageInput[],
    },
    {
      id: "fire",
      label: "Fire",
      color: "var(--damage-fire)",
      inputs: [
        {
          key: "fireMin",
          label: "Minimum",
          min: 0,
          max: 300,
          step: 2,
          relatedKey: "fireMax",
          tooltip: "Fire damage minimum (0-300)",
        },
        {
          key: "fireMax",
          label: "Maximum",
          min: 0,
          max: 600,
          step: 5,
          relatedKey: "fireMin",
          tooltip: "Fire damage maximum (0-600)",
        },
      ] as DamageInput[],
    },
    {
      id: "cold",
      label: "Cold",
      color: "var(--damage-cold)",
      inputs: [
        {
          key: "coldMin",
          label: "Minimum",
          min: 0,
          max: 300,
          step: 2,
          relatedKey: "coldMax",
          tooltip: "Cold damage minimum (0-300)",
        },
        {
          key: "coldMax",
          label: "Maximum",
          min: 0,
          max: 600,
          step: 5,
          relatedKey: "coldMin",
          tooltip: "Cold damage maximum (0-600)",
        },
      ] as DamageInput[],
    },
    {
      id: "chaos",
      label: "Chaos",
      color: "var(--damage-chaos)",
      inputs: [
        {
          key: "chaosMin",
          label: "Minimum",
          min: 0,
          max: 200,
          step: 2,
          relatedKey: "chaosMax",
          tooltip: "Chaos damage minimum (0-200)",
        },
        {
          key: "chaosMax",
          label: "Maximum",
          min: 0,
          max: 400,
          step: 5,
          relatedKey: "chaosMin",
          tooltip: "Chaos damage maximum (0-400)",
        },
      ] as DamageInput[],
    },
  ];

  return (
    <Card>
      <div className="px-4 py-3 border-b border-border/60">
        <div className="flex items-center justify-between">
          <Text className="text-lg font-semibold tracking-tight">{label}</Text>
          {clientPercentages && (
            <div
              className="flex h-2 w-28 overflow-hidden rounded-full bg-background-secondary"
              aria-hidden="true"
            >
              {damageTypes.map(({ id, color }) => {
                const value = clientPercentages[id as keyof typeof clientPercentages];
                return value > 0 ? (
                  <div
                    key={id}
                    className="h-full transition-[width] duration-300 ease-out"
                    style={{ width: `${value}%`, backgroundColor: color }}
                    title={`${id.charAt(0).toUpperCase() + id.slice(1)}: ${value.toFixed(1)}%`}
                  />
                ) : null;
              })}
            </div>
          )}
        </div>
        {/* The bar's values as text, so colour is not the only carrier (issue #53). */}
        {clientPercentages && damageTypes.some(({ id }) => clientPercentages[id as keyof typeof clientPercentages] > 0) && (
          <Text className="mt-1 text-xs text-foreground-secondary tabular-nums">
            {damageTypes
              .filter(({ id }) => clientPercentages[id as keyof typeof clientPercentages] > 0)
              .map(({ id, label }) => `${label} ${clientPercentages[id as keyof typeof clientPercentages].toFixed(0)}%`)
              .join(" · ")}
          </Text>
        )}
      </div>

      <div className="divide-y divide-border/60">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
          <Text className="text-xs text-foreground-secondary">
            Enter the weapon&apos;s per-type damage rolls. Each type is scaled by its own modifiers.
          </Text>
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
            <input
              type="checkbox"
              checked={weapon.isBow}
              onChange={(e) => onChange({ isBow: e.target.checked })}
              className="h-4 w-4 rounded border-border bg-background checked:bg-primary checked:border-primary focus:ring-2 focus:ring-primary/25 transition-colors"
            />
            Bow
          </label>
        </div>

        <div className="pt-3">
          <TabGroup
            tabs={damageTypes.map(({ id, label, inputs }) => ({
              id,
              label,
              content: <div className="px-4 py-3">{renderDamageInputs(label, inputs)}</div>,
            }))}
          />
        </div>
      </div>
    </Card>
  );
}
