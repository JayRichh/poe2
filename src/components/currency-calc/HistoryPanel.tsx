"use client";

import { formatAmount } from "~/lib/currencies/utils";
import type { CurrencyResults } from "~/types/currency";

import { CurrencyIcon } from "./CurrencyIcon";

interface HistoryPanelProps {
  history: CurrencyResults[];
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <div className="glass p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">History</h2>
          <div className="text-xs text-muted-foreground">No records</div>
        </div>
        <div className="glass p-4 rounded-lg text-sm text-muted-foreground text-center">
          Your conversion history will appear here
        </div>
      </div>
    );
  }

  return (
    <div className="glass p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">History</h2>
        <div className="text-xs text-muted-foreground">{history.length} records</div>
      </div>
      <div className="space-y-3 lg:max-h-[400px] lg:overflow-y-auto lg:pr-2">
        {history.map((result, index) => {
          return (
            <div
              key={index}
              className="glass p-3 rounded-lg transition-all duration-200 hover:translate-x-1"
            >
              <div className="space-y-2">
                {/* Main conversion */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <CurrencyIcon name={result.fromCurrency} size={24} />
                    <div className="truncate">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-medium numeric">
                          {formatAmount(result.amount)}
                        </span>
                        <span className="text-xs text-muted-foreground">{result.fromCurrency}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-sm text-muted-foreground">→</div>
                  </div>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <CurrencyIcon name={result.toCurrency} size={24} />
                    <div className="truncate">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-medium numeric text-primary">
                          {formatAmount(result.convertedAmount)}
                        </span>
                        <span className="text-xs text-muted-foreground">{result.toCurrency}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rate and timestamp */}
                <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/40 pt-2">
                  <div>
                    1 {result.fromCurrency} ={" "}
                    {formatAmount(result.rate)}{" "}
                    {result.toCurrency}
                  </div>
                  <div>{new Date(result.timestamp).toLocaleString()}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
