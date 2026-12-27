"use client";

import Link from "next/link";

import { useEffect, useState } from "react";

import { ResponsiveBar } from "@nivo/bar";

import { ChartContainer, chartTheme } from "~/components/ui/ChartContainer";
import { Text } from "~/components/ui/Text";

import { ascendancies } from "~/lib/ascendancies/data";
import type { BuildStatsData } from "~/types/ladder";

import { LadderSelector } from "./LadderSelector";

const ASCENDANCY_IDS = new Map(Object.entries(ascendancies).map(([id, a]) => [a.title, id]));

const axisText = { fontSize: 12, fill: "hsl(var(--foreground))" };
const customChartTheme = {
  ...chartTheme,
  fontSize: 14,
  axis: {
    ...chartTheme.axis,
    legend: { text: { ...axisText, fontSize: 14 } },
    ticks: { text: axisText, line: { stroke: "hsl(var(--border))", strokeWidth: 1 } },
  },
  grid: { line: { stroke: "hsl(var(--border))", strokeWidth: 1, strokeOpacity: 0.5 } },
  labels: { text: axisText },
};

const TREND = { "1": "▲", "-1": "▼" } as Record<string, string>;

export function BuildStats({ data }: { data: BuildStatsData }) {
  const [selected, setSelected] = useState(data.leagues[0].label);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const league = data.leagues.find((l) => l.label === selected) ?? data.leagues[0];
  const listed = league.classes.reduce((sum, c) => sum + c.percentage, 0);
  const chartData = league.classes.map((c) => ({ class: c.class, percentage: Number(c.percentage.toFixed(1)) }));

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col items-center">
        <Text variant="body-sm" className="text-sm text-muted-foreground/70 mb-6 text-center px-4">
          {data.season} league, from{" "}
          <a href={data.source} className="underline" rel="noopener noreferrer" target="_blank">
            poe.ninja
          </a>
          , updated {data.date.slice(0, 10)}
          {data.date.length > 10 ? ` ${data.date.slice(11, 16)} UTC` : ""}
        </Text>
        <LadderSelector
          selectedLadder={league.label}
          onSelect={setSelected}
          ladders={data.leagues.map((l) => l.label)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-background/95 border border-border/50">
          <div className="text-sm text-foreground/60">Characters indexed</div>
          <div className="text-xl font-bold">{league.total.toLocaleString("en-US")}</div>
        </div>
        <div className="p-3 rounded-lg bg-background/95 border border-border/50">
          <div className="text-sm text-foreground/60">Most played</div>
          <div className="text-xl font-bold">{league.classes[0].class}</div>
          <div className="text-xs text-foreground/60">{league.classes[0].percentage.toFixed(1)}% of characters</div>
        </div>
        <div className="p-3 rounded-lg bg-background/95 border border-border/50">
          <div className="text-sm text-foreground/60">Top {league.classes.length} classes</div>
          <div className="text-xl font-bold">{listed.toFixed(1)}%</div>
          <div className="text-xs text-foreground/60">poe.ninja lists only the top classes</div>
        </div>
      </div>

      <ChartContainer
        title={`${league.name}: ascendancy share`}
        chartId="class-distribution"
        description="Share of indexed characters by ascendancy, top classes only"
      >
        <div className="h-[300px] md:h-[400px]">
          <ResponsiveBar
            data={chartData}
            keys={["percentage"]}
            indexBy="class"
            margin={{ top: 30, right: isMobile ? 30 : 50, bottom: isMobile ? 120 : 100, left: isMobile ? 60 : 80 }}
            padding={0.3}
            valueScale={{ type: "linear" }}
            indexScale={{ type: "band", round: true }}
            colors={["hsl(var(--primary))"]}
            theme={customChartTheme}
            borderColor={{ from: "color", modifiers: [["darker", 1.6]] }}
            axisTop={null}
            axisRight={null}
            axisBottom={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: isMobile ? -65 : -45,
              legend: "Ascendancy",
              legendPosition: "middle",
              legendOffset: isMobile ? 105 : 85,
            }}
            axisLeft={{
              tickSize: 5,
              tickPadding: 5,
              legend: "Share of characters (%)",
              legendPosition: "middle",
              legendOffset: -50,
            }}
            enableGridY
            gridYValues={5}
            labelSkipWidth={isMobile ? 0 : 12}
            labelSkipHeight={isMobile ? 0 : 12}
            labelTextColor="hsl(var(--background))"
            label={isMobile ? undefined : (d) => `${d.value}%`}
            role="application"
            ariaLabel="Ascendancy share chart"
            barAriaLabel={({ indexValue, value }) => `${String(indexValue)}: ${value}% of characters`}
          />
        </div>
      </ChartContainer>

      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
        {league.classes.map((c, i) => {
          const id = ASCENDANCY_IDS.get(c.class);
          return (
            <li key={c.class} className="flex justify-between border-b border-border/40 py-1">
              <span>
                {i + 1}.{" "}
                {id ? (
                  <Link href={`/ascendancies/${id}`} className="underline">
                    {c.class}
                  </Link>
                ) : (
                  c.class
                )}
              </span>
              <span className="text-foreground/70">
                {c.percentage.toFixed(1)}% <span aria-hidden>{TREND[String(c.trend)] ?? ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
