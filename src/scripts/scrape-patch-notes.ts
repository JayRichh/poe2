import fs from "fs";

import {
  attachPoe2dbNotes,
  findMalformedNote,
  savePatchNotes,
  scrapePatchNotes,
} from "../../scripts/patch-notes-service";
import type { NewsPost } from "../../scripts/patch-notes-service";
import { dataFile, runMain } from "./scrape-guard";

runMain(async () => {
  console.log("Source: https://www.pathofexile.com/forum/view-forum/2212");
  // scrapePatchNotes throws when the forum list parses 0 rows; an empty result here
  // means every listed note is already in the file.
  const posts = (await scrapePatchNotes()).filter((p) => p.type === "patch-note");
  const file = dataFile("patch-notes.json");
  const known: NewsPost[] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
  console.log("Source: https://poe2db.tw/us/ (Version_<x> pages)");
  const attached = await attachPoe2dbNotes([...posts, ...known]);
  const ids = new Set(attached.map((p) => p.id));
  const all = [...posts.filter((p) => !ids.has(p.id)), ...attached];
  if (all.length === 0) {
    console.log("No new patch notes; patch-notes.json untouched");
    return;
  }
  const bad = findMalformedNote(all);
  if (bad !== undefined) throw new Error(`Malformed note ${bad}; patch-notes.json untouched`);
  await savePatchNotes(all);
  console.log(`Added or updated ${all.length}: ${all.map((p) => p.title).join(", ")}`);
});
