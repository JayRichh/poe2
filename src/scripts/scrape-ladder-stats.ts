import { saveLadderStats, scrapeLadderStats } from "./ladder-service";
import { runMain } from "./scrape-guard";

runMain(async () => {
  const stats = await scrapeLadderStats();
  await saveLadderStats(stats);
  console.log(`ladder-stats.json: ${stats.overall.total} entries`);
});
