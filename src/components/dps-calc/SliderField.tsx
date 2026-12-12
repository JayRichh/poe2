"use client";

import { useEffect, useId, useState } from "react";

import { Slider } from "~/components/ui/Slider";

import type { Bounds } from "~/lib/calculations-state";

import { cn } from "~/utils/cn";

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

interface NumberInputProps {
  id?: string;
  value: number;
  bounds: Bounds;
  onChange: (value: number) => void;
  ariaLabel?: string;
  ariaDescribedby?: string;
  className?: string;
}

/**
 * Number input that lets the user type freely and commits on blur / Enter.
 * Out-of-range text is clamped; empty or invalid text restores the current value.
 */
export function NumberInput({
  id,
  value,
  bounds,
  onChange,
  ariaLabel,
  ariaDescribedby,
  className,
}: NumberInputProps) {
  const [draft, setDraft] = useState(String(value));

  // Follow outside changes (slider, reset, test case, shared link).
  useEffect(() => setDraft(String(value)), [value]);

  const commit = (text: string) => {
    const n = Number(text);
    if (text.trim() === "" || !Number.isFinite(n)) {
      setDraft(String(value));
      return;
    }
    const next = clamp(n, bounds.min, bounds.max);
    setDraft(String(next));
    if (next !== value) onChange(next);
  };

  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      min={bounds.min}
      max={bounds.max}
      step={bounds.step}
      value={draft}
      // Commit on blur / Enter only: committing per keystroke let a half-typed max ("1" of "120")
      // drag the paired min down with it.
      onChange={(e) => setDraft(e.target.value)}
      onBlur={(e) => commit(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit(e.currentTarget.value);
      }}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedby}
      className={cn(
        "form-input w-20 py-1 px-2 text-right text-sm tabular-nums bg-background/50 border-border/50 focus:border-primary/50",
        className
      )}
    />
  );
}

interface SliderFieldProps {
  label: string;
  value: number;
  /** Full accepted range of the number input. */
  bounds: Bounds;
  /** Narrower range for the slider so common values stay easy to drag; typed values may exceed it. */
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number;
  unit?: string;
  hint?: string;
  onChange: (value: number) => void;
}

/** A slider with a number input beside it. Both edit the same value. */
export function SliderField({
  label,
  value,
  bounds,
  sliderMin = bounds.min,
  sliderMax = bounds.max,
  sliderStep = bounds.step,
  unit,
  hint,
  onChange,
}: SliderFieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <div className="flex shrink-0 items-center gap-1">
          <NumberInput
            id={id}
            value={value}
            bounds={bounds}
            onChange={onChange}
            ariaDescribedby={hintId}
          />
          <span className="w-8 text-xs text-foreground-secondary" aria-hidden="true">
            {unit}
          </span>
        </div>
      </div>
      <Slider
        min={sliderMin}
        max={sliderMax}
        step={sliderStep}
        value={clamp(value, sliderMin, sliderMax)}
        showValue={false}
        ariaLabel={label}
        onChange={onChange}
      />
      {hint && (
        <p id={hintId} className="text-xs text-foreground-secondary">
          {hint}
        </p>
      )}
    </div>
  );
}
