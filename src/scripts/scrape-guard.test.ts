import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { writeIfSane } from "./scrape-guard";

const tmpFile = (content: string) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "guard-")), "data.json");
  fs.writeFileSync(file, content);
  return file;
};

describe("writeIfSane", () => {
  const opts = {
    count: (d: string[]) => d.length,
    validate: (d: string[]) => (d.some((x) => !x) ? "empty row" : undefined),
    compare: (next: string[], old: string[]) => (next.length < old.length ? "smaller" : undefined),
  };

  it("throws and leaves the file untouched on 0 rows", () => {
    const file = tmpFile('["a"]');
    expect(() => writeIfSane(file, [], opts)).toThrow(/0 rows/);
    expect(fs.readFileSync(file, "utf8")).toBe('["a"]');
  });

  it("keeps the old file when the new data is malformed or smaller", () => {
    const file = tmpFile('["a","b"]');
    expect(() => writeIfSane(file, ["x", ""], opts)).toThrow(/malformed/);
    expect(() => writeIfSane(file, ["x"], opts)).toThrow(/smaller/);
    expect(fs.readFileSync(file, "utf8")).toBe('["a","b"]');
  });

  it("writes sane data", () => {
    const file = tmpFile('["a"]');
    writeIfSane(file, ["a", "b"], opts);
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual(["a", "b"]);
  });
});
