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

// Visible Kelvin range — covers -40°C/-40°F (the famous coincidence) up to
// just past boiling. Anything outside still converts numerically; the
// mercury just clamps.
const K_MIN = 233.15; // -40°C
const K_MAX = 394.26; // ~121°C (slightly past boiling water)

const TOP_Y = 60;
const BOTTOM_Y = 410;
const BULB_CY = 440;
const BULB_R = 26;

function unitToK(v: number, unit: string): number {
  if (!Number.isFinite(v)) return NaN;
  if (unit === "F") return ((v - 32) * 5) / 9 + 273.15;
  if (unit === "C") return v + 273.15;
  if (unit === "K") return v;
  return NaN;
}

function kToY(k: number): number {
  if (!Number.isFinite(k)) return BOTTOM_Y;
  const clamped = Math.max(K_MIN, Math.min(K_MAX, k));
  const t = (clamped - K_MIN) / (K_MAX - K_MIN);
  return BOTTOM_Y - t * (BOTTOM_Y - TOP_Y);
}

type TickConfig = {
  /** Tick values, both major and minor. */
  values: number[];
  /** Which of those should get a label and emphasis. */
  major: Set<number>;
  /** Convert this unit's value into Kelvin so we can plot it on the shared y-axis. */
  toK: (v: number) => number;
  /** Render label string for this tick. */
  formatTick: (v: number) => string;
  unitLabel: string;
};

const TICK_CONFIGS: Record<string, TickConfig> = {
  F: {
    values: Array.from({ length: 16 }, (_, i) => -40 + i * 20), // -40..260
    major: new Set([-40, 0, 32, 100, 212, 250]),
    toK: (v) => ((v - 32) * 5) / 9 + 273.15,
    formatTick: (v) => `${v}°`,
    unitLabel: "°F",
  },
  C: {
    values: Array.from({ length: 17 }, (_, i) => -40 + i * 10), // -40..120
    major: new Set([-40, 0, 20, 37, 100, 120]),
    toK: (v) => v + 273.15,
    formatTick: (v) => `${v}°`,
    unitLabel: "°C",
  },
  K: {
    values: Array.from({ length: 17 }, (_, i) => 240 + i * 10), // 240..400
    major: new Set([273, 293, 310, 373]),
    toK: (v) => v,
    formatTick: (v) => `${v}`,
    unitLabel: "K",
  },
};

const ANCHORS = [
  { k: 273.15, label: "Freezing", note: "0°C · 32°F · 273 K" },
  { k: 293.15, label: "Room temp", note: "20°C · 68°F" },
  { k: 310.15, label: "Body temp", note: "37°C · 98.6°F" },
  { k: 373.15, label: "Boiling", note: "100°C · 212°F" },
];

export function TemperatureViz({ value, fromUnit, toUnit }: Props) {
  const hasValue = Number.isFinite(value);
  const fromK = hasValue ? unitToK(value, fromUnit) : NaN;
  const toValue = hasValue ? convert("temperature", value, fromUnit, toUnit) : NaN;
  const targetY = Number.isFinite(fromK) ? kToY(fromK) : BOTTOM_Y;

  const description = hasValue
    ? `${formatValue(value)} ${TICK_CONFIGS[fromUnit]?.unitLabel ?? fromUnit} equals ${formatValue(
        toValue,
      )} ${TICK_CONFIGS[toUnit]?.unitLabel ?? toUnit}. The mercury column shows the temperature relative to common anchor points: freezing, room temperature, body temperature, and boiling.`
    : "Enter a temperature to see it plotted against freezing, room temperature, body temperature, and boiling.";

  return (
    <VizFrame
      viewBox="0 0 600 500"
      title="Temperature converter — dual thermometer"
      description={description}
    >
      {/* Anchor reference lines connect the two thermometers. */}
      <g>
        {ANCHORS.map((a) => {
          const y = kToY(a.k);
          return (
            <g key={a.label}>
              <line
                x1={200}
                x2={400}
                y1={y}
                y2={y}
                className="stroke-muted-foreground/30"
                strokeDasharray="4 4"
              />
              <text
                x={300}
                y={y - 4}
                textAnchor="middle"
                fontSize="11"
                className="fill-muted-foreground"
              >
                {a.label}
              </text>
              <text
                x={300}
                y={y + 12}
                textAnchor="middle"
                fontSize="9"
                className="fill-muted-foreground/70"
              >
                {a.note}
              </text>
            </g>
          );
        })}
      </g>

      <Thermometer
        x={160}
        tone="imperial"
        labelSide="left"
        scaleUnit={fromUnit}
        targetY={targetY}
        currentValue={hasValue ? value : NaN}
      />
      <Thermometer
        x={440}
        tone="metric"
        labelSide="right"
        scaleUnit={toUnit}
        targetY={targetY}
        currentValue={toValue}
      />
    </VizFrame>
  );
}

// ---------------------------------------------------------------------------

type Tone = "imperial" | "metric";

function Thermometer({
  x,
  tone,
  labelSide,
  scaleUnit,
  targetY,
  currentValue,
}: {
  x: number;
  tone: Tone;
  labelSide: "left" | "right";
  scaleUnit: string;
  targetY: number;
  currentValue: number;
}) {
  const cfg = TICK_CONFIGS[scaleUnit];
  if (!cfg) return null;

  const mercuryFill = tone === "imperial" ? "hsl(38 92% 50%)" : "hsl(174 72% 40%)";
  const mercuryGlow = tone === "imperial" ? "hsl(38 92% 88%)" : "hsl(174 60% 88%)";
  const stemX = x - 7;
  const stemW = 14;

  // Ticks
  const tickLen = 8;
  const tickXOuter = labelSide === "left" ? x - 14 : x + 14;
  const tickXEnd = labelSide === "left" ? tickXOuter - tickLen : tickXOuter + tickLen;
  const labelX = labelSide === "left" ? tickXEnd - 4 : tickXEnd + 4;
  const labelAnchor: "end" | "start" = labelSide === "left" ? "end" : "start";

  return (
    <g>
      {/* Outer stem outline */}
      <rect
        x={stemX - 3}
        y={TOP_Y - 6}
        width={stemW + 6}
        height={BOTTOM_Y - TOP_Y + 12}
        rx={(stemW + 6) / 2}
        className="fill-card stroke-border"
        strokeWidth="1.5"
      />
      {/* Inner stem (cool background of empty tube) */}
      <rect
        x={stemX}
        y={TOP_Y}
        width={stemW}
        height={BOTTOM_Y - TOP_Y}
        rx={stemW / 2}
        fill={mercuryGlow}
        opacity="0.4"
      />

      {/* Mercury column — animated */}
      <motion.rect
        x={stemX}
        width={stemW}
        rx={stemW / 2}
        fill={mercuryFill}
        initial={false}
        animate={{ y: targetY, height: BOTTOM_Y - targetY + BULB_R }}
        transition={{ type: "spring", stiffness: 140, damping: 20 }}
      />

      {/* Bulb */}
      <circle cx={x} cy={BULB_CY} r={BULB_R + 2} className="fill-card stroke-border" strokeWidth="1.5" />
      <circle cx={x} cy={BULB_CY} r={BULB_R} fill={mercuryFill} />

      {/* Ticks + labels */}
      {cfg.values.map((tickVal) => {
        const k = cfg.toK(tickVal);
        if (k < K_MIN - 1 || k > K_MAX + 1) return null;
        const y = kToY(k);
        const isMajor = cfg.major.has(tickVal);
        const thisTickLen = isMajor ? tickLen : tickLen * 0.55;
        const thisTickXEnd =
          labelSide === "left" ? tickXOuter - thisTickLen : tickXOuter + thisTickLen;
        return (
          <g key={tickVal}>
            <line
              x1={tickXOuter}
              x2={thisTickXEnd}
              y1={y}
              y2={y}
              className={isMajor ? "stroke-foreground/60" : "stroke-foreground/25"}
              strokeWidth={isMajor ? 1.5 : 1}
            />
            {isMajor ? (
              <text
                x={labelX}
                y={y + 4}
                fontSize="11"
                textAnchor={labelAnchor}
                className="fill-foreground/75 num-tabular"
              >
                {cfg.formatTick(tickVal)}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Unit label at top */}
      <text
        x={x}
        y={TOP_Y - 18}
        textAnchor="middle"
        fontSize="14"
        fontWeight="600"
        className={
          tone === "imperial" ? "fill-imperial-deep dark:fill-imperial" : "fill-metric-deep dark:fill-metric"
        }
      >
        {cfg.unitLabel}
      </text>

      {/* Current value beneath bulb */}
      <text
        x={x}
        y={BULB_CY + BULB_R + 22}
        textAnchor="middle"
        fontSize="16"
        fontWeight="600"
        className="fill-foreground num-tabular"
      >
        {Number.isFinite(currentValue) ? `${formatValue(currentValue)} ${cfg.unitLabel}` : "—"}
      </text>
    </g>
  );
}
