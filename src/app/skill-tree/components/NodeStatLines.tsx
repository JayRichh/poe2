import React from "react";

import { highlightStatHtml } from "../utils/textHighlighting";
import type { TreeNodeData } from "./TreeViewer/data";

/** Type and ascendancy line, shared by the tooltip, the sidebar and the phone sheet. */
export function NodeTypeLine({ node, className = "" }: { node: TreeNodeData; className?: string }) {
  return (
    <div className={`text-sm ${className}`}>
      <span className="capitalize text-foreground-secondary">{node.type}</span>
      {node.ascendancy && <span className="text-primary"> · {node.ascendancy}</span>}
    </div>
  );
}

/** A node's stat lines with skill and keyword names highlighted. */
export function NodeStatLines({
  lines,
  className = "",
}: {
  lines: readonly string[];
  className?: string;
}) {
  return (
    <ul className="space-y-1">
      {lines.map((line, index) => (
        <li
          key={index}
          className={className}
          // highlightStatHtml escapes the text; its only markup is its own spans.
          dangerouslySetInnerHTML={{ __html: highlightStatHtml(line) }}
        />
      ))}
    </ul>
  );
}
