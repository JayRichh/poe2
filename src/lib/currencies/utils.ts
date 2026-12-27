import currencies from "./currencies.json";
import prices from "./prices.json";

export type CurrencyGroup = "basic" | "catalysts" | "distilled" | "essences" | "omens";

export interface GroupedCurrency {
  name: string;
  image_url: string;
  value: number;
  group: CurrencyGroup;
  description?: string;
  uses?: string;
}

/** Dated snapshot from poe.ninja; refresh with `npm run scrape:currency`. */
export const PRICE_SNAPSHOT = { source: prices.source, league: prices.league, date: prices.date };

const CURRENCY_VALUES: Record<string, number> = prices.chaos;

/** Chaos amounts run from 0.02 to 50,000+, so small ones keep significant digits. */
export function formatAmount(value: number): string {
  return value.toLocaleString(
    "en-US",
    Math.abs(value) >= 100 ? { maximumFractionDigits: 0 } : { maximumSignificantDigits: 3 }
  );
}

export function groupCurrencies(): Record<CurrencyGroup, GroupedCurrency[]> {
  const grouped: Record<CurrencyGroup, GroupedCurrency[]> = {
    basic: [],
    catalysts: [],
    distilled: [],
    essences: [],
    omens: [],
  };

  currencies.forEach((currency) => {
    // Group comes from the poe2db source category in currencies.json.
    const group = currency.group as CurrencyGroup;
    grouped[group].push({
      name: currency.name,
      image_url: currency.image_url,
      value: CURRENCY_VALUES[currency.name] || 0,
      group,
      description: currency.description,
      uses: currency.uses,
    });
  });

  // Priced basic currencies first (value descending), then unpriced ones alphabetically
  grouped.basic.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));

  // Sort other groups alphabetically
  ["catalysts", "distilled", "essences", "omens"].forEach((group) => {
    grouped[group as CurrencyGroup].sort((a, b) => a.name.localeCompare(b.name));
  });

  return grouped;
}

export function getCurrencyByName(name: string): GroupedCurrency | undefined {
  const allGroups = groupCurrencies();
  for (const group of Object.values(allGroups)) {
    const found = group.find((c) => c.name === name);
    if (found) return found;
  }
  return undefined;
}
