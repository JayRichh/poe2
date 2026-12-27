import { CurrencyCalculator } from "~/components/currency-calc/CurrencyCalculator";
import { CurrencyGrid } from "~/components/currency-calc/CurrencyGrid";
import { Faq } from "~/components/seo/Faq";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";

import { DATA_VERSION } from "~/config/game-version";
import { PRICE_SNAPSHOT } from "~/lib/currencies/utils";

const faq = [
  {
    question: "Are these live market prices?",
    answer:
      `No. The rates are one snapshot of poe.ninja prices from the ${PRICE_SNAPSHOT.league} league, taken on ${PRICE_SNAPSHOT.date}. Prices move daily, so check a live market before a large trade. Items that few people trade have no rate.`,
  },
  {
    question: "Where is my conversion history kept?",
    answer: "In this browser only. The last 10 conversions are saved in local storage and never sent to a server.",
  },
];

export default function CurrencyCalcPage() {
  return (
    <Container className="py-6 md:py-8 w-full">
      <div className="mx-auto">
        {/* Header */}
        <div className="mx-auto mb-12 mt-12">
          <Text as="h1" className="text-4xl font-bold tracking-tight mb-6">PoE2 Currency Calculator</Text>
          <Text className="text-xl text-foreground-secondary leading-relaxed">
            Convert between Path of Exile 2 currencies using chaos-denominated reference ratios.
            Compare values, keep a conversion history, and browse the full currency reference below.
          </Text>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="px-3 py-1 text-sm font-medium bg-primary/10 text-primary rounded-full">
              Approximate ratios
            </span>
            <span className="px-3 py-1 text-sm font-medium bg-background-secondary text-foreground-secondary rounded-full">
              Items: {DATA_VERSION.currencyCalculator} · prices: {PRICE_SNAPSHOT.date}
            </span>
          </div>
          <p className="mt-3 text-sm text-foreground-secondary/80">
            Prices are a snapshot of the {PRICE_SNAPSHOT.league} league from{" "}
            <a href={PRICE_SNAPSHOT.source} className="underline" rel="noopener noreferrer" target="_blank">
              poe.ninja
            </a>
            , not live. They move daily, so check a live market before a large trade.
          </p>
        </div>

        {/* Calculator Section */}
        <div className="mx-auto mb-16">
          <CurrencyCalculator />
        </div>

        {/* Currency Reference Section */}
        <section className="mt-16 pt-16 border-t border-border/60">
          <div className="max-w-7xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Currency Reference</h2>
            <p className="text-lg text-muted-foreground">
              Path of Exile 2 currency items and what they do. A chaos value is shown where the
              snapshot has a reliable price.
            </p>
          </div>
          <CurrencyGrid />
        </section>

        <div className="mt-16">
          <Faq items={faq} />
        </div>
      </div>
    </Container>
  );
}
