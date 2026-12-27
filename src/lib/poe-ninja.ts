// Shared poe.ninja access for the currency calculator and /builds. Server-side only.
// Relative imports only: scripts/refresh-ninja-data.ts runs this under ts-node without the "~" alias.
export const NINJA_API = "https://poe.ninja/poe2/api";
// The page waits for this when the cache is cold, then falls back to the stored copy.
const TIMEOUT_MS = 4000;
/** Six hours, in seconds. */
export const REVALIDATE_SECONDS = 21600;

/** The body, and when poe.ninja sent it: a cached response keeps its own Date header. */
export async function getJson(url: string): Promise<{ data: unknown; date: string }> {
  // Next adds the `next` option to RequestInit; ts-node (scripts) does not know it.
  const init: RequestInit & { next?: { revalidate: number } } = {
    headers: { "User-Agent": "price-refresh/1.0" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  };
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`poe.ninja ${res.status}`);
  const sent = new Date(res.headers.get("date") ?? Date.now());
  return { data: await res.json(), date: sent.toISOString() };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
export const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const asObj = (v: unknown): Record<string, unknown> => (isObj(v) ? v : {});

/** The indexed softcore league name, e.g. "Conquerors of Wraeclast". */
export function parseLeague(state: unknown): string {
  const league = asArray(asObj(state).economyLeagues)
    .map(asObj)
    .find((l) => l.indexed === true && l.hardcore === false);
  if (typeof league?.name !== "string" || !league.name) throw new Error("No indexed softcore league");
  return league.name;
}

export const fetchLeague = async () => parseLeague((await getJson(`${NINJA_API}/data/index-state`)).data);
