"use client";

import { useCurrencyCalculator } from "~/hooks/useCurrencyCalculator";

// Plain imports: next/dynamic's chunk preload links carry no CSP nonce and logged blocked-script errors.
import { CurrencyInputPanel } from "./CurrencyInputPanel";
import { HistoryPanel } from "./HistoryPanel";
import { ResultsPanel } from "./ResultsPanel";

export function CurrencyCalculator({ chaos }: { chaos: Record<string, number> }) {
  const {
    inputs,
    results,
    history,
    rates,
    groupedCurrencies,
    handleInputChange,
    calculateConversion,
    reset,
    clearHistory,
    error,
  } = useCurrencyCalculator(chaos);

  return (
    <div className="glass">
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr]">
        <div className="p-6 space-y-6">
          <div className="space-y-1 mb-6">
            <h3 className="text-lg font-semibold">Currency Converter</h3>
            <p className="text-sm text-muted-foreground">
              Convert between different currency types using poe.ninja chaos prices
            </p>
          </div>

          <CurrencyInputPanel
            inputs={inputs}
            groupedCurrencies={groupedCurrencies}
            onChange={handleInputChange}
            onCalculate={calculateConversion}
            onReset={reset}
            error={error}
          />
          {results && <ResultsPanel results={results} rates={rates} />}
        </div>

        <div className="lg:border-l border-border/60 bg-muted/10 backdrop-blur-sm p-6">
          <div className="space-y-1 mb-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">Conversion History</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Clear
                </button>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Recent currency conversions and their rates
            </p>
          </div>
          <HistoryPanel history={history} />
        </div>
      </div>
    </div>
  );
}
