"use client";

import { DPSCalculator } from "~/components/dps-calc/DPSCalculator";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";

import { FORMULA_GAME_VERSION } from "~/lib/calculations";

export default function DPSCalcPage() {
  return (
    <Container className="pt-6 md:pt-8 pb-32 sm:pb-32 lg:pb-32 min-w-[80vw]">
      {/* pb-32 keeps the last results clear of the AdSense anchor ad at the bottom of the screen. */}
      <div className="space-y-8">
        {/* Header */}
        <div>
          <Text as="h1" className="text-3xl font-bold tracking-tight mb-4 pt-4">
            POE2 DPS Calculator
          </Text>
          <div className="space-y-2">
            <Text className="text-foreground-secondary text-balance">
              Compare weapons and calculate DPS increases with detailed breakdowns of all damage
              types. Input weapon stats and modifiers to see the total DPS and percentage increase
              between weapons.
            </Text>
            <Text className="text-sm text-foreground-secondary">
              Formulas checked against Path of Exile 2 version {FORMULA_GAME_VERSION}.
            </Text>
          </div>
        </div>

        {/* Calculator */}
        <DPSCalculator />
      </div>
    </Container>
  );
}
