import { TreeNodeData } from "../types/tree";

interface Position {
  x: number;
  y: number;
}

interface Dimensions {
  width: number;
  height: number;
}

// Cache for various operations
const regexCache = new Map<string, RegExp>();
const searchResultsCache = new Map<string, Set<string>>();
const escapeRegex = /[.*+?^${}()|[\]\\]/g;

export function clampPanOffsets(
  newPanOffset: Position,
  containerDimensions: Dimensions,
  imageDimensions: Dimensions,
  scale: number
): Position {
  const scaledWidth = imageDimensions.width * scale;
  const scaledHeight = imageDimensions.height * scale;

  // Allow panning beyond bounds to ensure nodes stay centered
  const padding = Math.max(containerDimensions.width, containerDimensions.height) * 0.1;
  // #78: an axis where the tree fits still pans inside the container instead of locking to centre.
  const clampAxis = (value: number, container: number, scaled: number) =>
    Math.min(
      Math.max(container - scaled, 0) + padding,
      Math.max(Math.min(container - scaled, 0) - padding, value)
    );

  return {
    x: clampAxis(newPanOffset.x, containerDimensions.width, scaledWidth),
    y: clampAxis(newPanOffset.y, containerDimensions.height, scaledHeight),
  };
}

export function calculateZoomPanOffset(
  mousePosition: Position,
  currentPanOffset: Position,
  oldScale: number,
  newScale: number
): Position {
  const worldX = (mousePosition.x - currentPanOffset.x) / oldScale;
  const worldY = (mousePosition.y - currentPanOffset.y) / oldScale;

  return {
    x: mousePosition.x - worldX * newScale,
    y: mousePosition.y - worldY * newScale,
  };
}

export interface ViewTransform {
  scale: number;
  pan: Position;
}

/**
 * Two-finger pinch from a snapshot taken when the second finger landed: the
 * tree point under the starting midpoint stays under the current midpoint.
 * Points are in container coordinates.
 */
export function pinchTransform(
  start: ViewTransform & { a: Position; b: Position },
  a: Position,
  b: Position,
  minScale: number,
  maxScale: number
): ViewTransform {
  const startDistance = Math.hypot(start.b.x - start.a.x, start.b.y - start.a.y);
  if (startDistance === 0) return { scale: start.scale, pan: start.pan };
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const scale = Math.max(minScale, Math.min(maxScale, (start.scale * distance) / startDistance));
  const startMid = { x: (start.a.x + start.b.x) / 2, y: (start.a.y + start.b.y) / 2 };
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const worldX = (startMid.x - start.pan.x) / start.scale;
  const worldY = (startMid.y - start.pan.y) / start.scale;
  return { scale, pan: { x: mid.x - worldX * scale, y: mid.y - worldY * scale } };
}

/**
 * Tooltip position beside an anchor: right and slightly up by default, flipped
 * left or up when it would cross the right or bottom edge, then clamped inside.
 */
export function placeTooltip(
  anchor: Position,
  size: Dimensions,
  bounds: Dimensions,
  offset = 20,
  margin = 8
): Position {
  let x = anchor.x + offset;
  if (x + size.width > bounds.width - margin) x = anchor.x - offset - size.width;
  let y = anchor.y - offset;
  if (y + size.height > bounds.height - margin) y = anchor.y + offset - size.height;
  return {
    x: Math.max(margin, Math.min(x, bounds.width - margin - size.width)),
    y: Math.max(margin, Math.min(y, bounds.height - margin - size.height)),
  };
}

export function calculateInitialPanOffset(
  containerDimensions: Dimensions,
  imageDimensions: Dimensions,
  scale: number
): Position {
  const scaledWidth = imageDimensions.width * scale;
  const scaledHeight = imageDimensions.height * scale;

  return {
    x: (containerDimensions.width - scaledWidth) / 2,
    y: (containerDimensions.height - scaledHeight) / 2,
  };
}

const isFiniteNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * #82: the saved zoom and pan as one view, or null when either is missing or corrupt
 * (NaN, out-of-range scale, wrong shape). The pan is clamped to the current container.
 */
export function restoreView(
  rawScale: string | null,
  rawPan: string | null,
  container: Dimensions,
  image: Dimensions,
  minScale: number,
  maxScale: number
): { scale: number; pan: Position } | null {
  if (!rawScale || !rawPan) return null;
  const scale = Number(rawScale);
  if (!isFiniteNumber(scale) || scale < minScale || scale > maxScale) return null;
  let pan: unknown;
  try {
    pan = JSON.parse(rawPan);
  } catch {
    return null;
  }
  if (typeof pan !== "object" || pan === null) return null;
  const { x, y } = pan as Record<string, unknown>;
  if (!isFiniteNumber(x) || !isFiniteNumber(y)) return null;
  return { scale, pan: clampPanOffsets({ x, y }, container, image, scale) };
}

/** #83: whether a saved zoom other than the server frame's 0.75 will replace the first frame. */
export function hasSavedView(): boolean {
  try {
    const s = localStorage.getItem("skill-tree-scale");
    return !!s && s !== "0.75";
  } catch {
    return false;
  }
}

function getSearchRegex(searchTerm: string, isRegexSearch: boolean): RegExp {
  const cacheKey = `${searchTerm}:${isRegexSearch}`;
  if (regexCache.has(cacheKey)) {
    return regexCache.get(cacheKey)!;
  }

  const regex = isRegexSearch
    ? new RegExp(searchTerm, "i")
    : new RegExp(searchTerm.replace(escapeRegex, "\\$&"), "i");

  regexCache.set(cacheKey, regex);
  return regex;
}

// Minimal structural shape searchNodes needs — keeps it compatible with both
// the `data.ts` and `types/tree.ts` TreeNodeData definitions (which only differ
// in their NodeType union, irrelevant to searching name/description).
type SearchableNode = Pick<TreeNodeData, "id" | "name" | "description">;

export function searchNodes(
  nodes: Record<string, SearchableNode>,
  searchTerm: string,
  isRegexSearch: boolean
): Set<string> {
  if (!searchTerm) return new Set();

  const cacheKey = `${searchTerm}:${isRegexSearch}:${Object.keys(nodes).length}`;
  if (searchResultsCache.has(cacheKey)) {
    return searchResultsCache.get(cacheKey)!;
  }

  try {
    const searchRegex = getSearchRegex(searchTerm, isRegexSearch);
    const results = new Set<string>();

    // Use for...of for better performance with early returns
    for (const node of Object.values(nodes)) {
      // Check name first as it's faster than description array
      if (searchRegex.test(node.name)) {
        results.add(node.id);
        continue;
      }

      // Check descriptions
      for (const desc of node.description) {
        if (searchRegex.test(desc)) {
          results.add(node.id);
          break;
        }
      }
    }

    searchResultsCache.set(cacheKey, results);
    return results;
  } catch (error) {
    console.error("Search error:", error);
    return new Set();
  }
}

// Clear caches when memory pressure is high
if (typeof window !== "undefined") {
  window.addEventListener("blur", () => {
    regexCache.clear();
    searchResultsCache.clear();
  });
}
