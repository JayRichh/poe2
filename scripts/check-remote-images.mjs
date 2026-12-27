// Lists item, gem and currency icons on cdn.poe2db.tw that do not load. Usage: npm run check:images
import { readFile } from "node:fs/promises";

const FILES = ["public/data/items.json", "public/data/skills.json", "src/lib/currencies/currencies.json"];
const local = new Set(
  Object.keys(JSON.parse(await readFile("public/data/item-image-mapping.json", "utf8"))).map((u) => u.toLowerCase())
);
const urls = new Set();
for (const file of FILES) {
  for (const [url] of (await readFile(file, "utf8")).matchAll(/https:\/\/cdn\.poe2db\.tw\/[^"\\ ]+/g)) {
    if (!local.has(url.toLowerCase())) urls.add(url);
  }
}

const queue = [...urls];
const bad = [];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      const head = () =>
        fetch(url, { method: "HEAD", signal: AbortSignal.timeout(20_000) }).then(
          (r) => r.status,
          (e) => e.message
        );
      let status = await head();
      // A dropped connection is not a bad URL: try once more.
      if (typeof status === "string") status = await head();
      if (status !== 200) bad.push(`${status} ${url}`);
    }
  })
);
console.log([`${urls.size} remote images checked, ${bad.length} failed`, ...bad].join("\n"));
process.exitCode = bad.length ? 1 : 0;
