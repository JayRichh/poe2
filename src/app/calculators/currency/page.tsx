import { CurrencyCalculator } from "~/components/currency-calc/CurrencyCalculator";
import { CurrencyGrid } from "~/components/currency-calc/CurrencyGrid";
import { Faq } from "~/components/seo/Faq";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";

import { DATA_VERSION } from "~/config/game-version";
import { formatUpdated, loadPrices } from "~/lib/currencies/load-prices";

// Matches the six-hour fetch cache in src/lib/poe-ninja.ts.
export const revalidate = 21600;

const faq = (league: string, updated: string) => [
  {
    question: "Are these live market prices?",
    answer: `Close to it. The rates come from poe.ninja's ${league} league exchange and are refreshed about every six hours (last update ${updated}). Prices move constantly, so check a live market before a large trade. Items that few people trade have no rate.`,
  },
  {
    question: "Where is my conversion history kept?",
    answer: "In this browser only. The last 10 conversions are saved in local storage and never sent to a server.",
  },
];

export default async function CurrencyCalcPage() {
  const prices = await loadPrices();
  const updated = formatUpdated(prices.date);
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
              Updated every ~6 hours
            </span>
            <span className="px-3 py-1 text-sm font-medium bg-background-secondary text-foreground-secondary rounded-full">
              Items: {DATA_VERSION.currencyCalculator} · prices: {updated}
            </span>
          </div>
          <p className="mt-3 text-sm text-foreground-secondary/80">
            Prices are from the {prices.league} league on{" "}
            <a href={prices.source} className="underline" rel="noopener noreferrer" target="_blank">
              poe.ninja
            </a>
            , updated {updated}. They move constantly, so check a live market before a large trade.
          </p>
        </div>

        {/* Calculator Section */}
        <div className="mx-auto mb-16">
          <CurrencyCalculator chaos={prices.chaos} />
        </div>

        {/* Currency Reference Section */}
        <section className="mt-16 pt-16 border-t border-border/60">
          <div className="max-w-7xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Currency Reference</h2>
            <p className="text-lg text-muted-foreground">
              Path of Exile 2 currency items and what they do. A chaos value is shown where the
              price data has a reliable value.
            </p>
          </div>
          <CurrencyGrid chaos={prices.chaos} />
        </section>

        <div className="mt-16">
          <Faq items={faq(prices.league, updated)} />
        </div>
      </div>
    </Container>
  );
}
