// Snapshot of poe.ninja's PoE2 currency exchange, in Chaos Orbs, for the currency calculator.
// Usage: npm run scrape:currency
import { readFile, writeFile } from "node:fs/promises";

const BASE = "https://poe.ninja/poe2/api";
// Thin markets give nonsense (a Regal Shard above a Regal Orb), so skip under this volume in Divine Orbs.
const MIN_VOLUME = 25;

async function getJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

const { economyLeagues } = await getJson(`${BASE}/data/index-state`);
const league = economyLeagues.find((l) => l.indexed && !l.hardcore)?.name;
if (!league) throw new Error("No indexed softcore league");

const data = await getJson(
  `${BASE}/economy/exchange/current/overview?league=${encodeURIComponent(league)}&type=Currency`
);
const chaosPerPrimary = data.core.primary === "chaos" ? 1 : data.core.rates.chaos;
if (!(chaosPerPrimary > 0)) throw new Error("No chaos rate");

const known = new Set(
  JSON.parse(await readFile("src/lib/currencies/currencies.json", "utf8")).map((c) => c.name)
);
const names = new Map(data.items.map((i) => [i.id, i.name]));
const chaos = Object.fromEntries(
  data.lines
    .filter((l) => l.volumePrimaryValue >= MIN_VOLUME && known.has(names.get(l.id)))
    .map((l) => [names.get(l.id), Number((l.primaryValue * chaosPerPrimary).toPrecision(3))])
    .sort((a, b) => b[1] - a[1])
);
chaos["Chaos Orb"] = 1;
for (const name of ["Divine Orb", "Exalted Orb", "Mirror of Kalandra"]) {
  if (!(chaos[name] > 0)) throw new Error(`No price for ${name}; keeping the old file`);
}

const date = new Date().toISOString().slice(0, 10);
await writeFile(
  "src/lib/currencies/prices.json",
  JSON.stringify({ source: "https://poe.ninja/poe2/economy", league, date, chaos }, null, 2) + "\n"
);
console.log(`${Object.keys(chaos).length} prices, ${league}, ${date}`);
