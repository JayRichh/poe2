"use client";

import React, { useMemo } from "react";

import { TreeData } from "../../components/TreeViewer/data";
import { STAT_CATEGORIES, type StatTotal, calculateNodeStats } from "../../utils/statsCalculator";

interface StatsPanelProps {
  treeData: TreeData | null;
  allocatedNodes: Set<string>;
  className?: string;
}

/** The stat as words with its summed value picked out in colour. */
function StatText({ stat }: { stat: StatTotal }) {
  if (stat.value === null) return <>{stat.key}</>;
  const at = stat.key.indexOf("#");
  return (
    <>
      {stat.key.slice(0, at)}
      <span className="font-medium text-gem-emerald">{stat.value}</span>
      {stat.key.slice(at + 1)}
    </>
  );
}

export function StatsPanel({ treeData, allocatedNodes, className = "" }: StatsPanelProps) {
  const stats = useMemo(
    () => (treeData ? calculateNodeStats(allocatedNodes, treeData) : []),
    [allocatedNodes, treeData]
  );

  if (stats.length === 0) {
    return (
      <div className={`text-foreground-secondary text-center p-4 ${className}`}>
        No stats to display
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {STAT_CATEGORIES.map((category) => {
        const categoryStats = stats.filter((stat) => stat.category === category);
        if (categoryStats.length === 0) return null;

        return (
          <div key={category}>
            <h3 className="text-lg font-bold mb-3">{category}</h3>
            <ul className="space-y-2">
              {categoryStats.map((stat) => (
                <li key={stat.key} className="bg-accent rounded-lg p-2 text-sm text-foreground">
                  <StatText stat={stat} />
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {/* Total allocated nodes */}
      <div className="border-t border-border pt-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-foreground">Total Allocated Nodes</span>
          <span className="text-sm text-primary">{allocatedNodes.size}</span>
        </div>
      </div>
    </div>
  );
}
