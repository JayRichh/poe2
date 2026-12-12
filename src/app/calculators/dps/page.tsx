import { DPSCalculator } from "~/components/dps-calc/DPSCalculator";
import { Faq } from "~/components/seo/Faq";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";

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
    <Container className="py-6 md:py-8 min-w-[80vw]">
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">
                Manual Mode
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">
                <span>Live Data Import</span>
                <span className="px-1.5 py-0.5 text-[10px] font-medium bg-primary text-primary-foreground rounded-full">
                  Soon
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Calculator */}
        <DPSCalculator />

        <Faq items={faq} />
      </div>
    </Container>
  );
}
