import {
  findMalformedNote,
  savePatchNotes,
  scrapePatchNotes,
} from "../../scripts/patch-notes-service";
import { runMain } from "./scrape-guard";

runMain(async () => {
  console.log("Source: https://www.pathofexile.com/forum/view-forum/2212");
  // scrapePatchNotes throws when the forum list parses 0 rows; an empty result here
  // means every listed note is already in the file.
  const posts = (await scrapePatchNotes()).filter((p) => p.type === "patch-note");
  if (posts.length === 0) {
    console.log("No new patch notes; patch-notes.json untouched");
    return;
  }
  const bad = findMalformedNote(posts);
  if (bad !== undefined) throw new Error(`Malformed note ${bad}; patch-notes.json untouched`);
  await savePatchNotes(posts);
  console.log(`Added ${posts.length}: ${posts.map((p) => p.title).join(", ")}`);
});
