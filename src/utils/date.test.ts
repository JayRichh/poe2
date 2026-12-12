import { afterEach, describe, expect, it, vi } from "vitest";

import { timeAgo } from "./date";

describe("timeAgo (#24)", () => {
  afterEach(() => vi.useRealTimers());

  it("uses the singular for one unit and the plural otherwise", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-13T12:00:00Z"));
    expect(timeAgo("2026-12-12T12:00:00Z")).toBe("1 day ago");
    expect(timeAgo("2026-12-11T12:00:00Z")).toBe("2 days ago");
    expect(timeAgo("2025-12-13T12:00:00Z")).toBe("1 year ago");
    expect(timeAgo("2026-12-13T11:59:59Z")).toBe("1 second ago");
  });
});
