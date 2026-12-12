"use client";

import { X } from "lucide-react";

import React from "react";

import { highlightStatHtml } from "../../utils/textHighlighting";
import { NodeStatLines, NodeTypeLine } from "../NodeStatLines";
import { TreeNodeData } from "../TreeViewer/data";

interface NodeDetailsProps {
  node: TreeNodeData | null;
  onClose: () => void;
  showKeywordDetails: boolean;
  showSkillDetails: boolean;
  /** All tree nodes, so connections can be listed by name. */
  nodes?: Record<string, TreeNodeData>;
}

export function NodeDetails({
  node,
  onClose,
  showKeywordDetails,
  showSkillDetails,
  nodes,
}: NodeDetailsProps) {
  if (!node) {
    return (
      <div className="text-muted-foreground text-center p-4">
        Click or tap a node on the tree to see its details. With a keyboard, Tab to a node and press
        Enter.
      </div>
    );
  }

  const neighbours = node.connections.map((id) => nodes?.[id]?.name ?? id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start gap-2">
        <div>
          <h2 className="text-xl font-bold">{node.name}</h2>
          <NodeTypeLine node={node} />
        </div>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground p-2 rounded-lg hover:bg-accent transition-colors"
          aria-label="Close details"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Description: nodes with no stats show only their type line */}
      {node.description.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-lg">Description</h3>
          <NodeStatLines lines={node.description} className="text-muted-foreground" />
        </div>
      )}

      {/* Skills */}
      {showSkillDetails && node.skills.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-lg">Skills</h3>
          <div className="space-y-4">
            {node.skills.map((skill) => (
              <div key={skill.name} className="bg-accent rounded-lg p-4">
                <div className="flex items-start gap-4">
                  {(skill.icon || skill.iconUrl) && (
                    <img
                      src={skill.icon ? `/skills/${skill.icon}` : skill.iconUrl}
                      alt={skill.name}
                      width={48}
                      height={48}
                      loading="lazy"
                      className="w-12 h-12 object-contain"
                      // A missing icon file shows nothing rather than a broken image.
                      onError={(e) => {
                        e.currentTarget.hidden = true;
                      }}
                    />
                  )}
                  <div>
                    <h4 className="font-semibold text-gem-sapphire">{skill.name}</h4>
                    {skill.description && (
                      <p
                        className="text-sm text-muted-foreground mt-1"
                        dangerouslySetInnerHTML={{ __html: highlightStatHtml(skill.description) }}
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Keywords */}
      {showKeywordDetails && node.keywords.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-lg">Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {node.keywords.map((keyword) => {
              const tipId = `keyword-tip-${node.id}-${keyword.name.replace(/\W+/g, "-")}`;
              return (
                <div key={keyword.name} className="group relative">
                  <button
                    type="button"
                    aria-describedby={tipId}
                    className="bg-accent px-2 py-1 rounded-lg text-sm cursor-help focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {keyword.name}
                  </button>
                  <div
                    id={tipId}
                    role="tooltip"
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2 bg-surface border border-border rounded-lg shadow-lg opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity pointer-events-none z-50"
                  >
                    <p className="text-sm text-surface-foreground">{keyword.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Connections */}
      <div className="space-y-2">
        <h3 className="font-semibold text-lg">Connections</h3>
        <div className="text-sm text-muted-foreground">
          {neighbours.length} connected {neighbours.length === 1 ? "node" : "nodes"}
        </div>
        {neighbours.length > 0 && (
          <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-0.5">
            {neighbours.map((name, i) => (
              <li key={`${node.connections[i]}-${i}`}>{name}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
