"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./VizFrame";
import { convert, getCategory } from "@/lib/conversions";
import { formatValue } from "@/lib/format";

type Props = {
  value: number;
  fromUnit: string;
  toUnit: string;
};

/**
 * Reference objects, ordered ascending by their length in meters.
 * The viz picks a visualMax that lets at least a few of these fit alongside
 * the user's value.
 */
const REFERENCES: Array<{ baseValue: number; label: string }> = [
  { baseValue: 0.025, label: "1 inch" },
  { baseValue: 0.3048, label: "1 foot" },
  { baseValue: 1, label: "1 m" },
  { baseValue: 1.8, label: "6 ft person" },
  { baseValue: 7.62, label: "tennis serve box" },
  { baseValue: 28.65, label: "basketball court" },
  { baseValue: 91.44, label: "football field" },
  { baseValue: 330, label: "Eiffel Tower" },
  { baseValue: 1609.344, label: "1 mile" },
  { baseValue: 42_195, label: "marathon" },
  { baseValue: 100_000, label: "100 km" },
];

const VIEW_W = 600;
const VIEW_H = 320;
const PAD_L = 50;
const PAD_R = 50;
const BAR_W = VIEW_W - PAD_L - PAD_R;
const BAR_FROM_Y = 90;
const BAR_TO_Y = 170;
const BAR_HEIGHT = 36;

function pickVisualMax(baseValue: number): number {
  // Choose a visual max that is ~1.2× the user value but at least the
  // smallest interesting reference object on either side.
  const valueOrSeed = Number.isFinite(baseValue) && baseValue > 0 ? baseValue : 2;
  const target = valueOrSeed * 1.5;
  // Snap to a nearest "nice" reference value if there is one close.
  const niceMaxes = [
    0.3, 1, 2, 5, 10, 30, 100, 300, 1000, 3000, 10_000, 30_000, 100_000, 300_000,
  ];
  for (const m of niceMaxes) if (m >= target) return m;
  return niceMaxes[niceMaxes.length - 1];
}

export function LengthViz({ value, fromUnit, toUnit }: Props) {
  const cat = getCategory("length");
  if (cat.kind !== "linear") return null;
  const baseValue = Number.isFinite(value) && cat.units[fromUnit]
    ? value * cat.units[fromUnit].toBase
    : NaN;
  const toValue = Number.isFinite(value) ? convert("length", value, fromUnit, toUnit) : NaN;
  const visualMax = pickVisualMax(baseValue);
  const fillRatio = Number.isFinite(baseValue)
    ? Math.min(1, Math.max(0, baseValue / visualMax))
    : NaN;

  const fromSymbol = cat.units[fromUnit]?.symbol ?? fromUnit;
  const toSymbol = cat.units[toUnit]?.symbol ?? toUnit;

  // References that fit on this axis (≤ visualMax * 1.0)
  const visibleRefs = REFERENCES.filter((r) => r.baseValue <= visualMax * 1.02);

  const description = Number.isFinite(value)
    ? `${formatValue(value)} ${fromSymbol} = ${formatValue(toValue)} ${toSymbol}. Bar scaled to ${visualMax} m.`
    : `Enter a length to see it scaled against familiar distances.`;

  return (
    <VizFrame viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} title="Length comparison" description={description}>
      {/* From bar (imperial / amber) */}
      <text x={PAD_L} y={BAR_FROM_Y - 8} fontSize="11" fontWeight="600" className="fill-imperial-deep dark:fill-imperial uppercase tracking-wide">
        {fromSymbol}
      </text>
      <rect
        x={PAD_L}
        y={BAR_FROM_Y}
        width={BAR_W}
        height={BAR_HEIGHT}
        rx={6}
        className="fill-imperial/10 stroke-imperial/30"
        strokeWidth={1}
      />
      <motion.rect
        x={PAD_L}
        y={BAR_FROM_Y}
        height={BAR_HEIGHT}
        rx={6}
        fill="hsl(38 92% 50%)"
        initial={false}
        animate={{ width: Number.isFinite(fillRatio) ? fillRatio * BAR_W : 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 22 }}
      />
      <text
        x={PAD_L + 8}
        y={BAR_FROM_Y + BAR_HEIGHT / 2 + 5}
        fontSize="14"
        fontWeight="700"
        className="fill-foreground num-tabular"
      >
        {Number.isFinite(value) ? `${formatValue(value)} ${fromSymbol}` : `— ${fromSymbol}`}
      </text>

      {/* To bar (metric / teal) */}
      <text x={PAD_L} y={BAR_TO_Y - 8} fontSize="11" fontWeight="600" className="fill-metric-deep dark:fill-metric uppercase tracking-wide">
        {toSymbol}
      </text>
      <rect
        x={PAD_L}
        y={BAR_TO_Y}
        width={BAR_W}
        height={BAR_HEIGHT}
        rx={6}
        className="fill-metric/10 stroke-metric/30"
        strokeWidth={1}
      />
      <motion.rect
        x={PAD_L}
        y={BAR_TO_Y}
        height={BAR_HEIGHT}
        rx={6}
        fill="hsl(174 72% 40%)"
        initial={false}
        animate={{ width: Number.isFinite(fillRatio) ? fillRatio * BAR_W : 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 22 }}
      />
      <text
        x={PAD_L + 8}
        y={BAR_TO_Y + BAR_HEIGHT / 2 + 5}
        fontSize="14"
        fontWeight="700"
        className="fill-foreground num-tabular"
      >
        {Number.isFinite(toValue) ? `${formatValue(toValue)} ${toSymbol}` : `— ${toSymbol}`}
      </text>

      {/* Reference markers along a shared axis below */}
      <text
        x={VIEW_W / 2}
        y={245}
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        className="fill-muted-foreground uppercase tracking-wide"
      >
        Reference distances (visual scale 0 — {visualMax} m)
      </text>
      <line
        x1={PAD_L}
        x2={PAD_L + BAR_W}
        y1={265}
        y2={265}
        className="stroke-border"
        strokeWidth={1.5}
      />
      {visibleRefs.map((r, i) => {
        const t = r.baseValue / visualMax;
        const x = PAD_L + t * BAR_W;
        // alternate label height to avoid overlap
        const labelY = 280 + (i % 2) * 16;
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={258} y2={272} className="stroke-foreground/40" strokeWidth={1} />
            <text x={x} y={labelY} textAnchor="middle" fontSize="9" className="fill-muted-foreground">
              {r.label}
            </text>
          </g>
        );
      })}

      {/* User value marker on the axis */}
      {Number.isFinite(fillRatio) ? (
        <motion.g
          initial={false}
          animate={{ x: PAD_L + fillRatio * BAR_W }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <polygon points={`0,253 6,265 -6,265`} fill="hsl(0 75% 45%)" />
        </motion.g>
      ) : null}
    </VizFrame>
  );
}
