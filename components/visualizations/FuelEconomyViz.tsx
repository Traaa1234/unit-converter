"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./VizFrame";
import { convert } from "@/lib/conversions";
import { formatValue } from "@/lib/format";

type Props = {
  value: number;
  fromUnit: string;
  toUnit: string;
};

/** Visual ceilings for the two scales (independent because of the inverse). */
const MPG_MAX = 60; // mpg US
const L100_MAX = 24; // L/100km

const VIEW_W = 600;
const VIEW_H = 320;
const PAD_L = 70;
const PAD_R = 60;
const BAR_W = VIEW_W - PAD_L - PAD_R;
const BAR_HEIGHT = 36;
const BAR_MPG_Y = 80;
const BAR_L100_Y = 170;

/** Reference cars + their mpg_us anchors. Used on both axes. */
const REFERENCES: Array<{ mpg: number; label: string }> = [
  { mpg: 12, label: "pickup" },
  { mpg: 18, label: "SUV" },
  { mpg: 28, label: "sedan" },
  { mpg: 38, label: "compact" },
  { mpg: 50, label: "hybrid" },
];

const GAS_PRICE_PER_GAL_USD = 4.0;

export function FuelEconomyViz({ value, fromUnit, toUnit }: Props) {
  const hasValue = Number.isFinite(value);

  const mpgValue = hasValue ? convert("fuel_economy", value, fromUnit, "mpg_us") : NaN;
  const l100Value = hasValue ? convert("fuel_economy", value, fromUnit, "l_per_100km") : NaN;

  const mpgFill = Number.isFinite(mpgValue)
    ? Math.min(1, Math.max(0, mpgValue / MPG_MAX))
    : NaN;
  const l100Fill = Number.isFinite(l100Value)
    ? Math.min(1, Math.max(0, l100Value / L100_MAX))
    : NaN;

  const toValue = hasValue ? convert("fuel_economy", value, fromUnit, toUnit) : NaN;

  const costPer100Mi = Number.isFinite(mpgValue) && mpgValue > 0
    ? (100 / mpgValue) * GAS_PRICE_PER_GAL_USD
    : NaN;

  return (
    <VizFrame
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      title="Fuel economy — inverted bar pair"
      description={
        hasValue
          ? `${formatValue(value)} ${fromUnit} ≈ ${formatValue(toValue)} ${toUnit}. Higher mpg means lower L/100km — the bars run in opposite directions.`
          : "Enter a fuel-economy value to see how mpg and L/100km relate inversely."
      }
    >
      {/* mpg bar — higher is better, fills left→right */}
      <text x={PAD_L} y={BAR_MPG_Y - 8} fontSize="11" fontWeight="600" className="fill-imperial-deep dark:fill-imperial uppercase tracking-wide">
        mpg (US) — higher is better →
      </text>
      <rect
        x={PAD_L}
        y={BAR_MPG_Y}
        width={BAR_W}
        height={BAR_HEIGHT}
        rx={6}
        className="fill-imperial/10 stroke-imperial/30"
        strokeWidth={1}
      />
      <motion.rect
        x={PAD_L}
        y={BAR_MPG_Y}
        height={BAR_HEIGHT}
        rx={6}
        fill="hsl(38 92% 50%)"
        initial={false}
        animate={{ width: Number.isFinite(mpgFill) ? mpgFill * BAR_W : 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 22 }}
      />
      <text x={PAD_L + 8} y={BAR_MPG_Y + BAR_HEIGHT / 2 + 5} fontSize="14" fontWeight="700" className="fill-foreground num-tabular">
        {Number.isFinite(mpgValue) ? `${formatValue(mpgValue)} mpg` : "— mpg"}
      </text>
      {/* tick labels along mpg axis */}
      {[10, 20, 30, 40, 50, 60].map((t) => {
        const x = PAD_L + (t / MPG_MAX) * BAR_W;
        return (
          <g key={`mpg-${t}`}>
            <line x1={x} x2={x} y1={BAR_MPG_Y + BAR_HEIGHT} y2={BAR_MPG_Y + BAR_HEIGHT + 5} className="stroke-foreground/40" />
            <text x={x} y={BAR_MPG_Y + BAR_HEIGHT + 16} textAnchor="middle" fontSize="9" className="fill-muted-foreground num-tabular">
              {t}
            </text>
          </g>
        );
      })}

      {/* L/100km bar — lower is better, fills right→left to emphasize the inverse */}
      <text x={VIEW_W - PAD_R} y={BAR_L100_Y - 8} fontSize="11" fontWeight="600" textAnchor="end" className="fill-metric-deep dark:fill-metric uppercase tracking-wide">
        ← L/100km — lower is better
      </text>
      <rect
        x={PAD_L}
        y={BAR_L100_Y}
        width={BAR_W}
        height={BAR_HEIGHT}
        rx={6}
        className="fill-metric/10 stroke-metric/30"
        strokeWidth={1}
      />
      <motion.rect
        y={BAR_L100_Y}
        height={BAR_HEIGHT}
        rx={6}
        fill="hsl(174 72% 40%)"
        initial={false}
        animate={{
          x: Number.isFinite(l100Fill) ? PAD_L + BAR_W - l100Fill * BAR_W : PAD_L + BAR_W,
          width: Number.isFinite(l100Fill) ? l100Fill * BAR_W : 0,
        }}
        transition={{ type: "spring", stiffness: 120, damping: 22 }}
      />
      <text x={PAD_L + BAR_W - 8} y={BAR_L100_Y + BAR_HEIGHT / 2 + 5} textAnchor="end" fontSize="14" fontWeight="700" className="fill-foreground num-tabular">
        {Number.isFinite(l100Value) ? `${formatValue(l100Value)} L/100km` : "— L/100km"}
      </text>
      {/* tick labels along L/100km axis */}
      {[4, 8, 12, 16, 20, 24].map((t) => {
        const x = PAD_L + BAR_W - (t / L100_MAX) * BAR_W;
        return (
          <g key={`l100-${t}`}>
            <line x1={x} x2={x} y1={BAR_L100_Y + BAR_HEIGHT} y2={BAR_L100_Y + BAR_HEIGHT + 5} className="stroke-foreground/40" />
            <text x={x} y={BAR_L100_Y + BAR_HEIGHT + 16} textAnchor="middle" fontSize="9" className="fill-muted-foreground num-tabular">
              {t}
            </text>
          </g>
        );
      })}

      {/* Reference cars annotated on the mpg axis */}
      {REFERENCES.map((r, i) => {
        const x = PAD_L + (r.mpg / MPG_MAX) * BAR_W;
        const labelY = BAR_MPG_Y + BAR_HEIGHT + 36 + (i % 2) * 12;
        return (
          <g key={r.label}>
            <line x1={x} x2={x} y1={BAR_MPG_Y + BAR_HEIGHT + 18} y2={BAR_MPG_Y + BAR_HEIGHT + 28} className="stroke-foreground/30" strokeDasharray="2 2" />
            <text x={x} y={labelY} textAnchor="middle" fontSize="9" className="fill-muted-foreground">
              {r.label}
            </text>
          </g>
        );
      })}

      {/* Cost-per-100-mi callout */}
      <g transform={`translate(${VIEW_W / 2}, ${VIEW_H - 18})`}>
        <text textAnchor="middle" fontSize="13" className="fill-foreground num-tabular">
          {Number.isFinite(costPer100Mi)
            ? `~$${costPer100Mi.toFixed(2)} per 100 mi @ $${GAS_PRICE_PER_GAL_USD.toFixed(2)}/gal`
            : "— per 100 mi"}
        </text>
      </g>
    </VizFrame>
  );
}
