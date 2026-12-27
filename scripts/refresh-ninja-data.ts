// Refreshes the stored poe.ninja fallbacks: currency prices and /builds class shares.
// Usage: npm run scrape:ninja  (or: ts-node --project scripts/tsconfig.json scripts/refresh-ninja-data.ts)
import { writeFile } from "node:fs/promises";

import { fetchLiveBuilds } from "../src/lib/builds/load-builds";
import { fetchLivePrices } from "../src/lib/currencies/load-prices";

async function main() {
  const prices = await fetchLivePrices();
  await writeFile("src/lib/currencies/prices.json", JSON.stringify(prices, null, 2) + "\n");
  console.log(`${Object.keys(prices.chaos).length} prices, ${prices.league}`);

  const builds = await fetchLiveBuilds();
  await writeFile("src/lib/builds/build-stats.json", JSON.stringify(builds, null, 2) + "\n");
  console.log(`${builds.leagues.length} build leagues, ${builds.season}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
