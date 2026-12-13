import type { ActionSpeedResult, MovementSpeedResult } from "~/lib/speed";

export const fmtPct = (factor: number) => `${(factor * 100).toFixed(1)}%`;
export const fmtSigned = (percent: number) => `${percent >= 0 ? "+" : ""}${percent}%`;

/** Plain-text summary of the speed results, built from the same values the panels show. */
export function speedResultsText(
  movement: MovementSpeedResult,
  action: ActionSpeedResult,
  actionLabel: "attack" | "cast"
): string {
  const noun = actionLabel === "cast" ? "cast" : "attack";
  const lines = [
    `Effective movement speed: ${fmtPct(movement.effectiveMultiplier)}`,
    `Sum of increased/reduced: ${fmtSigned(movement.sumIncreasedPercent)}`,
    `Effective run speed: ${movement.effectiveRunSpeed.toFixed(1)} / ${movement.baseRunSpeed} base`,
  ];
  for (const m of movement.breakdown) lines.push(`  ${m.label}: ${fmtSigned(m.percent)}`);
  lines.push(
    `Effective ${noun} speed: ${action.effectiveAps.toFixed(2)} APS`,
    `Time per ${noun}: ${Number.isFinite(action.timePerAction) ? `${action.timePerAction.toFixed(3)}s` : "—"}`,
    `Increased bucket: ${fmtSigned(action.sumIncreasedPercent)} → ×${action.increasedFactor.toFixed(2)}`,
    `Base ${action.baseAps} APS`
  );
  return lines.join("\n");
}
