import fs from "fs";
import path from "path";

import { JSDOM } from "jsdom";

/** Plain generic User-Agent. No spoofing, cookies, proxies or browser automation (P-E rule). */
export const USER_AGENT = "poe2-tools-data-scraper/1.0 (+https://www.poe2.dev)";
export const REQUEST_DELAY_MS = 2500;

/** A source refused a scripted request. Never retried or worked around: the row is skipped. */
export class SourceRefusedError extends Error {}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** One sequential GET with a polite delay before it. No retries. */
export async function politeFetch(url: string): Promise<string> {
  await sleep(REQUEST_DELAY_MS);
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  const body = await res.text();
  if (res.status === 401 || res.status === 403 || res.status === 429) {
    throw new SourceRefusedError(`${url} refused the request: HTTP ${res.status}`);
  }
  if (/captcha|cf-chl-|challenge-platform|Just a moment\.\.\./i.test(body.slice(0, 20000))) {
    throw new SourceRefusedError(`${url} answered with a bot check`);
  }
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return body;
}

export const toDocument = (html: string, url: string): Document =>
  new JSDOM(html, { url }).window.document;

export interface GuardOptions<T> {
  /** Rows in the new data (for patch notes: incoming rows, before merging). */
  count: (data: T) => number;
  /** Required-field check on the new data; return a reason when it is malformed. */
  validate?: (data: T) => string | undefined;
  /** Shrink check against the old file; return a reason to keep the old file. */
  compare?: (next: T, old: T) => string | undefined;
}

/**
 * Write `data` to `file` only when it is sane. Throws (so the script exits non-zero)
 * and leaves the file untouched when 0 rows parsed, the data is malformed, or it is
 * smaller than the old file.
 */
export function writeIfSane<T>(file: string, data: T, opts: GuardOptions<T>): void {
  const rows = opts.count(data);
  if (rows === 0) throw new Error(`${path.basename(file)}: parsed 0 rows, file left untouched`);
  const bad = opts.validate?.(data);
  if (bad) throw new Error(`${path.basename(file)}: malformed (${bad}), file left untouched`);
  if (opts.compare && fs.existsSync(file)) {
    const old = JSON.parse(fs.readFileSync(file, "utf8")) as T;
    const worse = opts.compare(data, old);
    if (worse) throw new Error(`${path.basename(file)}: ${worse}, old file kept`);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}

export const dataFile = (name: string) =>
  path.join(path.resolve(__dirname, "../.."), "public", "data", name);

/** Entry-point wrapper: any error exits non-zero. */
export function runMain(main: () => Promise<void>): void {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
