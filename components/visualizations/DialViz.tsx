"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./VizFrame";
import { convert, getCategory, type CategoryId } from "@/lib/conversions";
import { formatValue } from "@/lib/format";

type DialCategoryId = "speed" | "pressure" | "tire_pressure";

type Props = {
  value: number;
  fromUnit: string;
  toUnit: string;
  categoryId: DialCategoryId;
};

/**
 * Per-category dial config. baseMax is in the category's base unit (m/s, Pa).
 * Each unit gets a step size tuned for the dial sweep so we end up with
 * roughly 8–12 major ticks regardless of unit magnitude.
 */
const DIAL_CONFIG: Record<
  DialCategoryId,
  {
    baseMax: number;
    title: string;
    /** step per unit; majorEvery counts ticks between majors */
    units: Record<string, { step: number; majorEvery: number }>;
    anchors: Array<{ baseValue: number; label: string }>;
    needleLabel: string;
  }
> = {
  speed: {
    baseMax: 84, // m/s ≈ 188 mph ≈ 302 km/h ≈ 163 knots
    title: "Speedometer",
    units: {
      mph: { step: 10, majorEvery: 2 },
      km_per_h: { step: 20, majorEvery: 2 },
      knot: { step: 10, majorEvery: 2 },
      m_per_s: { step: 10, majorEvery: 2 },
    },
    anchors: [
      { baseValue: 60 * 0.44704, label: "60 mph" }, // US highway
      { baseValue: 100 / 3.6, label: "100 km/h" }, // intl highway
      { baseValue: 130 / 3.6, label: "130 km/h" }, // autobahn cruise
    ],
    needleLabel: "speed",
  },
  pressure: {
    baseMax: 350_000, // 350 kPa
    title: "Pressure gauge",
    units: {
      psi: { step: 5, majorEvery: 2 },
      kPa: { step: 25, majorEvery: 2 },
      bar: { step: 0.5, majorEvery: 2 },
      hPa: { step: 250, majorEvery: 2 },
      Pa: { step: 25_000, majorEvery: 2 },
      inHg: { step: 5, majorEvery: 2 },
    },
    anchors: [
      { baseValue: 101_325, label: "1 atm" },
      { baseValue: 200_000, label: "2 bar" },
    ],
    needleLabel: "pressure",
  },
  tire_pressure: {
    baseMax: 400_000, // 400 kPa = 4 bar ≈ 58 psi
    title: "Tire-pressure gauge",
    units: {
      psi: { step: 5, majorEvery: 2 },
      kPa: { step: 50, majorEvery: 2 },
      bar: { step: 0.5, majorEvery: 2 },
    },
    anchors: [
      { baseValue: 32 * 6894.757293168361, label: "32 psi car" },
      { baseValue: 35 * 6894.757293168361, label: "35 psi" },
      { baseValue: 2.5 * 100_000, label: "2.5 bar" },
    ],
    needleLabel: "tire pressure",
  },
};

// SVG geometry
const VIEW_W = 600;
const VIEW_H = 380;
const CX = 300;
const CY = 290;
const R_OUTER_LABEL = 215;
const R_OUTER_TICKS_OUTER = 200;
const R_OUTER_TICKS_INNER = 182;
const R_INNER_TICKS_OUTER = 168;
const R_INNER_TICKS_INNER = 150;
const R_INNER_LABEL = 130;
const NEEDLE_LEN = 175;

// Half-circle sweep: 0 → angle 180°, max → angle 360°.
function valueToAngleDeg(baseValue: number, baseMax: number): number {
  const clamped = Math.max(0, Math.min(baseMax, baseValue));
  return 180 + (clamped / baseMax) * 180;
}

function polar(angleDeg: number, r: number): { x: number; y: number } {
  const a = (angleDeg * Math.PI) / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
}

function arcPath(r: number): string {
  const a = polar(180, r);
  const b = polar(360, r);
  return `M ${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y}`;
}

export function DialViz({ value, fromUnit, toUnit, categoryId }: Props) {
  const cfg = DIAL_CONFIG[categoryId];
  const cat = getCategory(categoryId);
  if (cat.kind !== "linear") return null;

  // Convert the user-typed value into base units for needle placement.
  const baseValue =
    Number.isFinite(value) && cat.units[fromUnit]
      ? value * cat.units[fromUnit].toBase
      : NaN;
  const needleAngle = Number.isFinite(baseValue)
    ? valueToAngleDeg(baseValue, cfg.baseMax)
    : 180;

  // Convert to the destination unit for the readout.
  const toValue = Number.isFinite(value)
    ? convert(categoryId, value, fromUnit, toUnit)
    : NaN;

  const fromTicks = generateTicks(cat, fromUnit, cfg);
  const toTicks = generateTicks(cat, toUnit, cfg);

  const fromSymbol = cat.units[fromUnit]?.symbol ?? fromUnit;
  const toSymbol = cat.units[toUnit]?.symbol ?? toUnit;

  const description = Number.isFinite(value)
    ? `${formatValue(value)} ${fromSymbol} equals ${formatValue(toValue)} ${toSymbol}. Needle plotted against anchor reference points.`
    : `Enter a value to see it on the ${cfg.needleLabel} dial.`;

  return (
    <VizFrame
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      title={cfg.title}
      description={description}
    >
      {/* Outer arc — from unit */}
      <path d={arcPath(R_OUTER_TICKS_OUTER)} className="stroke-imperial/40 fill-none" strokeWidth={2} />
      {/* Inner arc — to unit */}
      <path d={arcPath(R_INNER_TICKS_OUTER)} className="stroke-metric/40 fill-none" strokeWidth={2} />

      {/* From-unit ticks (outer) */}
      {fromTicks.map((t, i) => {
        const angle = valueToAngleDeg(t.baseValue, cfg.baseMax);
        const outer = polar(angle, R_OUTER_TICKS_OUTER);
        const inner = polar(angle, t.major ? R_OUTER_TICKS_INNER : R_OUTER_TICKS_INNER + 8);
        const label = polar(angle, R_OUTER_LABEL);
        return (
          <g key={`from-${i}`}>
            <line
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              className={t.major ? "stroke-imperial-deep dark:stroke-imperial" : "stroke-imperial/50"}
              strokeWidth={t.major ? 2 : 1}
            />
            {t.major ? (
              <text
                x={label.x}
                y={label.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                className="fill-imperial-deep dark:fill-imperial num-tabular"
              >
                {fmtTick(t.unitValue)}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* To-unit ticks (inner) */}
      {toTicks.map((t, i) => {
        const angle = valueToAngleDeg(t.baseValue, cfg.baseMax);
        const outer = polar(angle, R_INNER_TICKS_OUTER);
        const inner = polar(angle, t.major ? R_INNER_TICKS_INNER : R_INNER_TICKS_INNER + 8);
        const label = polar(angle, R_INNER_LABEL);
        return (
          <g key={`to-${i}`}>
            <line
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              className={t.major ? "stroke-metric-deep dark:stroke-metric" : "stroke-metric/50"}
              strokeWidth={t.major ? 2 : 1}
            />
            {t.major ? (
              <text
                x={label.x}
                y={label.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                className="fill-metric-deep dark:fill-metric num-tabular"
              >
                {fmtTick(t.unitValue)}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Anchor markers */}
      {cfg.anchors.map((a, i) => {
        const angle = valueToAngleDeg(a.baseValue, cfg.baseMax);
        const start = polar(angle, R_INNER_TICKS_OUTER + 2);
        const end = polar(angle, R_OUTER_TICKS_INNER - 2);
        const labelPos = polar(angle, R_OUTER_TICKS_INNER - 10);
        return (
          <g key={`anchor-${i}`}>
            <line
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              className="stroke-foreground/50"
              strokeDasharray="3 2"
              strokeWidth={1.5}
            />
            <text
              x={labelPos.x}
              y={labelPos.y + 4}
              textAnchor="middle"
              fontSize="9"
              className="fill-muted-foreground"
            >
              {a.label}
            </text>
          </g>
        );
      })}

      {/* Needle */}
      <motion.g
        initial={false}
        animate={{ rotate: needleAngle - 90 }}
        transition={{ type: "spring", stiffness: 100, damping: 18 }}
        style={{ transformOrigin: `${CX}px ${CY}px`, transformBox: "view-box" }}
      >
        {/* drawn pointing UP (angle -90 in our model); the rotate above aligns it */}
        <line
          x1={CX}
          y1={CY}
          x2={CX}
          y2={CY - NEEDLE_LEN}
          stroke="hsl(0 75% 45%)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={CX} cy={CY - NEEDLE_LEN} r={5} fill="hsl(0 75% 45%)" />
      </motion.g>

      {/* Hub */}
      <circle cx={CX} cy={CY} r={14} className="fill-card stroke-border" strokeWidth={1.5} />
      <circle cx={CX} cy={CY} r={6} className="fill-foreground" />

      {/* Readout below the dial */}
      <g transform={`translate(${CX}, ${CY + 50})`}>
        <text textAnchor="middle" fontSize="20" fontWeight="700" className="fill-foreground num-tabular">
          {Number.isFinite(value) ? `${formatValue(value)} ${fromSymbol}` : `— ${fromSymbol}`}
        </text>
        <text y={22} textAnchor="middle" fontSize="14" className="fill-muted-foreground num-tabular">
          {Number.isFinite(toValue) ? `= ${formatValue(toValue)} ${toSymbol}` : `= — ${toSymbol}`}
        </text>
      </g>
    </VizFrame>
  );
}

// ---------------------------------------------------------------------------
type Tick = { unitValue: number; baseValue: number; major: boolean };

function generateTicks(
  cat: ReturnType<typeof getCategory>,
  unit: string,
  cfg: { baseMax: number; units: Record<string, { step: number; majorEvery: number }> },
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
