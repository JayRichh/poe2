import { parseKeywords } from "./parse-poe2db";
import { dataFile, politeFetch, runMain, toDocument, writeIfSane } from "./scrape-guard";

const SOURCE = "https://poe2db.tw/us/Keywords";
/** Player-facing speed keywords shown on /mechanics/character-stats (#43). */
const SPEED_KEYWORDS = ["Skill Speed", "Onslaught", "Tailwind", "Sprint", "Elusive", "Slow"];

runMain(async () => {
  const all = parseKeywords(toDocument(await politeFetch(SOURCE), SOURCE));
  const keywords = SPEED_KEYWORDS.map((name) => all.find((k) => k.name === name)).filter(
    (k): k is NonNullable<typeof k> => !!k
  );
  const data = { source: SOURCE, scrapedAt: new Date().toISOString(), keywords };
  writeIfSane(dataFile("speed-keywords.json"), data, {
    count: (d) => d.keywords.length,
    validate: (d) =>
      d.keywords.length < SPEED_KEYWORDS.length ? "a speed keyword is missing" : undefined,
  });
  console.log(`speed-keywords.json: ${keywords.map((k) => k.name).join(", ")}`);
});
