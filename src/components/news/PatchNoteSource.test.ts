// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { PatchNoteSource, parseSafeSourceUrl } from "./PatchNoteSource";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("parseSafeSourceUrl", () => {
  it("accepts http/https URLs and formats a concise label", () => {
    expect(parseSafeSourceUrl("https://poe2db.tw/us/Version_1.0.0")).toEqual({
      href: "https://poe2db.tw/us/Version_1.0.0",
      label: "poe2db.tw/us/Version_1.0.0",
    });
    expect(parseSafeSourceUrl("  https://www.poe2db.tw/  ")).toEqual({
      href: "https://www.poe2db.tw/",
      label: "poe2db.tw",
    });
    expect(parseSafeSourceUrl("http://example.com/notes/")).toEqual({
      href: "http://example.com/notes/",
      label: "example.com/notes",
    });
  });

  it("rejects absent, blank, malformed, and non-http(s) URLs", () => {
    expect(parseSafeSourceUrl(undefined)).toBeNull();
    expect(parseSafeSourceUrl("")).toBeNull();
    expect(parseSafeSourceUrl("   ")).toBeNull();
    expect(parseSafeSourceUrl("not-a-url")).toBeNull();
    expect(parseSafeSourceUrl("javascript:alert(1)")).toBeNull();
    expect(parseSafeSourceUrl("data:text/html,hi")).toBeNull();
    expect(parseSafeSourceUrl("ftp://poe2db.tw/file")).toBeNull();
  });
});

describe("PatchNoteSource (#85, #92)", () => {
  it("renders a Source attribution link with rel=noopener noreferrer for poe2db-sourced notes", () => {
    act(() => {
      root.render(
        createElement(PatchNoteSource, { source: "https://poe2db.tw/us/Version_1.0.0" })
      );
    });

    expect(container.textContent).toContain("Source:");
    const link = container.querySelector("a");
    expect(link).not.toBeNull();
    expect(link?.getAttribute("href")).toBe("https://poe2db.tw/us/Version_1.0.0");
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link?.textContent).toBe("poe2db.tw/us/Version_1.0.0");
  });

  it("renders nothing when source is absent or unsafe", () => {
    act(() => {
      root.render(createElement(PatchNoteSource, { source: undefined }));
    });
    expect(container.innerHTML).toBe("");

    act(() => {
      root.render(createElement(PatchNoteSource, { source: "javascript:alert(1)" }));
    });
    expect(container.innerHTML).toBe("");
  });
});
