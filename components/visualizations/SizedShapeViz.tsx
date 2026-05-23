"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./VizFrame";
import { convert, getCategory, type CategoryId } from "@/lib/conversions";
import { formatValue } from "@/lib/format";

type SizedShapeCategoryId = "weight" | "area" | "energy" | "power";

type Props = {
  value: number;
  fromUnit: string;
  toUnit: string;
  categoryId: SizedShapeCategoryId;
};

type Config = {
  shape: "circle" | "square";
  baseSymbol: string;
  /** log10 of smallest / largest visually-distinguishable base-unit value. */
  logMin: number;
  logMax: number;
  /** Reference objects, ordered ascending by baseValue. */
  references: Array<{ baseValue: number; label: string }>;
  title: string;
};

const CONFIG: Record<SizedShapeCategoryId, Config> = {
  weight: {
    shape: "circle",
    baseSymbol: "kg",
    logMin: -3, // 1 g
    logMax: 4, // 10 tonnes
    references: [
      { baseValue: 0.001, label: "paperclip" },
      { baseValue: 0.18, label: "apple" },
      { baseValue: 4.5, label: "housecat" },
      { baseValue: 70, label: "adult" },
      { baseValue: 1500, label: "compact car" },
      { baseValue: 5500, label: "elephant" },
    ],
    title: "Weight",
  },
  area: {
    shape: "square",
    baseSymbol: "m²",
    logMin: -2, // 100 cm²
    logMax: 7, // 10 km²
    references: [
      { baseValue: 0.5, label: "doorframe" },
      { baseValue: 12, label: "small room" },
      { baseValue: 261, label: "tennis court" },
      { baseValue: 420, label: "basketball court" },
      { baseValue: 5350, label: "football field" },
      { baseValue: 10_000, label: "1 hectare" },
      { baseValue: 1_000_000, label: "1 km²" },
    ],
    title: "Area",
  },
  energy: {
    shape: "circle",
    baseSymbol: "J",
    logMin: 0, // 1 J
    logMax: 9, // 1 GJ
    references: [
      { baseValue: 100, label: "lit match" },
      { baseValue: 10_000, label: "AA battery" },
      { baseValue: 380_000, label: "banana (food)" },
      { baseValue: 3_600_000, label: "1 kWh" },
      { baseValue: 100_000_000, label: "10-gal gas tank" },
    ],
    title: "Energy",
  },
  power: {
    shape: "circle",
    baseSymbol: "W",
    logMin: 0, // 1 W
    logMax: 6, // 1 MW
    references: [
      { baseValue: 1, label: "phone idle" },
      { baseValue: 10, label: "LED bulb" },
      { baseValue: 100, label: "old bulb" },
      { baseValue: 1000, label: "microwave" },
      { baseValue: 7500, label: "home EV charger" },
      { baseValue: 250_000, label: "supercharger" },
    ],
    title: "Power",
  },
};

const VIEW_W = 600;
const VIEW_H = 380;

// Main shape geometry — sits in the upper 60% of the viz.
const SHAPE_CX = VIEW_W / 2;
const SHAPE_CY = 145;
const R_MIN = 18;
const R_MAX = 110;

// Reference-axis geometry — across the bottom.
const AXIS_Y = 320;
const AXIS_PAD = 50;
const AXIS_W = VIEW_W - 2 * AXIS_PAD;

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}
function logScale(baseValue: number, cfg: Config): number {
  // Returns t ∈ [0,1] for the given base value.
  if (!Number.isFinite(baseValue) || baseValue <= 0) return NaN;
  const lg = Math.log10(baseValue);
  return clamp((lg - cfg.logMin) / (cfg.logMax - cfg.logMin), 0, 1);
}
function shapeRadiusFor(t: number): number {
  if (!Number.isFinite(t)) return R_MIN;
  return R_MIN + t * (R_MAX - R_MIN);
}

function nearestReference(refs: Config["references"], baseValue: number) {
  if (!Number.isFinite(baseValue) || baseValue <= 0) return null;
  const lg = Math.log10(baseValue);
  let closest = refs[0];
  let bestDist = Math.abs(Math.log10(refs[0].baseValue) - lg);
  for (const r of refs) {
    const d = Math.abs(Math.log10(r.baseValue) - lg);
    if (d < bestDist) {
      bestDist = d;
      closest = r;
    }
  }
  return closest;
}

export function SizedShapeViz({ value, fromUnit, toUnit, categoryId }: Props) {
  const cfg = CONFIG[categoryId];
  const cat = getCategory(categoryId);
  if (cat.kind !== "linear") return null;

  const baseValue = Number.isFinite(value)
    ? value * cat.units[fromUnit].toBase
    : NaN;
  const toValue = Number.isFinite(value) ? convert(categoryId, value, fromUnit, toUnit) : NaN;

  const t = logScale(baseValue, cfg);
  const radius = shapeRadiusFor(t);

  const fromSymbol = cat.units[fromUnit]?.symbol ?? fromUnit;
  const toSymbol = cat.units[toUnit]?.symbol ?? toUnit;
  const nearest = nearestReference(cfg.references, baseValue);

  const description = Number.isFinite(value)
    ? `${formatValue(value)} ${fromSymbol} = ${formatValue(toValue)} ${toSymbol}. ${
        nearest ? `Roughly the ${cfg.title.toLowerCase()} of a ${nearest.label}.` : ""
      }`
    : `Enter a value to see the ${cfg.title.toLowerCase()} relative to common reference objects.`;

  // Imperial→metric gradient fill ID per render (Framer Motion needs a stable id, so use category).
  const gradId = `sized-grad-${categoryId}`;

  return (
    <VizFrame
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      title={cfg.title}
      description={description}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(38 92% 55%)" />
          <stop offset="100%" stopColor="hsl(174 72% 45%)" />
        </linearGradient>
      </defs>

      {/* Main shape */}
      {Number.isFinite(t) ? (
        cfg.shape === "circle" ? (
          <motion.circle
            cx={SHAPE_CX}
            cy={SHAPE_CY}
            initial={false}
            animate={{ r: radius }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            fill={`url(#${gradId})`}
            opacity={0.85}
          />
        ) : (
          <motion.rect
            initial={false}
            animate={{
              x: SHAPE_CX - radius,
              y: SHAPE_CY - radius,
              width: radius * 2,
              height: radius * 2,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            fill={`url(#${gradId})`}
            opacity={0.85}
            rx={4}
          />
        )
      ) : null}

      {/* Inside the shape: from + to readouts */}
      <g transform={`translate(${SHAPE_CX} ${SHAPE_CY})`} textAnchor="middle">
        <text y={-6} fontSize="20" fontWeight="700" className="fill-foreground num-tabular">
          {Number.isFinite(value) ? `${formatValue(value)} ${fromSymbol}` : `— ${fromSymbol}`}
        </text>
        <text y={16} fontSize="13" fontWeight="500" className="fill-foreground/80 num-tabular">
          {Number.isFinite(toValue) ? `${formatValue(toValue)} ${toSymbol}` : `— ${toSymbol}`}
        </text>
      </g>

      {/* "≈ a banana" annotation under the shape */}
      {nearest && Number.isFinite(t) ? (
        <text
          x={SHAPE_CX}
          y={SHAPE_CY + radius + 22}
          textAnchor="middle"
          fontSize="13"
          className="fill-muted-foreground"
        >
          ≈ a {nearest.label}
        </text>
      ) : null}

      {/* Reference axis */}
      <text
        x={VIEW_W / 2}
        y={AXIS_Y - 30}
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        className="fill-muted-foreground uppercase tracking-wide"
      >
        Reference scale (log)
      </text>
      <line
        x1={AXIS_PAD}
        x2={VIEW_W - AXIS_PAD}
        y1={AXIS_Y}
        y2={AXIS_Y}
        className="stroke-border"
        strokeWidth={1.5}
      />
      {cfg.references.map((r, i) => {
        const rt = logScale(r.baseValue, cfg);
        const x = AXIS_PAD + rt * AXIS_W;
        const isClosest = nearest?.label === r.label;
        return (
          <g key={i}>
            <line
              x1={x}
              x2={x}
              y1={AXIS_Y - 6}
              y2={AXIS_Y + 6}
              className={isClosest ? "stroke-foreground" : "stroke-foreground/40"}
              strokeWidth={isClosest ? 2 : 1}
            />
            <text
              x={x}
              y={AXIS_Y + 22}
              textAnchor="middle"
              fontSize="10"
              className={isClosest ? "fill-foreground font-semibold" : "fill-muted-foreground"}
            >
              {r.label}
            </text>
            <text
              x={x}
              y={AXIS_Y + 36}
              textAnchor="middle"
              fontSize="9"
              className="fill-muted-foreground num-tabular"
            >
              {formatBaseShort(r.baseValue, cfg.baseSymbol)}
            </text>
          </g>
        );
      })}

      {/* User value marker on the axis */}
      {Number.isFinite(t) ? (
        <motion.g
          initial={false}
          animate={{ x: AXIS_PAD + t * AXIS_W }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <polygon
            points={`0,${AXIS_Y - 12} 5,${AXIS_Y - 4} -5,${AXIS_Y - 4}`}
            fill="hsl(0 75% 45%)"
          />
        </motion.g>
      ) : null}
    </VizFrame>
  );
}

function formatBaseShort(v: number, sym: string): string {
  // Compact display for the reference axis ticks.
  if (v >= 1e9) return `${(v / 1e9).toFixed(0)} G${sym}`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(0)} M${sym}`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(0)} k${sym}`;
  if (v >= 1) return `${v.toFixed(v < 10 ? 1 : 0)} ${sym}`;
  if (v >= 0.001) return `${(v * 1000).toFixed(0)} m${sym}`;
  return `${v} ${sym}`;
}
