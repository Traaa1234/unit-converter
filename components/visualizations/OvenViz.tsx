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

const VIEW = 500;
const CX = VIEW / 2;
const CY = VIEW / 2;
const R_F = 200;
const R_C = 155;
const R_GAS = 110;
const R_TICK = 215;
const NEEDLE_LEN = 195;

// Sweep: 270°, with the 90° gap at the bottom (oven-dial style).
//  - "Off" is at 135° in SVG coords (bottom-left)
//  - Goes clockwise through 180°→270°→360° to end at 45° (bottom-right)
const SWEEP_DEG = 270;
const START_ANGLE_DEG = 135;
const F_MIN = 200;
const F_MAX = 500;

function fToAngleDeg(f: number): number {
  const t = clamp01((f - F_MIN) / (F_MAX - F_MIN));
  return START_ANGLE_DEG + t * SWEEP_DEG;
}
function clamp01(n: number) {
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : NaN;
}
function polar(angleDeg: number, r: number) {
  const a = (angleDeg * Math.PI) / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
}

/** Build a >180° arc path between two angles. */
function arcPathFromTo(startDeg: number, endDeg: number, r: number): string {
  const s = polar(startDeg, r);
  const e = polar(endDeg, r);
  const sweepSpan = ((endDeg - startDeg + 360) % 360) || 360;
  const largeArc = sweepSpan > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
}

export function OvenViz({ value, fromUnit, toUnit }: Props) {
  const cat = getCategory("cooking_temp");
  if (cat.kind !== "lookup") return null;

  // Convert user value into F so we can place the needle on the F axis.
  const fValue = Number.isFinite(value)
    ? fromUnit === "f"
      ? value
      : convert("cooking_temp", value, fromUnit, "f")
    : NaN;

  const cValue = Number.isFinite(value)
    ? fromUnit === "c"
      ? value
      : convert("cooking_temp", value, fromUnit, "c")
    : NaN;
  const gasValue = Number.isFinite(value)
    ? fromUnit === "gas"
      ? value
      : convert("cooking_temp", value, fromUnit, "gas")
    : NaN;

  const needleAngle = Number.isFinite(fValue) ? fToAngleDeg(fValue) : START_ANGLE_DEG;
  const rows = cat.table;
  const toValueDisplay =
    fromUnit !== toUnit && Number.isFinite(value)
      ? convert("cooking_temp", value, fromUnit, toUnit)
      : NaN;

  return (
    <VizFrame
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      title="Oven temperature dial"
      description={
        Number.isFinite(value)
          ? `${formatValue(fValue)}°F · ${formatValue(cValue)}°C · gas ${formatValue(gasValue)}.`
          : "Enter an oven temperature to see it on the F / C / gas-mark dial."
      }
    >
      {/* Three concentric rails, each only spanning the 270° sweep */}
      <path d={arcPathFromTo(START_ANGLE_DEG, START_ANGLE_DEG + SWEEP_DEG, R_F)} className="stroke-imperial/30 fill-none" strokeWidth={3} />
      <path d={arcPathFromTo(START_ANGLE_DEG, START_ANGLE_DEG + SWEEP_DEG, R_C)} className="stroke-metric/30 fill-none" strokeWidth={3} />
      <path d={arcPathFromTo(START_ANGLE_DEG, START_ANGLE_DEG + SWEEP_DEG, R_GAS)} className="stroke-foreground/25 fill-none" strokeWidth={3} />

      {/* Ticks + labels at every table row */}
      {rows.map((row, i) => {
        const angle = fToAngleDeg(row.f);
        if (angle < START_ANGLE_DEG - 0.01 || angle > START_ANGLE_DEG + SWEEP_DEG + 0.01) return null;
        // F outer tick + label
        const fOuter = polar(angle, R_F + 7);
        const fInner = polar(angle, R_F - 7);
        const fLabel = polar(angle, R_TICK);
        // C middle tick + label
        const cOuter = polar(angle, R_C + 7);
        const cInner = polar(angle, R_C - 7);
        // Gas inner tick + label
        const gOuter = polar(angle, R_GAS + 7);
        const gInner = polar(angle, R_GAS - 7);
        const isGas4 = row.gas === 4;
        return (
          <g key={`row-${i}`}>
            <line x1={fOuter.x} y1={fOuter.y} x2={fInner.x} y2={fInner.y} className="stroke-imperial-deep dark:stroke-imperial" strokeWidth={isGas4 ? 3 : 1.5} />
            <text x={fLabel.x} y={fLabel.y + 4} textAnchor="middle" fontSize="11" fontWeight={isGas4 ? 700 : 600} className="fill-imperial-deep dark:fill-imperial num-tabular">
              {row.f}°F
            </text>
            <line x1={cOuter.x} y1={cOuter.y} x2={cInner.x} y2={cInner.y} className="stroke-metric-deep dark:stroke-metric" strokeWidth={isGas4 ? 3 : 1.5} />
            <text x={(cOuter.x + cInner.x) / 2} y={(cOuter.y + cInner.y) / 2 - 8} textAnchor="middle" fontSize="9" className="fill-metric-deep dark:fill-metric num-tabular">
              {row.c}°
            </text>
            <line x1={gOuter.x} y1={gOuter.y} x2={gInner.x} y2={gInner.y} className="stroke-foreground/70" strokeWidth={isGas4 ? 3 : 1.5} />
            <text x={(gOuter.x + gInner.x) / 2} y={(gOuter.y + gInner.y) / 2 + 4} textAnchor="middle" fontSize="9" className="fill-foreground/75 num-tabular">
              {fmtGas(row.gas)}
            </text>
          </g>
        );
      })}

      {/* Highlight gas-4 baseline (350°F / 180°C) — the universal baking default */}
      {(() => {
        const angle = fToAngleDeg(350);
        const tick = polar(angle, R_F + 22);
        const tip = polar(angle, R_F + 9);
        return (
          <g>
            <line x1={tip.x} y1={tip.y} x2={tick.x} y2={tick.y} className="stroke-foreground/60" strokeWidth={1.5} />
            <text x={tick.x} y={tick.y - 4} textAnchor="middle" fontSize="10" className="fill-muted-foreground">
              baking default
            </text>
          </g>
        );
      })()}

      {/* Needle */}
      <motion.g
        initial={false}
        animate={{ rotate: needleAngle - 90 }}
        transition={{ type: "spring", stiffness: 110, damping: 18 }}
        style={{ transformOrigin: `${CX}px ${CY}px`, transformBox: "view-box" }}
      >
        <line
          x1={CX}
          y1={CY}
          x2={CX}
          y2={CY - NEEDLE_LEN}
          stroke="hsl(0 75% 45%)"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={CX} cy={CY - NEEDLE_LEN + 4} r={6} fill="hsl(0 75% 45%)" />
      </motion.g>

      {/* Hub + center readout */}
      <circle cx={CX} cy={CY} r={48} className="fill-card stroke-border" strokeWidth={1.5} />
      <circle cx={CX} cy={CY} r={10} className="fill-foreground" />
      <text x={CX} y={CY + 24} textAnchor="middle" fontSize="14" fontWeight="700" className="fill-foreground num-tabular">
        {Number.isFinite(value) ? `${formatValue(value)} ${fromUnit === "gas" ? "gas" : `°${fromUnit.toUpperCase()}`}` : "—"}
      </text>
      <text x={CX} y={CY + 42} textAnchor="middle" fontSize="11" className="fill-muted-foreground num-tabular">
        {Number.isFinite(toValueDisplay) ? `${formatValue(toValueDisplay)} ${toUnit === "gas" ? "gas" : `°${toUnit.toUpperCase()}`}` : ""}
      </text>
    </VizFrame>
  );
}

function fmtGas(n: number): string {
  if (n === 0.25) return "¼";
  if (n === 0.5) return "½";
  return `${n}`;
}
