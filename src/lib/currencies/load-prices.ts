import { NINJA_API, asArray, asObj, fetchLeague, getJson } from "../poe-ninja";
import currencies from "./currencies.json";
import stored from "./prices.json";

export interface PriceData {
  source: string;
  league: string;
  /** ISO date or date-time. */
  date: string;
  /** Chaos Orbs per item, by item name. */
  chaos: Record<string, number>;
}

/** Exchange types whose items match currencies.json. */
const TYPES = ["Currency", "Essences", "Ritual", "Breach", "Delirium"];
// Thin markets give nonsense (a Regal Shard above a Regal Orb), so skip under this volume in Divine Orbs.
const MIN_VOLUME = 25;
const KNOWN = new Set(currencies.map((c) => c.name));

/** One exchange overview to name -> chaos. Unknown names, thin markets and bad numbers are dropped. */
export function parseExchange(data: unknown): Record<string, number> {
  const d = asObj(data);
  const core = asObj(d.core);
  const rate = core.primary === "chaos" ? 1 : Number(asObj(core.rates).chaos);
  if (!(rate > 0)) throw new Error("No chaos rate");
  const names = new Map(
    asArray(d.items)
      .map(asObj)
      .map((i) => [i.id, i.name] as const)
  );
  const out: Record<string, number> = {};
  for (const l of asArray(d.lines).map(asObj)) {
    const name = names.get(l.id);
    const value = Number(l.primaryValue) * rate;
    if (typeof name !== "string" || !KNOWN.has(name)) continue;
    if (!(Number(l.volumePrimaryValue) >= MIN_VOLUME) || !(value > 0)) continue;
    out[name] = Number(value.toPrecision(3));
  }
  return out;
}

/** Throws if the league, the Currency type or the anchor prices are missing; other types may fail alone. */
export async function fetchLivePrices(): Promise<PriceData> {
  const league = await fetchLeague();
  const results = await Promise.allSettled(
    TYPES.map(async (type) => {
      const { data, date } = await getJson(
        `${NINJA_API}/economy/exchange/current/overview?league=${encodeURIComponent(league)}&type=${type}`
      );
      return { chaos: parseExchange(data), date };
    })
  );
  const [base, ...extras] = results;
  if (base.status === "rejected") throw base.reason;
  const merged: Record<string, number> = Object.assign(
    {},
    ...extras.map((r) => (r.status === "fulfilled" ? r.value.chaos : {})),
    base.value.chaos,
    {
      "Chaos Orb": 1,
    }
  );
  for (const name of ["Divine Orb", "Exalted Orb", "Mirror of Kalandra"]) {
    if (!(merged[name] > 0)) throw new Error(`No price for ${name}`);
  }
  const chaos = Object.fromEntries(Object.entries(merged).sort((a, b) => b[1] - a[1]));
  return { source: "https://poe.ninja/poe2/economy", league, date: base.value.date, chaos };
}

/** Live prices (cached six hours by Next), or the stored snapshot on any failure. */
export async function loadPrices(): Promise<PriceData> {
  try {
    return await fetchLivePrices();
  } catch {
    return stored;
  }
}

export function formatUpdated(date: string): string {
  return date.length > 10 ? `${date.slice(0, 10)} ${date.slice(11, 16)} UTC` : date;
}
