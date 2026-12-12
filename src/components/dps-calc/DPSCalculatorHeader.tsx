"use client";

import { Check, RotateCcw, Share2 } from "lucide-react";

import { useState } from "react";

import { Button } from "~/components/ui/Button";
import { Card } from "~/components/ui/Card";
import { Select } from "~/components/ui/Select";

const TEST_CASES = [
  { value: "noob", label: "Early Game (1-20): Physical vs Lightning Split" },
  { value: "mid", label: "Mid Game (40-60): Physical vs Elemental Mix" },
  { value: "max", label: "End Game (80+): Pure vs Hybrid Damage" },
  { value: "physical", label: "Physical Compare: High vs Pure Physical" },
  { value: "elemental", label: "Elemental Compare: Lightning vs Mixed" },
  { value: "hybrid", label: "Full Build Compare: Balanced vs Elemental" },
] as const;

interface DPSCalculatorHeaderProps {
  onLoadTestCase: (testCase: string) => void;
  onReset: () => void;
}

export function DPSCalculatorHeader({ onLoadTestCase, onReset }: DPSCalculatorHeaderProps) {
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");

  // The address bar always holds the current setup (see useDPSCalculator), so sharing is a copy.
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied("idle"), 2500);
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="w-full sm:w-72">
          <span className="sr-only" id="test-case-label">
            Load an example comparison
          </span>
          <Select
            value=""
            onChange={(value) => onLoadTestCase(value)}
            options={[
              { value: "", label: "Load an example comparison..." },
              ...TEST_CASES.map((tc) => ({ value: tc.value, label: tc.label })),
            ]}
            className="w-full"
            aria-labelledby="test-case-label"
          />
        </div>

        <Button variant="outline" size="md" onClick={onReset} className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset all
        </Button>

        <Button variant="outline" size="md" onClick={handleShare} className="flex items-center gap-2">
          {copied === "copied" ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Share2 className="h-4 w-4" aria-hidden="true" />
          )}
          {copied === "copied" ? "Link copied" : "Copy share link"}
        </Button>
        <span className="text-xs text-foreground-secondary" aria-live="polite">
          {copied === "failed" ? "Copy failed. The address bar holds the share link." : ""}
        </span>
      </div>
    </Card>
  );
}
