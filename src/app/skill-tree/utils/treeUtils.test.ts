import { describe, expect, it } from "vitest";

import { clampPanOffsets, pinchTransform, placeTooltip, restoreView } from "./treeUtils";

describe("clampPanOffsets", () => {
  const container = { width: 400, height: 800 };
  const image = { width: 1000, height: 1000 };

  it("pans both axes of a diagonal drag when the tree fits one axis (#78)", () => {
    // Scale 0.6: 600 wide overflows the 400 container, 600 tall fits the 800 container.
    // Padding is 80 (10% of the larger side); y may range from -80 to 800 - 600 + 80 = 280.
    expect(clampPanOffsets({ x: -50, y: 140 }, container, image, 0.6)).toEqual({ x: -50, y: 140 });
    expect(clampPanOffsets({ x: -50, y: 900 }, container, image, 0.6).y).toBe(280);
    expect(clampPanOffsets({ x: -50, y: -900 }, container, image, 0.6).y).toBe(-80);
  });

  it("keeps an overflowing axis within the padding", () => {
    expect(clampPanOffsets({ x: 500, y: 0 }, container, image, 0.6).x).toBe(80);
    expect(clampPanOffsets({ x: -900, y: 0 }, container, image, 0.6).x).toBe(400 - 600 - 80);
  });
});

describe("pinchTransform", () => {
  const start = { scale: 1, pan: { x: 0, y: 0 }, a: { x: 100, y: 100 }, b: { x: 200, y: 100 } };

  it("doubles the scale when the fingers spread to twice the distance, around the midpoint", () => {
    // Midpoint (150,100) is tree point (150,100); at scale 2 it must stay at (150,100).
    expect(pinchTransform(start, { x: 50, y: 100 }, { x: 250, y: 100 }, 0.15, 3)).toEqual({
      scale: 2,
      pan: { x: -150, y: -100 },
    });
  });

  it("pans with the midpoint when the distance is unchanged", () => {
    expect(pinchTransform(start, { x: 130, y: 140 }, { x: 230, y: 140 }, 0.15, 3)).toEqual({
      scale: 1,
      pan: { x: 30, y: 40 },
    });
  });

  it("clamps the scale and ignores a zero starting distance", () => {
    expect(pinchTransform(start, { x: 0, y: 100 }, { x: 1000, y: 100 }, 0.15, 3).scale).toBe(3);
    const same = { ...start, b: start.a };
    expect(pinchTransform(same, { x: 0, y: 0 }, { x: 9, y: 9 }, 0.15, 3)).toEqual({
      scale: 1,
      pan: { x: 0, y: 0 },
    });
  });
});

describe("placeTooltip", () => {
  const bounds = { width: 1000, height: 600 };
  const size = { width: 400, height: 200 };

  it("sits right of and above the anchor when it fits", () => {
    expect(placeTooltip({ x: 100, y: 100 }, size, bounds)).toEqual({ x: 120, y: 80 });
  });

  it("flips left at the right edge and up at the bottom edge", () => {
    expect(placeTooltip({ x: 800, y: 550 }, size, bounds)).toEqual({ x: 380, y: 370 });
  });

  it("clamps inside the bounds when neither side fits", () => {
    expect(placeTooltip({ x: 300, y: 5 }, size, { width: 420, height: 600 })).toEqual({
      x: 8,
      y: 8,
    });
  });
});

describe("restoreView (#82)", () => {
  const box = { width: 1000, height: 800 };
  const img = { width: 2000, height: 2000 };
  const restore = (scale: string | null, pan: string | null) =>
    restoreView(scale, pan, box, img, 0.15, 3);

  it("restores a valid scale and pan together", () => {
    expect(restore("0.5", '{"x":-100,"y":-50}')).toEqual({ scale: 0.5, pan: { x: -100, y: -50 } });
  });

  it("clamps a pan that is off the current container", () => {
    const view = restore("1", '{"x":99999,"y":-99999}');
    expect(view?.scale).toBe(1);
    expect(view?.pan.x).toBeLessThan(99999);
    expect(view?.pan.y).toBeGreaterThan(-99999);
  });

  it("returns null when nothing is saved", () => {
    expect(restore(null, null)).toBeNull();
    expect(restore("0.5", null)).toBeNull();
    expect(restore(null, '{"x":1,"y":2}')).toBeNull();
  });

  it("rejects corrupt values", () => {
    expect(restore("NaN", '{"x":1,"y":2}')).toBeNull();
    expect(restore("abc", '{"x":1,"y":2}')).toBeNull();
    expect(restore("0.01", '{"x":1,"y":2}')).toBeNull();
    expect(restore("9", '{"x":1,"y":2}')).toBeNull();
    expect(restore("1", "not json")).toBeNull();
    expect(restore("1", "null")).toBeNull();
    expect(restore("1", "[1,2]")).toBeNull();
    expect(restore("1", '{"x":"1","y":2}')).toBeNull();
    expect(restore("1", '{"x":1}')).toBeNull();
  });
});
