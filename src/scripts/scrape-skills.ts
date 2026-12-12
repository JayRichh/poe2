import fs from "fs";

import { mergeSkills, parseSkillGems } from "./parse-poe2db";
import type { SkillsFile } from "./parse-poe2db";
import { dataFile, politeFetch, runMain, toDocument, writeIfSane } from "./scrape-guard";

const SOURCE = "https://poe2db.tw/us/Skill_Gems";

runMain(async () => {
  console.log(`Source: ${SOURCE}`);
  const gems = parseSkillGems(toDocument(await politeFetch(SOURCE), SOURCE));
  console.log(`Parsed ${gems.length} skill gems`);
  const file = dataFile("skills.json");
  const old: SkillsFile = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const merged = mergeSkills(old, gems);
  writeIfSane(file, merged, {
    count: () => gems.length,
    // A few gems carry no description on poe2db; most missing means the markup moved.
    validate: () =>
      gems.filter((g) => !g.description).length > gems.length / 10
        ? "over 10% of gems have no description"
        : gems.some((g) => !g.name || !g.source)
          ? "a gem has no name or source"
          : undefined,
    compare: (next, prev) =>
      Object.keys(next).length < Object.keys(prev).length ? "fewer skills than before" : undefined,
  });
  console.log(`skills.json: ${Object.keys(old).length} -> ${Object.keys(merged).length}`);
});
