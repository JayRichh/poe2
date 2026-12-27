import currencies from "./currencies.json";

export type CurrencyGroup = "basic" | "catalysts" | "distilled" | "essences" | "omens";

export interface GroupedCurrency {
  name: string;
  image_url: string;
  value: number;
  group: CurrencyGroup;
  description?: string;
  uses?: string;
}

export const GROUP_ORDER: CurrencyGroup[] = ["basic", "essences", "omens", "catalysts", "distilled"];

export const GROUP_LABELS: Record<CurrencyGroup, { title: string; description: string }> = {
  basic: { title: "Basic Currency", description: "Essential crafting and trading currency items" },
  catalysts: { title: "Catalysts", description: "Enhance specific modifier types on rings and amulets" },
  distilled: { title: "Liquid Emotions", description: "Special currency for instilling amulets with unique properties" },
  essences: { title: "Essences", description: "Guaranteed modifiers when crafting items" },
  omens: { title: "Omens", description: "Powerful consumables with various effects" },
};

/** Chaos amounts run from 0.02 to 50,000+, so small ones keep significant digits. */
export function formatAmount(value: number): string {
  return value.toLocaleString(
    "en-US",
    Math.abs(value) >= 100 ? { maximumFractionDigits: 0 } : { maximumSignificantDigits: 3 }
  );
}

/** Chaos prices are passed in: the page loads them (live or stored) on the server. */
export function groupCurrencies(chaos: Record<string, number>): Record<CurrencyGroup, GroupedCurrency[]> {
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
      value: chaos[currency.name] || 0,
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

export function getCurrencyByName(name: string, chaos: Record<string, number>): GroupedCurrency | undefined {
  const allGroups = groupCurrencies(chaos);
  for (const group of Object.values(allGroups)) {
    const found = group.find((c) => c.name === name);
    if (found) return found;
  }
  return undefined;
}
