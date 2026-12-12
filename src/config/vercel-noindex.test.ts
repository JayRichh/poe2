import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const nextConfig = require("../../next.config.js");

type HeaderRule = {
  source: string;
  has?: Array<{ type: string; value?: string }>;
  headers: Array<{ key: string; value: string }>;
};

describe("X-Robots-Tag on *.vercel.app (PA.9)", async () => {
  const rules: HeaderRule[] = await nextConfig.headers();
  const rule = rules.find((r) => r.headers.some((h) => h.key === "X-Robots-Tag"));
  const host = rule?.has?.find((h) => h.type === "host")?.value;
  // Same anchoring Next applies to `has` values (prepare-destination matchHas).
  const matches = (hostname: string) => new RegExp(`^${host}$`).test(hostname);

  it("is a host-scoped noindex rule on every path", () => {
    expect(rule?.source).toBe("/:path*");
    expect(rule?.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex" }]);
    expect(host).toBeTruthy();
  });

  it.each(["poe2.vercel.app", "poe2-git-main-jayrichh.vercel.app", "vercel.app"])(
    "matches %s",
    (hostname) => expect(matches(hostname)).toBe(true)
  );

  it.each(["www.poe2.dev", "poe2.dev", "vercel.app.poe2.dev", "notvercel.app.example.com"])(
    "never matches %s",
    (hostname) => expect(matches(hostname)).toBe(false)
  );
});
