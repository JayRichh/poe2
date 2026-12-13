import { DPSCalculator } from "~/components/dps-calc/DPSCalculator";
import { Faq } from "~/components/seo/Faq";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";

import { FORMULA_GAME_VERSION } from "~/lib/calculations";

const faq = [
  {
    question: "What does the POE2 DPS calculator do?",
    answer:
      "It compares weapons and calculates the DPS change between them, with a breakdown by damage type. Enter weapon stats and modifiers to see total DPS and the percentage increase between weapons.",
  },
  {
    question: "Does it import my character?",
    answer: "No. You type in weapon stats and modifiers yourself. The calculation runs in your browser and needs no account.",
  },
];

export default function DPSCalcPage() {
  return (
    <Container size="xl" className="pt-6 md:pt-8 pb-32 sm:pb-32 lg:pb-32 w-full">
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

        <Faq items={faq} />
      </div>
    </Container>
  );
}
