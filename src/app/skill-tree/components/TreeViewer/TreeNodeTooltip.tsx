"use client";

import React, { memo } from "react";

import { ProgressiveImage } from "~/components/ui/ProgressiveImage";

import { cn } from "~/utils/cn";

import { highlightStatHtml } from "../../utils/textHighlighting";
import { NodeStatLines, NodeTypeLine } from "../NodeStatLines";
import { TreeNodeData } from "./data";

interface TreeNodeTooltipProps {
  node: TreeNodeData;
  showKeywordDetails: boolean;
  showSkillDetails: boolean;
  style?: React.CSSProperties;
}

const CARD = "hidden md:grid bg-background border-2 border-border-secondary w-full p-[10px] gap-2";

export const TreeNodeTooltip = memo(function TreeNodeTooltip({
  node,
  showKeywordDetails,
  showSkillDetails,
  style,
}: TreeNodeTooltipProps) {
  return (
    <div className="pointer-events-none w-[min(400px,calc(100vw-2rem))]" style={style}>
      <div
        className="grid bg-black opacity-90 shadow-2xl w-full h-min"
        style={{ gridTemplateRows: "52px min-content" }}
      >
        <header className="relative text-2xl aspect-[999/131] rounded-xl grid items-center">
          <ProgressiveImage
            className="absolute z-10 object-fill h-[52px] w-full"
            src="/tooltip-header.png"
            alt=""
            width={400}
            height={52}
            priority
          />
          <h2 className="mb-6 text-4xl whitespace-nowrap relative z-20 text-center px-12 font-medium">
            {node.name}
          </h2>
        </header>
        <div className="p-4 pb-3 space-y-2">
          <NodeTypeLine node={node} />
          {node.description.length > 0 && (
            <NodeStatLines lines={node.description} className="m-0 font-light text-gem-sapphire-soft" />
          )}
        </div>
      </div>

      {showSkillDetails &&
        node.skills.map((skill) => (
          <div key={skill.name} className={cn(CARD, "text-cyan-200")} aria-label={`Skill: ${skill.name}`}>
            <h3 className="text-2xl font-bold text-center px-12">{skill.name}</h3>
            <p
              className="m-0 font-light text-gem-sapphire-soft"
              dangerouslySetInnerHTML={{ __html: highlightStatHtml(skill.description) }}
            />
          </div>
        ))}
      {showKeywordDetails &&
        node.keywords.map((keyword) => (
          <div
            key={keyword.name}
            className={cn(CARD, "text-orange-200")}
            aria-label={`Keyword: ${keyword.name}`}
          >
            <h3 className="text-2xl font-bold text-center px-12">{keyword.name}</h3>
            <p className="m-0 font-light text-gem-sapphire-soft">{keyword.description}</p>
          </div>
        ))}
    </div>
  );
});

TreeNodeTooltip.displayName = "TreeNodeTooltip";
