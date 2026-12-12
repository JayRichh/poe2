"use client";

import { Card } from "~/components/ui/Card";
import { Text } from "~/components/ui/Text";

import type { GlobalSettings } from "~/hooks/useDPSCalculator";

import { type NumericSettingKey, SETTING_BOUNDS } from "~/lib/calculations-state";

import { NumberInput, SliderField } from "./SliderField";

interface GlobalSettingsPanelProps {
  settings: GlobalSettings;
  onChange: (updates: Partial<GlobalSettings>) => void;
}

interface FieldDef {
  key: NumericSettingKey;
  label: string;
  unit?: string;
  hint?: string;
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number;
}

const attackFields: FieldDef[] = [
  { key: "attackSpeed", label: "Attack speed", unit: "APS", sliderMin: 0.5, sliderMax: 4 },
  { key: "attackSpeedIncrease", label: "Increased attack speed", unit: "%", sliderMin: 0, sliderMax: 200 },
  {
    key: "totalSkillProjectiles",
    label: "Projectiles that hit",
    sliderMax: 10,
    hint: "Assumption: every projectile counted here hits the target. By default only one projectile of a volley can hit each target.",
  },
];

const critFields: FieldDef[] = [
  { key: "critChance", label: "Critical hit chance", unit: "%", sliderStep: 0.5 },
  {
    key: "critDamage",
    label: "Critical multiplier",
    unit: "%",
    sliderMax: 500,
    hint: "200% is the default +100% Critical Damage Bonus.",
  },
];

const sharedDamageFields: FieldDef[] = [
  { key: "elementalDamageIncrease", label: "Increased elemental damage", unit: "%", sliderMin: 0, sliderMax: 300, hint: "Fire, cold and lightning only." },
  { key: "attackDamageIncrease", label: "Increased attack damage", unit: "%", sliderMin: 0, sliderMax: 300 },
  { key: "projectileDamageIncrease", label: "Increased projectile damage", unit: "%", sliderMin: 0, sliderMax: 300 },
  { key: "bowDamage", label: "Increased damage with bows", unit: "%", sliderMin: 0, sliderMax: 300, hint: "Applies only to a weapon marked as a bow." },
  { key: "moreDamage", label: "More damage (all types)", unit: "%", sliderMin: 0, sliderMax: 200, hint: "Support gems and buffs that say \"more damage\". Combine several by multiplying: 30% and 20% more is 56%." },
];

const enemyFields: FieldDef[] = [
  { key: "enemyElementalResistance", label: "Enemy elemental resistance", unit: "%", sliderMin: -100, sliderMax: 100 },
  { key: "enemyChaosResistance", label: "Enemy chaos resistance", unit: "%", sliderMin: -100, sliderMax: 100 },
  {
    key: "resPenetration",
    label: "Elemental penetration",
    unit: "%",
    sliderMax: 100,
    hint: "Cannot lower resistance below 0%.",
  },
];

const damageTypes = [
  { id: "physical", label: "Physical", color: "var(--damage-physical)" },
  { id: "fire", label: "Fire", color: "var(--damage-fire)" },
  { id: "cold", label: "Cold", color: "var(--damage-cold)" },
  { id: "lightning", label: "Lightning", color: "var(--damage-lightning)" },
  { id: "chaos", label: "Chaos", color: "var(--damage-chaos)" },
] as const;

export function GlobalSettingsPanel({ settings, onChange }: GlobalSettingsPanelProps) {
  const set = (key: keyof GlobalSettings, value: number | boolean) => {
    if (settings[key] !== value) onChange({ [key]: value });
  };

  const renderField = (f: FieldDef) => (
    <SliderField
      key={f.key}
      label={f.label}
      unit={f.unit}
      hint={f.hint}
      value={settings[f.key]}
      bounds={SETTING_BOUNDS[f.key]}
      sliderMin={f.sliderMin}
      sliderMax={f.sliderMax}
      sliderStep={f.sliderStep}
      onChange={(v) => set(f.key, v)}
    />
  );

  const renderToggle = (key: "exposure" | "shock", label: string, magnitude: FieldDef) => (
    <div className="space-y-3">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={settings[key]}
          onChange={(e) => set(key, e.target.checked)}
          className="h-4 w-4 rounded border-border bg-background checked:bg-primary checked:border-primary focus:ring-2 focus:ring-primary/25 transition-colors"
        />
        <span className="text-sm font-medium">{label}</span>
      </label>
      {settings[key] && renderField(magnitude)}
    </div>
  );

  const section = (title: string, children: React.ReactNode) => (
    <fieldset className="min-w-0 space-y-5 p-4">
      <legend className="text-sm font-medium text-foreground-secondary">
        {title}
      </legend>
      {children}
    </fieldset>
  );

  return (
    <Card>
      <div className="px-4 py-3 border-b border-border/60">
        <Text as="h2" className="text-lg font-semibold tracking-tight">
          Modifiers
        </Text>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-border/60">
        <div className="divide-y divide-border/60">
          {section("Attack", attackFields.map(renderField))}
          {section("Critical hits", critFields.map(renderField))}
          {section(
            "Enemy",
            <>
              {enemyFields.map(renderField)}
              {renderToggle("exposure", "Exposure on enemy", {
                key: "exposureMagnitude",
                label: "Exposure",
                unit: "%",
                sliderMax: 60,
                hint: "Lowers elemental resistance. Default 30% (1.0.0). Magic, rare and unique monsters take 15%, 30% and 50% less exposure effect; enter the reduced value for them.",
              })}
              <table className="w-full text-sm">
                <caption className="pb-2 text-left text-xs text-foreground-secondary">
                  Single-element values. Penetration adds to the value above; exposure does not stack, so the stronger one applies.
                </caption>
                <thead>
                  <tr className="text-xs text-foreground-secondary">
                    <th scope="col" className="pb-2 text-left font-medium">
                      Element
                    </th>
                    <th scope="col" className="pb-2 text-right font-medium">
                      Exposure %
                    </th>
                    <th scope="col" className="pb-2 text-right font-medium">
                      Penetration %
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {damageTypes
                    .filter(({ id }) => id === "fire" || id === "cold" || id === "lightning")
                    .map(({ id, label, color }) => {
                      const exp = `${id}Exposure` as NumericSettingKey;
                      const pen = `${id}Penetration` as NumericSettingKey;
                      return (
                        <tr key={id}>
                          <th scope="row" className="py-1 text-left font-medium">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: color }}
                                aria-hidden="true"
                              />
                              {label}
                            </span>
                          </th>
                          <td className="py-1 text-right">
                            <NumberInput
                              value={settings[exp]}
                              bounds={SETTING_BOUNDS[exp]}
                              onChange={(v) => set(exp, v)}
                              ariaLabel={`${label} exposure %`}
                            />
                          </td>
                          <td className="py-1 text-right">
                            <NumberInput
                              value={settings[pen]}
                              bounds={SETTING_BOUNDS[pen]}
                              onChange={(v) => set(pen, v)}
                              ariaLabel={`${label} penetration %`}
                            />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              {renderToggle("shock", "Enemy is shocked", {
                key: "shockMagnitude",
                label: "Shock magnitude",
                unit: "%",
                sliderMax: 100,
                hint: "Increased damage taken. Default 20%.",
              })}
            </>
          )}
        </div>

        <div className="divide-y divide-border/60 border-t border-border/60 md:border-t-0">
          {section(
            "Damage by type",
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-foreground-secondary">
                  <th scope="col" className="pb-2 text-left font-medium">
                    Type
                  </th>
                  <th scope="col" className="pb-2 text-right font-medium">
                    Increased %
                  </th>
                  <th scope="col" className="pb-2 text-right font-medium">
                    More %
                  </th>
                </tr>
              </thead>
              <tbody>
                {damageTypes.map(({ id, label, color }) => {
                  const inc = `${id}DamageIncrease` as NumericSettingKey;
                  const more = `${id}DamageMore` as NumericSettingKey;
                  return (
                    <tr key={id}>
                      <th scope="row" className="py-1 text-left font-medium">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: color }}
                            aria-hidden="true"
                          />
                          {label}
                        </span>
                      </th>
                      <td className="py-1 text-right">
                        <NumberInput
                          value={settings[inc]}
                          bounds={SETTING_BOUNDS[inc]}
                          onChange={(v) => set(inc, v)}
                          ariaLabel={`Increased ${label.toLowerCase()} damage %`}
                        />
                      </td>
                      <td className="py-1 text-right">
                        <NumberInput
                          value={settings[more]}
                          bounds={SETTING_BOUNDS[more]}
                          onChange={(v) => set(more, v)}
                          ariaLabel={`More ${label.toLowerCase()} damage %`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {section("Applies to all types", sharedDamageFields.map(renderField))}
        </div>
      </div>
    </Card>
  );
}
