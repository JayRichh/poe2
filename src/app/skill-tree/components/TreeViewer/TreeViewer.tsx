"use client";

import throttle from "lodash/throttle";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";

import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { SyntheticEvent } from "react";

import { ProgressiveImage } from "~/components/ui/ProgressiveImage";

import { shimmer, toBase64 } from "~/utils/image";

import { ascendancyImageSlug, hasAscendancyImage } from "../../utils/buildImport";
import {
  type ViewTransform,
  calculateInitialPanOffset,
  calculateZoomPanOffset,
  clampPanOffsets,
  pinchTransform,
  placeTooltip,
  restoreView,
  searchNodes,
} from "../../utils/treeUtils";
import { TreeNode } from "./TreeNode";
import { TreeNodeTooltip } from "./TreeNodeTooltip";
import { TreeData, TreeNodeData } from "./data";

interface TreeViewerProps {
  selectedAscendancy: string;
  selectedNode: TreeNodeData | null;
  onNodeSelect: (node: TreeNodeData | null) => void;
  allocatedNodes: Set<string>;
  onNodeAllocate: (node: TreeNodeData) => void;
  searchTerm: string;
  isRegexSearch: boolean;
  treeData: TreeData | null;
  showKeywordDetails?: boolean;
  showSkillDetails?: boolean;
  /** Called after a node is tapped with a finger, so the page can open its details sheet. */
  onNodeTap?: (node: TreeNodeData) => void;
}

const VIEWPORT_PADDING = 100;
const MIN_NODE_SIZE = 10;
const THROTTLE_MS = 16;
const MIN_SCALE = 0.15;
const MAX_SCALE = 3;
const ZOOM_STEP = 0.15;
const BOTTOM_BAR_HEIGHT = 56;
/** Movement in px after which a press counts as a drag and does not click a node. */
const TAP_SLOP = 6;
const TOOLTIP_ID = "tree-node-tooltip";
const NODE_BATCH = 250;

type Point = { x: number; y: number };

function isNodeInViewport(
  node: TreeNodeData,
  container: DOMRect,
  imageSize: { width: number; height: number },
  scale: number,
  panOffset: { x: number; y: number }
): boolean {
  const nodeX = node.position.x * imageSize.width * scale + panOffset.x;
  const nodeY = node.position.y * imageSize.height * scale + panOffset.y;

  return (
    nodeX >= -VIEWPORT_PADDING &&
    nodeX <= container.width + VIEWPORT_PADDING &&
    nodeY >= -VIEWPORT_PADDING &&
    nodeY <= container.height - BOTTOM_BAR_HEIGHT + VIEWPORT_PADDING
  );
}

export function TreeViewer({
  selectedAscendancy,
  selectedNode,
  onNodeSelect,
  allocatedNodes,
  onNodeAllocate,
  searchTerm,
  isRegexSearch,
  treeData,
  showKeywordDetails = false,
  showSkillDetails = true,
  onNodeTap,
}: TreeViewerProps) {
  const [hoveredNode, setHoveredNode] = useState<TreeNodeData | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  // Keep the server and first client render deterministic. Reading localStorage
  // in these initializers caused a hydration mismatch after the first visit.
  const [scale, setScale] = useState(0.75);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  // Persist view state
  // Persist view state once a pan or zoom settles, not on every frame.
  useEffect(() => {
    if (!hasLoaded) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem("skill-tree-scale", scale.toString());
        localStorage.setItem("skill-tree-pan", JSON.stringify(panOffset));
        localStorage.setItem("skill-tree-image-size", JSON.stringify(imageSize));
      } catch {
        // Storage may be unavailable in private browsing.
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [scale, panOffset, imageSize, hasLoaded]);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>();
  const hydratedRef = useRef(false);
  const pendingImageLoadRef = useRef(false);

  // Read through a ref so initializeImage keeps one identity; a zoom must not re-run it and recentre.
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  const initializeImage = useCallback(() => {
    if (!containerRef.current || !imageRef.current) return;
    const container = containerRef.current;
    const image = imageRef.current;

    // Set image dimensions
    setImageSize({
      width: image.naturalWidth,
      height: image.naturalHeight,
    });

    const box = { width: container.clientWidth, height: container.clientHeight };
    const imageDims = { width: image.naturalWidth, height: image.naturalHeight };
    // #82: restore the saved zoom and pan together; centre only when nothing valid is saved.
    let saved = null;
    try {
      saved = restoreView(
        localStorage.getItem("skill-tree-scale"),
        localStorage.getItem("skill-tree-pan"),
        box,
        imageDims,
        MIN_SCALE,
        MAX_SCALE
      );
    } catch {
      // Storage may be unavailable in private browsing; centre instead.
    }
    if (saved) {
      setScale(saved.scale);
      setPanOffset(saved.pan);
    } else {
      setPanOffset(calculateInitialPanOffset(box, imageDims, scaleRef.current));
    }

    setHasLoaded(true);
  }, []);

  const handleImageLoad = useCallback(() => {
    // A cached image can emit its load event while React is still hydrating a
    // production page. Defer the stateful tree initialization until the mount
    // effect has run so the first client render always matches the server.
    if (!hydratedRef.current) {
      pendingImageLoadRef.current = true;
      return;
    }
    initializeImage();
  }, [initializeImage]);

  useEffect(() => {
    hydratedRef.current = true;
    const image = imageRef.current;
    if (pendingImageLoadRef.current || (image?.complete && image.naturalWidth > 0)) {
      pendingImageLoadRef.current = false;
      initializeImage();
    }
  }, [initializeImage]);

  const handleZoom = useCallback(
    (newScale: number, center?: { x: number; y: number }) => {
      if (!containerRef.current || !imageRef.current) return;

      const container = containerRef.current;
      const mousePosition = center || {
        x: container.clientWidth / 2,
        y: container.clientHeight / 2,
      };

      const oldScale = scale;
      const clampedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
      const newPanOffset = calculateZoomPanOffset(mousePosition, panOffset, oldScale, clampedScale);

      rafRef.current = requestAnimationFrame(() => {
        setScale(clampedScale);
        setPanOffset(
          clampPanOffsets(
            newPanOffset,
            { width: container.clientWidth, height: container.clientHeight },
            { width: imageRef.current!.naturalWidth, height: imageRef.current!.naturalHeight },
            clampedScale
          )
        );
      });
    },
    [scale, panOffset]
  );

  const zoomIn = useCallback(() => handleZoom(scale * (1 + ZOOM_STEP)), [scale, handleZoom]);
  const zoomOut = useCallback(() => handleZoom(scale * (1 - ZOOM_STEP)), [scale, handleZoom]);
  const fitToView = useCallback(() => {
    if (!containerRef.current || !imageRef.current) return;
    const container = containerRef.current;
    const image = imageRef.current;
    const newScale = Math.min(
      (container.clientWidth - VIEWPORT_PADDING * 2) / image.naturalWidth,
      (container.clientHeight - VIEWPORT_PADDING * 2 - BOTTOM_BAR_HEIGHT) / image.naturalHeight
    );
    const fitScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
    // #78: a fitting tree can sit off-centre after a pan, so fit also recentres it.
    setScale(fitScale);
    setPanOffset(
      calculateInitialPanOffset(
        { width: container.clientWidth, height: container.clientHeight },
        { width: image.naturalWidth, height: image.naturalHeight },
        fitScale
      )
    );
  }, []);

  const handleWheel = useMemo(
    () =>
      throttle((e: WheelEvent) => {
        e.preventDefault();
        if (!containerRef.current || !imageRef.current) return;
        const container = containerRef.current;
        const rect = container.getBoundingClientRect();
        const mousePosition = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
        const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
        handleZoom(scale * (1 + delta), mousePosition);
      }, THROTTLE_MS),
    [scale, handleZoom]
  );

  // Pointer input: one pointer pans, two pinch. Window listeners keep a drag
  // going outside the container; no pointer capture, so node clicks keep their target.
  const viewRef = useRef<ViewTransform>({ scale, pan: panOffset });
  const pointersRef = useRef(new Map<number, Point>());
  const gestureRef = useRef<(ViewTransform & { points: Point[] }) | null>(null);
  const gestureRafRef = useRef<number>();
  const pressRef = useRef<{ start: Point; moved: boolean } | null>(null);
  const lastPointerTypeRef = useRef("mouse");
  if (!gestureRef.current) viewRef.current = { scale, pan: panOffset };

  const toContainer = useCallback((point: Point): Point => {
    const rect = containerRef.current?.getBoundingClientRect();
    return rect ? { x: point.x - rect.left, y: point.y - rect.top } : point;
  }, []);

  const startGesture = useCallback(() => {
    const points = [...pointersRef.current.values()].slice(0, 2).map(toContainer);
    gestureRef.current = points.length ? { ...viewRef.current, points } : null;
  }, [toContainer]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      lastPointerTypeRef.current = e.pointerType;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointersRef.current.size === 1) {
        pressRef.current = { start: { x: e.clientX, y: e.clientY }, moved: false };
      }
      startGesture();
      setIsPanning(true);
    },
    [startGesture]
  );

  useEffect(() => {
    const pointers = pointersRef.current;

    const handlePointerMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const press = pressRef.current;
      if (press && Math.hypot(e.clientX - press.start.x, e.clientY - press.start.y) > TAP_SLOP) {
        press.moved = true;
      }
      const gesture = gestureRef.current;
      const container = containerRef.current;
      const image = imageRef.current;
      if (!gesture || !container || !image) return;

      const points = [...pointers.values()].slice(0, 2).map(toContainer);
      const next =
        points.length === 2 && gesture.points.length === 2
          ? pinchTransform(
              { ...gesture, a: gesture.points[0], b: gesture.points[1] },
              points[0],
              points[1],
              MIN_SCALE,
              MAX_SCALE
            )
          : {
              scale: gesture.scale,
              pan: {
                x: gesture.pan.x + points[0].x - gesture.points[0].x,
                y: gesture.pan.y + points[0].y - gesture.points[0].y,
              },
            };
      viewRef.current = {
        scale: next.scale,
        pan: clampPanOffsets(
          next.pan,
          { width: container.clientWidth, height: container.clientHeight },
          { width: image.naturalWidth, height: image.naturalHeight },
          next.scale
        ),
      };
      if (gestureRafRef.current) return;
      gestureRafRef.current = requestAnimationFrame(() => {
        gestureRafRef.current = undefined;
        setScale(viewRef.current.scale);
        setPanOffset(viewRef.current.pan);
      });
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return;
      if (pointers.size === 0) {
        // Flush a pending frame first: once the gesture ends, render resyncs viewRef from state.
        if (gestureRafRef.current) {
          cancelAnimationFrame(gestureRafRef.current);
          gestureRafRef.current = undefined;
          setScale(viewRef.current.scale);
          setPanOffset(viewRef.current.pan);
        }
        gestureRef.current = null;
        setIsPanning(false);
      } else {
        // A finger lifted mid-pinch: carry on panning from where the view is now.
        startGesture();
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      if (gestureRafRef.current) cancelAnimationFrame(gestureRafRef.current);
    };
  }, [startGesture, toContainer]);

  // A press that turned into a drag must not click the node it ends on.
  const handleClickCapture = useCallback((e: React.MouseEvent) => {
    if (pressRef.current?.moved) {
      e.stopPropagation();
      e.preventDefault();
    }
    pressRef.current = null;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    container?.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container?.removeEventListener("wheel", handleWheel);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      handleWheel.cancel();
    };
  }, [handleWheel]);

  // Track container size in state so culling recomputes on resize/zoom/pan.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      setContainerSize({ width: container.clientWidth, height: container.clientHeight });
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Wire in-tree search highlighting: derive the matching node ids from the term.
  const searchResults = useMemo(
    () => (treeData ? searchNodes(treeData.nodes, searchTerm, isRegexSearch) : new Set<string>()),
    [treeData, searchTerm, isRegexSearch]
  );

  const filteredNodes = useMemo(() => {
    if (!treeData) return [];
    return Object.values(treeData.nodes).filter(
      (node) => !node.ascendancy || node.ascendancy === selectedAscendancy
    );
  }, [treeData, selectedAscendancy]);

  const visibleNodes = useMemo(() => {
    if (!hasLoaded || containerSize.width === 0) return filteredNodes;
    const containerRect = {
      width: containerSize.width,
      height: containerSize.height,
    } as DOMRect;
    return filteredNodes.filter((node) =>
      isNodeInViewport(node, containerRect, imageSize, scale, panOffset)
    );
  }, [filteredNodes, scale, panOffset, hasLoaded, imageSize, containerSize]);

  // Thousands of nodes mount at once on load; a deferred value lets React
  // render them in an interruptible background pass instead of one long task.
  const deferredNodes = useDeferredValue(visibleNodes);

  // At the opening zoom nearly every node is in view (about 4,900 on a phone).
  // Mount them a batch per frame, keystones and notables first, so no single
  // commit blocks the main thread for long. The ramp runs to the full node count,
  // not the culled count, so a later zoom-out never slices again.
  const [renderLimit, setRenderLimit] = useState(NODE_BATCH);
  const rampDone = renderLimit >= filteredNodes.length;
  useEffect(() => {
    if (!hasLoaded || rampDone) return;
    const frame = requestAnimationFrame(() => setRenderLimit((limit) => limit + NODE_BATCH));
    return () => cancelAnimationFrame(frame);
  }, [hasLoaded, rampDone, renderLimit]);
  const renderedNodes = rampDone ? deferredNodes : deferredNodes.slice(0, renderLimit);

  // Measure the tooltip before paint, then flip and clamp it inside the canvas.
  const [tooltipSize, setTooltipSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = tooltipRef.current;
    if (!el) return;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    setTooltipSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height }
    );
  }, [hoveredNode, showKeywordDetails, showSkillDetails]);

  const tooltipPosition = hoveredNode
    ? placeTooltip(
        {
          x: hoveredNode.position.x * imageSize.width * scale + panOffset.x,
          y: hoveredNode.position.y * imageSize.height * scale + panOffset.y,
        },
        tooltipSize,
        { width: containerSize.width, height: containerSize.height - BOTTOM_BAR_HEIGHT }
      )
    : null;

  // Stable, so memoised TreeNodes do not all re-render on every batch or hover.
  const handleNodeClick = useCallback(
    (node: TreeNodeData) => {
      onNodeSelect(node);
      // #66: a finger tap only opens the details sheet; the sheet's button allocates.
      if (lastPointerTypeRef.current === "touch" && onNodeTap) onNodeTap(node);
      else onNodeAllocate(node);
    },
    [onNodeSelect, onNodeAllocate, onNodeTap]
  );

  const showHover = useCallback((node: TreeNodeData) => setHoveredNode(node), []);
  const hideHover = useCallback(
    (node: TreeNodeData) => setHoveredNode((current) => (current?.id === node.id ? null : current)),
    []
  );

  const allocatedConnections = useMemo(() => {
    if (!treeData) return [];
    const seen = new Set<string>();
    const result: Array<[TreeNodeData, TreeNodeData]> = [];
    for (const id of allocatedNodes) {
      const from = treeData.nodes[id];
      if (!from) continue;
      for (const connectedId of from.connections) {
        if (!allocatedNodes.has(connectedId)) continue;
        const to = treeData.nodes[connectedId];
        if (!to) continue;
        const key = id < connectedId ? `${id}\u0000${connectedId}` : `${connectedId}\u0000${id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push([from, to]);
      }
    }
    return result;
  }, [allocatedNodes, treeData]);

  if (!treeData) return null;

  return (
    <div
      ref={containerRef}
      // #68: see-through until the tree is placed, so the server-rendered first frame shows instead.
      className={`w-full h-full relative overflow-hidden ${hasLoaded ? "bg-background" : ""}`}
      style={{ cursor: isPanning ? "grabbing" : "grab", touchAction: "none" }}
      onPointerDown={handlePointerDown}
      onClickCapture={handleClickCapture}
      // #71: a key press after a finger tap allocates like any keyboard user, not as a touch.
      onKeyDownCapture={() => (lastPointerTypeRef.current = "keyboard")}
    >
      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 z-50 flex flex-col gap-2">
        <button
          onClick={zoomIn}
          className="p-2 rounded-lg bg-accent/80 hover:bg-accent backdrop-blur-sm transition-colors"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={zoomOut}
          className="p-2 rounded-lg bg-accent/80 hover:bg-accent backdrop-blur-sm transition-colors"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={fitToView}
          className="p-2 rounded-lg bg-accent/80 hover:bg-accent backdrop-blur-sm transition-colors"
          title="Fit to view"
          aria-label="Fit to view"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Tree Content */}
      <div
        style={{
          transform: `translate3d(${panOffset.x}px, ${panOffset.y}px, 0) scale(${scale})`,
          transformOrigin: "0 0",
          position: "absolute",
          visibility: hasLoaded ? undefined : "hidden",
          width: imageSize.width || "100%",
          height: imageSize.height || "100%",
          willChange: "transform",
          userSelect: "none",
          backfaceVisibility: "hidden",
          perspective: 1000,
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <div className="relative w-full h-full">
          <div
            className="absolute inset-0 bg-gradient-to-br from-background via-background/50 to-background"
            style={{
              backgroundImage: `url('data:image/svg+xml;base64,${toBase64(shimmer(2048, 2048))}')`,
            }}
          />
          <ProgressiveImage
            ref={imageRef}
            src="/skill-tree.png"
            alt="Skill Tree"
            width={2048}
            height={2048}
            // #68: no loading blur or zoom; the server first frame already shows the sharp tree.
            className="w-full h-full pointer-events-none !blur-0 !scale-100"
            onLoad={handleImageLoad}
            onError={(error) => {
              console.error("Failed to load skill tree image:", error);
            }}
            draggable={false}
            priority
            quality={75}
            sizes="100vw"
            crossOrigin="anonymous"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>

        {selectedAscendancy !== "None" && hasAscendancyImage(selectedAscendancy) && (
          <ProgressiveImage
            src={`/ascendancies/${ascendancyImageSlug(selectedAscendancy)}.webp`}
            alt={selectedAscendancy}
            width={320}
            height={320}
            className="absolute pointer-events-none"
            style={{
              top: "50%",
              left: "50%",
              transform: "translate3d(-50%, -50%, 0)",
              willChange: "transform",
            }}
            onError={(error) => {
              console.error("Failed to load ascendancy image:", error);
            }}
            draggable={false}
            priority
            quality={75}
            sizes="320px"
            crossOrigin="anonymous"
          />
        )}

        {hasLoaded && allocatedConnections.length > 0 && (
          <svg
            className="absolute inset-0 pointer-events-none overflow-visible"
            width={imageSize.width}
            height={imageSize.height}
            role="img"
            aria-label={`${allocatedConnections.length} allocated passive connections`}
          >
            {allocatedConnections.map(([from, to]) => (
              <line
                key={`${from.id}-${to.id}`}
                x1={from.position.x * imageSize.width}
                y1={from.position.y * imageSize.height}
                x2={to.position.x * imageSize.width}
                y2={to.position.y * imageSize.height}
                stroke="#63b3ed"
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.9}
              />
            ))}
          </svg>
        )}

        {hasLoaded &&
          renderedNodes.map((node) => (
            <TreeNode
              key={node.id}
              node={node}
              isSelected={selectedNode?.id === node.id}
              isHighlighted={hoveredNode?.id === node.id || searchResults.has(node.id)}
              isAllocated={allocatedNodes.has(node.id)}
              isPath={false}
              imageSize={imageSize}
              onClick={handleNodeClick}
              onHoverStart={showHover}
              onHoverEnd={hideHover}
              describedBy={hoveredNode?.id === node.id ? TOOLTIP_ID : undefined}
            />
          ))}
      </div>

      {/* Node Tooltip */}
      {hoveredNode && tooltipPosition && (
        <div
          ref={tooltipRef}
          id={TOOLTIP_ID}
          role="tooltip"
          className="absolute left-0 top-0 pointer-events-none z-[1000]"
          style={{
            transform: `translate3d(${tooltipPosition.x}px, ${tooltipPosition.y}px, 0)`,
          }}
        >
          <TreeNodeTooltip
            node={hoveredNode}
            showKeywordDetails={showKeywordDetails}
            showSkillDetails={showSkillDetails}
          />
        </div>
      )}
    </div>
  );
}
