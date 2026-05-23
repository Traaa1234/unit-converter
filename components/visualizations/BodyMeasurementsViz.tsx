"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./VizFrame";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  convert,
  computeBMI,
  bmiCategory,
  type BmiCategory,
} from "@/lib/conversions";
import { formatValue, parseUserNumber, formatHeightFeetInches } from "@/lib/format";

type Props = {
  value: number;
  fromUnit: string;
  toUnit: string;
};

// --------- Silhouette viz (SVG) ---------
const VIEW_W = 600;
const VIEW_H = 380;
const FEET_Y = 340;
const TOP_LIMIT_Y = 30;
const MAX_HEIGHT_CM = 220;
const PX_PER_CM = (FEET_Y - TOP_LIMIT_Y) / MAX_HEIGHT_CM;

function heightCmToTopY(cm: number): number {
  if (!Number.isFinite(cm)) return FEET_Y;
  const clamped = Math.max(0, Math.min(MAX_HEIGHT_CM, cm));
  return FEET_Y - clamped * PX_PER_CM;
}

// Returns SVG path coordinates for a stick-figure silhouette scaled to fit
// between topY and FEET_Y.
function silhouettePath(topY: number, cx: number): string {
  const totalH = FEET_Y - topY;
  if (totalH <= 0) return "";
  const headR = totalH * 0.075;
  const headCY = topY + headR;
  const neckY = headCY + headR;
  const shoulderY = neckY + totalH * 0.04;
  const shoulderHalf = totalH * 0.11;
  const waistY = topY + totalH * 0.52;
  const hipHalf = totalH * 0.09;
  const kneeY = topY + totalH * 0.78;
  const legHalf = totalH * 0.04;
  return `
    M ${cx - shoulderHalf} ${shoulderY}
    Q ${cx - shoulderHalf - 4} ${(shoulderY + waistY) / 2} ${cx - hipHalf} ${waistY}
    L ${cx - legHalf - 4} ${kneeY}
    L ${cx - legHalf - 5} ${FEET_Y}
    L ${cx + legHalf + 5} ${FEET_Y}
    L ${cx + legHalf + 4} ${kneeY}
    L ${cx + hipHalf} ${waistY}
    Q ${cx + shoulderHalf + 4} ${(shoulderY + waistY) / 2} ${cx + shoulderHalf} ${shoulderY}
    Z
  `
    .replace(/\s+/g, " ")
    .trim() + ` M ${cx} ${headCY} m ${-headR} 0 a ${headR} ${headR} 0 1 0 ${headR * 2} 0 a ${headR} ${headR} 0 1 0 ${-headR * 2} 0 Z`;
}

function SilhouetteViz({ value, fromUnit, toUnit }: Props) {
  const heightCm = Number.isFinite(value)
    ? fromUnit === "cm"
      ? value
      : convert("height", value, fromUnit, "cm")
    : NaN;

  const topY = heightCmToTopY(heightCm);
  const cx = VIEW_W / 2;

  // Convert into to-unit for display.
  const toValue = Number.isFinite(value)
    ? convert("height", value, fromUnit, toUnit)
    : NaN;

  // Ruler ticks
  const inTicks: number[] = [];
  for (let i = 0; i <= 84; i += 6) inTicks.push(i); // 0..84 in steps of 6 in = ½ ft
  const cmTicks: number[] = [];
  for (let c = 0; c <= MAX_HEIGHT_CM; c += 10) cmTicks.push(c);

  const ftInLabel = Number.isFinite(heightCm) ? formatHeightFeetInches(heightCm) : "—";

  return (
    <VizFrame
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      title="Height — silhouette with dual rulers"
      description={
        Number.isFinite(heightCm)
          ? `${formatValue(value)} ${fromUnit} (${formatValue(toValue)} ${toUnit}, ${ftInLabel}).`
          : "Enter a height to see a silhouette and dual ft/in + cm rulers."
      }
    >
      {/* Ground line */}
      <line x1={120} x2={VIEW_W - 120} y1={FEET_Y} y2={FEET_Y} className="stroke-foreground/40" strokeWidth={1.5} />

      {/* Left (imperial) ruler */}
      <line x1={180} x2={180} y1={TOP_LIMIT_Y} y2={FEET_Y} className="stroke-imperial/40" strokeWidth={1.5} />
      <text x={180} y={TOP_LIMIT_Y - 8} textAnchor="middle" fontSize="11" fontWeight="600" className="fill-imperial-deep dark:fill-imperial uppercase tracking-wide">
        ft′ in″
      </text>
      {inTicks.map((inches) => {
        const cm = inches * 2.54;
        const y = FEET_Y - cm * PX_PER_CM;
        if (y < TOP_LIMIT_Y - 1) return null;
        const isMajor = inches % 12 === 0;
        return (
          <g key={`in-${inches}`}>
            <line
              x1={180}
              x2={180 - (isMajor ? 12 : 6)}
              y1={y}
              y2={y}
              className={isMajor ? "stroke-imperial-deep dark:stroke-imperial" : "stroke-imperial/60"}
              strokeWidth={isMajor ? 2 : 1}
            />
            {isMajor ? (
              <text
                x={180 - 18}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fontWeight="600"
                className="fill-imperial-deep dark:fill-imperial num-tabular"
              >
                {inches / 12}′
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Right (metric) ruler */}
      <line x1={VIEW_W - 180} x2={VIEW_W - 180} y1={TOP_LIMIT_Y} y2={FEET_Y} className="stroke-metric/40" strokeWidth={1.5} />
      <text x={VIEW_W - 180} y={TOP_LIMIT_Y - 8} textAnchor="middle" fontSize="11" fontWeight="600" className="fill-metric-deep dark:fill-metric uppercase tracking-wide">
        cm
      </text>
      {cmTicks.map((cm) => {
        const y = FEET_Y - cm * PX_PER_CM;
        const isMajor = cm % 50 === 0;
        return (
          <g key={`cm-${cm}`}>
            <line
              x1={VIEW_W - 180}
              x2={VIEW_W - 180 + (isMajor ? 12 : 6)}
              y1={y}
              y2={y}
              className={isMajor ? "stroke-metric-deep dark:stroke-metric" : "stroke-metric/60"}
              strokeWidth={isMajor ? 2 : 1}
            />
            {isMajor ? (
              <text
                x={VIEW_W - 180 + 18}
                y={y + 4}
                fontSize="10"
                fontWeight="600"
                className="fill-metric-deep dark:fill-metric num-tabular"
              >
                {cm}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Silhouette */}
      <motion.path
        initial={false}
        animate={{ d: Number.isFinite(heightCm) ? silhouettePath(topY, cx) : silhouettePath(FEET_Y - 1, cx) }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        fill="hsl(220 18% 35%)"
        className="dark:fill-foreground/80"
      />

      {/* Horizontal "you" line at top of silhouette */}
      {Number.isFinite(heightCm) ? (
        <motion.line
          x1={170}
          x2={VIEW_W - 170}
          stroke="hsl(0 75% 45%)"
          strokeWidth={1.5}
          strokeDasharray="5 3"
          initial={false}
          animate={{ y1: topY, y2: topY }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        />
      ) : null}

      {/* Readout below */}
      <text x={cx} y={VIEW_H - 12} textAnchor="middle" fontSize="14" fontWeight="700" className="fill-foreground num-tabular">
        {Number.isFinite(heightCm)
          ? `${formatValue(value)} ${fromUnit} · ${ftInLabel} · ${formatValue(heightCm)} cm`
          : "—"}
      </text>
    </VizFrame>
  );
}

// --------- BMI panel (HTML) ---------
const BMI_MIN = 12;
const BMI_MAX = 45;
const BMI_BANDS: Array<{ from: number; to: number; cat: BmiCategory; color: string; label: string }> = [
  { from: 12, to: 18.5, cat: "underweight", color: "hsl(206 70% 60%)", label: "under" },
  { from: 18.5, to: 25, cat: "normal", color: "hsl(155 60% 45%)", label: "normal" },
  { from: 25, to: 30, cat: "overweight", color: "hsl(38 92% 55%)", label: "over" },
  { from: 30, to: 45, cat: "obese", color: "hsl(0 75% 55%)", label: "obese" },
];

function BMIPanel({
  heightValue,
  heightUnit,
}: {
  heightValue: number;
  heightUnit: string;
}) {
  const [weightText, setWeightText] = React.useState("");
  const [weightUnit, setWeightUnit] = React.useState<"kg" | "lb">("kg");

  const heightCm = Number.isFinite(heightValue)
    ? heightUnit === "cm"
      ? heightValue
      : convert("height", heightValue, heightUnit, "cm")
    : NaN;
  const weightNum = parseUserNumber(weightText);
  const weightKg =
    weightNum !== null && Number.isFinite(weightNum)
      ? weightUnit === "kg"
        ? weightNum
        : weightNum * 0.45359237
      : NaN;

  const bmi = computeBMI(heightCm, weightKg);
  const cat = bmiCategory(bmi);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            BMI calculator
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Uses the height you entered above and the weight you type here.
          </p>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2 sm:w-[260px]">
          <Input
            inputMode="decimal"
            value={weightText}
            onChange={(e) => setWeightText(e.target.value)}
            placeholder="Weight"
            aria-label="Weight"
            className="h-10"
          />
          <Select value={weightUnit} onValueChange={(v) => setWeightUnit(v as "kg" | "lb")}>
            <SelectTrigger className="w-[5.5rem]" aria-label="Weight unit">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="kg">kg</SelectItem>
              <SelectItem value="lb">lb</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <BMIGauge bmi={bmi} category={cat} />
    </div>
  );
}

function BMIGauge({ bmi, category }: { bmi: number; category: BmiCategory | null }) {
  const hasBmi = Number.isFinite(bmi);
  const t = hasBmi ? Math.min(1, Math.max(0, (bmi - BMI_MIN) / (BMI_MAX - BMI_MIN))) : NaN;

  return (
    <div className="mt-3">
      {/* Color bands */}
      <div className="relative h-7 w-full overflow-hidden rounded-md border border-border">
        {BMI_BANDS.map((b) => {
          const left = ((b.from - BMI_MIN) / (BMI_MAX - BMI_MIN)) * 100;
          const width = ((b.to - b.from) / (BMI_MAX - BMI_MIN)) * 100;
          return (
            <div
              key={b.cat}
              className="absolute top-0 h-full"
              style={{ left: `${left}%`, width: `${width}%`, background: b.color, opacity: 0.85 }}
            />
          );
        })}
        {/* Pointer */}
        {hasBmi ? (
          <motion.div
            className="absolute top-0 h-full w-0.5 bg-foreground"
            initial={false}
            animate={{ left: `${t * 100}%` }}
            transition={{ type: "spring", stiffness: 150, damping: 22 }}
          />
        ) : null}
      </div>
      {/* Tick labels */}
      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground num-tabular">
        <span>{BMI_MIN}</span>
        <span>18.5</span>
        <span>25</span>
        <span>30</span>
        <span>{BMI_MAX}</span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div className="text-sm text-foreground/85 num-tabular">
          {hasBmi ? `BMI ${bmi.toFixed(1)}` : "BMI —"}
        </div>
        <div
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-semibold capitalize",
            category === "normal" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
            category === "underweight" && "bg-blue-500/15 text-blue-700 dark:text-blue-300",
            category === "overweight" && "bg-amber-500/15 text-amber-700 dark:text-amber-300",
            category === "obese" && "bg-red-500/15 text-red-700 dark:text-red-300",
            !category && "bg-muted text-muted-foreground",
          )}
        >
          {category ?? "—"}
        </div>
      </div>
    </div>
  );
}

export function BodyMeasurementsViz({ value, fromUnit, toUnit }: Props) {
  return (
    <div className="space-y-3">
      <SilhouetteViz value={value} fromUnit={fromUnit} toUnit={toUnit} />
      <BMIPanel heightValue={value} heightUnit={fromUnit} />
    </div>
  );
}
