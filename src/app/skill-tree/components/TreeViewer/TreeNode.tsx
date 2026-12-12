"use client";

import React, { useMemo } from "react";

import { TreeNodeData } from "./data";
import { EFFECT_COLORS, NODE_STYLES, getNodeStyle } from "./data";

interface TreeNodeProps {
  node: TreeNodeData;
  isSelected: boolean;
  isHighlighted: boolean;
  isAllocated: boolean;
  isPath: boolean;
  imageSize: { width: number; height: number };
  onClick: (node: TreeNodeData) => void;
  /** Shows the tooltip: mouse or pen hover, or keyboard focus. Never a finger tap. */
  onHoverStart: (node: TreeNodeData) => void;
  onHoverEnd: (node: TreeNodeData) => void;
  /** Id of the tooltip while it describes this node. */
  describedBy?: string;
}

function isKeyboardFocus(el: Element): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
}

const TreeNode = React.memo(function TreeNode({
  node,
  isSelected,
  isHighlighted,
  isAllocated,
  isPath,
  imageSize,
  onClick,
  onHoverStart,
  onHoverEnd,
  describedBy,
}: TreeNodeProps) {
  const nodeStyles = getNodeStyle(node.type);
  const scale = isSelected ? 1.2 : isHighlighted ? 1.1 : isPath ? 1.05 : 1;
  const size = nodeStyles.size * scale;

  // Memoize node style calculations
  const nodeStyle = useMemo(() => {
    const glowIntensity = isSelected ? 15 : isHighlighted ? 10 : isPath ? 8 : 5;
    const glowOpacity = isSelected ? 0.8 : isHighlighted ? 0.6 : isPath ? 0.5 : 0.3;
    const backgroundOpacity = isAllocated ? 0.9 : 0.4;

    const colors = isAllocated
      ? EFFECT_COLORS.allocated
      : isHighlighted || (isPath && !isAllocated)
        ? EFFECT_COLORS.highlighted
        : nodeStyles.colors;

    return {
      width: `${size}px`,
      height: `${size}px`,
      backgroundColor: `${colors.base}${Math.round(backgroundOpacity * 255)
        .toString(16)
        .padStart(2, "0")}`,
      borderColor: `${colors.border}${Math.round(glowOpacity * 255)
        .toString(16)
        .padStart(2, "0")}`,
      // PD.39: no will-change, perspective or transform on resting nodes. Each one is its
      // own paint chunk or layer, and thousands of them dominated load (Layerize, Paint).
      transform: scale === 1 ? undefined : `scale(${scale})`,
      // Use CSS custom properties for glow effect
      ["--glow-color" as string]: `rgba(${colors.rgb},${glowOpacity})`,
      ["--glow-size" as string]: `${glowIntensity}px`,
    };
  }, [node.type, isSelected, isHighlighted, isAllocated, isPath, size, scale]);

  // Centre on the node's point with plain offsets rather than a transform (see above).
  const positionStyle = useMemo(
    () => ({
      left: `${node.position.x * imageSize.width - size / 2}px`,
      top: `${node.position.y * imageSize.height - size / 2}px`,
    }),
    [node.position.x, node.position.y, imageSize.width, imageSize.height, size]
  );

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick(node);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isAllocated}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onClick(node);
        }
      }}
      aria-label={`${node.name}${isAllocated ? " (allocated)" : ""}`}
      aria-describedby={describedBy}
      data-node-id={node.id}
      data-allocated={isAllocated ? "true" : "false"}
      className={`absolute cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
        ${isSelected ? "z-50" : isHighlighted ? "z-40" : isPath ? "z-[35]" : ""}`}
      style={positionStyle}
      onClick={handleClick}
      onPointerEnter={(e) => e.pointerType !== "touch" && onHoverStart(node)}
      onPointerLeave={(e) => e.pointerType !== "touch" && onHoverEnd(node)}
      onFocus={(e) => isKeyboardFocus(e.currentTarget) && onHoverStart(node)}
      onBlur={() => onHoverEnd(node)}
    >
      <div
        className={`
          rounded-full border-2 relative
          ${
            // The glow pseudo-element exists only on lit nodes: one per node was ~4,900 extra boxes.
            isSelected || isHighlighted || isPath
              ? "before:absolute before:inset-[-8px] before:rounded-full before:bg-[radial-gradient(circle,var(--glow-color)_0%,transparent_70%)]"
              : ""
          }
        `}
        style={nodeStyle}
      >
        {node.type === "keystone" && (
          <div className="absolute inset-0 rounded-full border-2 border-white/20" />
        )}
      </div>
    </div>
  );
});

export { TreeNode };
