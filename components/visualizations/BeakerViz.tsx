"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./VizFrame";
import { convert, getCategory, type CategoryId } from "@/lib/conversions";
import { formatValue } from "@/lib/format";

type BeakerCategoryId = "volume_liquid" | "volume_cooking";

type Props = {
  value: number;
  fromUnit: string;
  toUnit: string;
  categoryId: BeakerCategoryId;
};

const CONFIG: Record<
  BeakerCategoryId,
  {
    /** Visible top of the beaker in base units. */
    baseMax: number;
    baseSymbol: string;
    /** Per-unit tick step. */
    units: Record<string, { step: number; majorEvery: number }>;
    references: Array<{ baseValue: number; label: string }>;
    title: string;
  }
> = {
  volume_liquid: {
    baseMax: 4, // 4 L ≈ 1 US gal + some headroom
    baseSymbol: "L",
    units: {
      fl_oz_us: { step: 4, majorEvery: 2 }, // ~32 fl oz
      cup_us: { step: 1, majorEvery: 1 }, // 17 cups
      pint_us: { step: 0.5, majorEvery: 2 },
      quart_us: { step: 0.25, majorEvery: 2 },
      gallon_us: { step: 0.1, majorEvery: 2 },
      gallon_uk: { step: 0.1, majorEvery: 2 },
      ml: { step: 250, majorEvery: 2 },
      L: { step: 0.25, majorEvery: 2 },
    },
    references: [
      { baseValue: 0.044, label: "shot" }, // 44 ml
      { baseValue: 0.355, label: "soda can" }, // 12 fl oz
      { baseValue: 0.5, label: "water bottle" },
      { baseValue: 1, label: "1 L" },
      { baseValue: 3.785411784, label: "US gallon" },
    ],
    title: "Liquid volume",
  },
  volume_cooking: {
    baseMax: 60, // 60 ml ≈ 4 tbsp
    baseSymbol: "ml",
    units: {
      tsp_us: { step: 1, majorEvery: 2 },
      tbsp_us: { step: 0.5, majorEvery: 2 },
      ml: { step: 5, majorEvery: 2 },
    },
    references: [
      { baseValue: 5, label: "tsp" },
      { baseValue: 15, label: "tbsp" },
      { baseValue: 30, label: "shot (1 fl oz)" },
      { baseValue: 50, label: "espresso double" },
    ],
    title: "Cooking volume",
  },
};

const VIEW_W = 600;
const VIEW_H = 400;
const BK_X = 220;
const BK_W = 160;
const BK_TOP = 50;
const BK_BOTTOM = 340;
const BK_HEIGHT = BK_BOTTOM - BK_TOP;

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

export function BeakerViz({ value, fromUnit, toUnit, categoryId }: Props) {
  const cfg = CONFIG[categoryId];
  const cat = getCategory(categoryId);
  if (cat.kind !== "linear") return null;

  const baseValue =
    Number.isFinite(value) && cat.units[fromUnit]
      ? value * cat.units[fromUnit].toBase
      : NaN;
  const fillRatio = Number.isFinite(baseValue)
    ? clamp01(baseValue / cfg.baseMax)
    : NaN;
  const liquidTopY = Number.isFinite(fillRatio)
    ? BK_BOTTOM - fillRatio * BK_HEIGHT
    : BK_BOTTOM;

  const toValue = Number.isFinite(value)
    ? convert(categoryId, value, fromUnit, toUnit)
    : NaN;

  const fromSymbol = cat.units[fromUnit]?.symbol ?? fromUnit;
  const toSymbol = cat.units[toUnit]?.symbol ?? toUnit;

  const description = Number.isFinite(value)
    ? `${formatValue(value)} ${fromSymbol} equals ${formatValue(toValue)} ${toSymbol}. Beaker is calibrated up to ${cfg.baseMax} ${cfg.baseSymbol}.`
    : `Enter a volume to fill the beaker.`;

  // Build left- and right-side tick arrays for from-/to-unit respectively.
  const leftTicks = generateTicks(cat, fromUnit, cfg);
  const rightTicks = generateTicks(cat, toUnit, cfg);

  return (
    <VizFrame viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} title={cfg.title} description={description}>
      {/* Beaker outline */}
      <g>
        {/* Glass shape: top rim, sides, rounded bottom */}
        <path
          d={`
            M ${BK_X} ${BK_TOP}
            L ${BK_X + BK_W} ${BK_TOP}
            L ${BK_X + BK_W} ${BK_BOTTOM}
            Q ${BK_X + BK_W} ${BK_BOTTOM + 18} ${BK_X + BK_W - 20} ${BK_BOTTOM + 18}
            L ${BK_X + 20} ${BK_BOTTOM + 18}
            Q ${BK_X} ${BK_BOTTOM + 18} ${BK_X} ${BK_BOTTOM}
            Z
          `}
          className="fill-card stroke-border"
          strokeWidth={2}
        />
        {/* Lip */}
        <line
          x1={BK_X - 6}
          y1={BK_TOP}
          x2={BK_X + BK_W + 6}
          y2={BK_TOP}
          className="stroke-border"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>

      {/* Liquid fill — clipped to the beaker shape */}
      <defs>
        <clipPath id={`beaker-clip-${categoryId}`}>
          <path
            d={`
              M ${BK_X + 2} ${BK_TOP + 2}
              L ${BK_X + BK_W - 2} ${BK_TOP + 2}
              L ${BK_X + BK_W - 2} ${BK_BOTTOM}
              Q ${BK_X + BK_W - 2} ${BK_BOTTOM + 16} ${BK_X + BK_W - 20} ${BK_BOTTOM + 16}
              L ${BK_X + 20} ${BK_BOTTOM + 16}
              Q ${BK_X + 2} ${BK_BOTTOM + 16} ${BK_X + 2} ${BK_BOTTOM}
              Z
            `}
          />
        </clipPath>
        <linearGradient id={`beaker-fill-${categoryId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(174 72% 45%)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="hsl(174 72% 35%)" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#beaker-clip-${categoryId})`}>
        <motion.rect
          x={BK_X}
          width={BK_W}
          fill={`url(#beaker-fill-${categoryId})`}
          initial={false}
          animate={{
            y: liquidTopY,
            height: BK_BOTTOM + 18 - liquidTopY,
          }}
          transition={{ type: "spring", stiffness: 110, damping: 18 }}
        />
        {/* Surface meniscus highlight */}
        {Number.isFinite(fillRatio) && fillRatio > 0 ? (
          <motion.line
            x1={BK_X}
            x2={BK_X + BK_W}
            stroke="hsl(174 72% 80%)"
            strokeWidth={2}
            initial={false}
            animate={{ y1: liquidTopY, y2: liquidTopY }}
            transition={{ type: "spring", stiffness: 110, damping: 18 }}
          />
        ) : null}
      </g>

      {/* Reference horizontal lines */}
      {cfg.references.map((r, i) => {
        const rt = clamp01(r.baseValue / cfg.baseMax);
        if (rt > 1) return null;
        const y = BK_BOTTOM - rt * BK_HEIGHT;
        return (
          <g key={`ref-${i}`}>
            <line
              x1={BK_X - 50}
              x2={BK_X + BK_W + 50}
              y1={y}
              y2={y}
              className="stroke-foreground/25"
              strokeDasharray="3 4"
              strokeWidth={1}
            />
            <text
              x={BK_X + BK_W + 56}
              y={y + 4}
              fontSize="10"
              className="fill-muted-foreground"
            >
              {r.label}
            </text>
          </g>
        );
      })}

      {/* Left ticks (from unit, imperial tone) */}
      {leftTicks.map((t, i) => {
        const rt = clamp01(t.baseValue / cfg.baseMax);
        if (rt > 1) return null;
        const y = BK_BOTTOM - rt * BK_HEIGHT;
        return (
          <g key={`L-${i}`}>
            <line
              x1={BK_X - (t.major ? 14 : 8)}
              x2={BK_X}
              y1={y}
              y2={y}
              className={t.major ? "stroke-imperial-deep dark:stroke-imperial" : "stroke-imperial/60"}
              strokeWidth={t.major ? 2 : 1}
            />
            {t.major ? (
              <text
                x={BK_X - 18}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                className="fill-imperial-deep dark:fill-imperial num-tabular"
              >
                {fmtTick(t.unitValue)} {fromSymbol}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Right ticks (to unit, metric tone) — only render if no reference overlap */}
      {rightTicks.map((t, i) => {
        const rt = clamp01(t.baseValue / cfg.baseMax);
        if (rt > 1) return null;
        const y = BK_BOTTOM - rt * BK_HEIGHT;
        return (
          <g key={`R-${i}`}>
            <line
              x1={BK_X + BK_W}
              x2={BK_X + BK_W + (t.major ? 14 : 8)}
              y1={y}
              y2={y}
              className={t.major ? "stroke-metric-deep dark:stroke-metric" : "stroke-metric/60"}
              strokeWidth={t.major ? 2 : 1}
            />
            {/* skip labels because references already use the right gutter */}
          </g>
        );
      })}

      {/* Readout below */}
      <g transform={`translate(${VIEW_W / 2} ${VIEW_H - 18})`} textAnchor="middle">
        <text fontSize="16" fontWeight="700" className="fill-foreground num-tabular">
          {Number.isFinite(value) ? `${formatValue(value)} ${fromSymbol}` : `— ${fromSymbol}`}
          <tspan className="fill-muted-foreground" dx="8">=</tspan>
          <tspan className="fill-foreground" dx="8">
            {Number.isFinite(toValue) ? `${formatValue(toValue)} ${toSymbol}` : `— ${toSymbol}`}
          </tspan>
        </text>
      </g>
    </VizFrame>
  );
}

type Tick = { unitValue: number; baseValue: number; major: boolean };

function generateTicks(
  cat: ReturnType<typeof getCategory>,
  unit: string,
  cfg: {
    baseMax: number;
    units: Record<string, { step: number; majorEvery: number }>;
  },
): Tick[] {
  if (cat.kind !== "linear") return [];
  const unitMeta = cat.units[unit];
  const cfgU = cfg.units[unit];
  if (!unitMeta || !cfgU) return [];
  const unitMax = cfg.baseMax / unitMeta.toBase;
  const out: Tick[] = [];
  let i = 0;
  for (let v = 0; v <= unitMax + 1e-9; v += cfgU.step, i++) {
    out.push({
      unitValue: v,
      baseValue: v * unitMeta.toBase,
      major: i % cfgU.majorEvery === 0,
    });
  }
  return out;
}

function fmtTick(n: number): string {
  if (Math.abs(n) >= 100) return `${Math.round(n)}`;
  if (Math.abs(n) >= 10) return n.toFixed(0);
  if (Math.abs(n) >= 1) return n.toFixed(1).replace(/\.0$/, "");
  return n.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
