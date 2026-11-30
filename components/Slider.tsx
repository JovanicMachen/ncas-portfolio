"use client";

import { useId } from "react";

/** Minimal labelled range input — native element, so it is keyboard accessible by default. */
export default function Slider({
  label,
  symbol,
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => v.toFixed(2),
  dark = false,
  unit = "",
}: {
  label: string;
  symbol?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  dark?: boolean;
  unit?: string;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="no-print">
      <div className="flex items-baseline justify-between font-mono text-[12.5px] tracking-[0.06em]">
        <label htmlFor={id} className={dark ? "band-mute" : "text-mute"}>
          {label}
          {symbol && <span className={`ml-1.5 ${dark ? "band-fg" : "text-ink"}`}>({symbol})</span>}
        </label>
        <output htmlFor={id} className={`tabular-nums ${dark ? "band-fg" : "text-ink"}`}>
          {format(value)}
          {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`range mt-2 w-full ${dark ? "range-dark" : ""}`}
        style={{ ["--pct" as string]: `${pct}%` }}
      />
    </div>
  );
}
