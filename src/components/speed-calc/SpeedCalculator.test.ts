// @vitest-environment jsdom
import { createElement } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SpeedCalculator } from "./SpeedCalculator";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

function copyButton(): HTMLButtonElement {
  const button = [...container.querySelectorAll("button")].find((b) =>
    /^Copy|^Copied/.test(b.textContent ?? "")
  );
  if (!button) throw new Error("Copy button not found");
  return button;
}

function setClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
}

beforeEach(() => {
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root.render(createElement(SpeedCalculator));
  });
  vi.useFakeTimers();
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

describe("SpeedCalculator copy results button", () => {
  it("copies the summary, shows Copied, and resets after two seconds", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    setClipboard(writeText);

    expect(copyButton().textContent).toContain("Copy results");

    await act(async () => {
      copyButton().click();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = writeText.mock.calls[0]?.[0] ?? "";
    expect(copied).toContain("Effective movement speed:");
    expect(copied).toContain("Effective attack speed:");
    expect(copyButton().textContent).toContain("Copied");

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(copyButton().textContent).toContain("Copy results");
  });

  it("shows Copy failed when the clipboard write is rejected, without an unhandled rejection", async () => {
    const writeText = vi.fn(() => Promise.reject(new Error("denied")));
    setClipboard(writeText);

    await act(async () => {
      copyButton().click();
    });

    expect(copyButton().textContent).toContain("Copy failed");

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(copyButton().textContent).toContain("Copy results");
  });
});
