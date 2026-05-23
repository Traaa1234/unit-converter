"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./VizFrame";
import { convert, getCategory, type CategoryId } from "@/lib/conversions";
import { formatValue } from "@/lib/format";

type Props = {
  value: number;
  fromUnit: string;
  toUnit: string;
  categoryId: CategoryId;
};

export function RulerViz(props: Props) {
  if (
    props.categoryId === "shoes_men" ||
    props.categoryId === "shoes_women" ||
    props.categoryId === "shoes_kids"
  ) {
    return <ShoeRuler {...props} />;
  }
  if (props.categoryId === "shirts") {
    return (
      <LinearRuler
        {...props}
        inMin={13}
        inMax={20}
        inStep={0.5}
        anchors={[
          { in: 14, label: "XS" },
          { in: 15, label: "S" },
          { in: 16, label: "M" },
          { in: 17, label: "L" },
          { in: 18, label: "XL" },
          { in: 19, label: "XXL" },
        ]}
        title="Shirt neck size"
        inUnitId="neck_in"
        cmUnitId="neck_cm"
      />
    );
  }
  // pants_waist
  return (
    <LinearRuler
      {...props}
      inMin={26}
      inMax={48}
      inStep={1}
      anchors={[
        { in: 28, label: "Slim" },
        { in: 32, label: "Reg" },
        { in: 36, label: "Loose" },
        { in: 40, label: "XL" },
      ]}
      title="Pants waist size"
      inUnitId="waist_in"
      cmUnitId="waist_cm"
    />
  );
}

// ---------------------------------------------------------------------------
// Layout constants shared between the two ruler kinds.
// ---------------------------------------------------------------------------
const VIEW_W = 600;
const VIEW_H = 290;
const PAD_L = 40;
const PAD_R = 40;
const TRACK_W = VIEW_W - PAD_L - PAD_R;

// ---------------------------------------------------------------------------
// SHOE RULER — 3 stacked scales (US / EU / UK) anchored on the from-unit row index.
// ---------------------------------------------------------------------------
function ShoeRuler({ value, fromUnit, toUnit, categoryId }: Props) {
  const cat = getCategory(categoryId);
  if (cat.kind !== "lookup") return null;
  const rows = [...cat.table].sort((a, b) => a[fromUnit] - b[fromUnit]);
  const n = rows.length;
  const minFrom = rows[0][fromUnit];
  const maxFrom = rows[n - 1][fromUnit];

  // Marker position: interpolated by from-unit value across the row index.
  const markerProgress = Number.isFinite(value)
    ? clamp01((value - minFrom) / (maxFrom - minFrom))
    : NaN;
  const markerX = PAD_L + markerProgress * TRACK_W;

  // Convert "to" value for display.
  const toValue = Number.isFinite(value)
    ? convert(categoryId, value, fromUnit, toUnit)
    : NaN;

  // Stacked scales: US (top), EU (middle), UK (bottom).
  const scaleOrder = ["us", "eu", "uk"];
  const SCALE_Y = { us: 110, eu: 170, uk: 230 };
  const labels = { us: "US", eu: "EU", uk: "UK" };
  // Tone per scale: imperial scales (US, UK) amber; metric (EU) teal.
  const tone = (u: string) =>
    u === "eu" ? "metric" : ("imperial" as const);

  return (
    <VizFrame
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      title={`${cat.units[fromUnit]?.label ?? fromUnit} → ${cat.units[toUnit]?.label ?? toUnit} ruler`}
      description={
        Number.isFinite(value)
          ? `${formatValue(value)} ${cat.units[fromUnit]?.symbol ?? fromUnit} corresponds to ${formatValue(toValue)} ${cat.units[toUnit]?.symbol ?? toUnit}.`
          : "Enter a shoe size to see it aligned across US, EU, and UK scales."
      }
    >
      <text x={VIEW_W / 2} y={30} textAnchor="middle" fontSize="14" fontWeight="600" className="fill-foreground">
        {labels.us}, {labels.eu}, and {labels.uk} aligned by physical size
      </text>

      {/* Vertical marker spanning all three rails */}
      {Number.isFinite(markerProgress) ? (
        <motion.line
          x1={0}
          x2={0}
          y1={70}
          y2={260}
          stroke="hsl(174 72% 40%)"
          strokeWidth={2}
          strokeDasharray="6 4"
          initial={false}
          animate={{ x: markerX }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        />
      ) : null}

      {/* Each scale rail */}
      {scaleOrder.map((scaleUnit) => {
        const y = SCALE_Y[scaleUnit as keyof typeof SCALE_Y];
        const t = tone(scaleUnit);
        const railColor = t === "metric" ? "hsl(174 72% 40%)" : "hsl(38 92% 50%)";
        return (
          <g key={scaleUnit}>
            <text x={PAD_L - 8} y={y + 4} textAnchor="end" fontSize="11" fontWeight="600" className="fill-muted-foreground">
              {labels[scaleUnit as keyof typeof labels]}
            </text>
            <line x1={PAD_L} x2={VIEW_W - PAD_R} y1={y} y2={y} className="stroke-border" strokeWidth={1.5} />
            {rows.map((row, i) => {
              const x = PAD_L + (i / (n - 1)) * TRACK_W;
              const tickVal = row[scaleUnit];
              const isSelected = scaleUnit === fromUnit && row[fromUnit] === value;
              return (
                <g key={`${scaleUnit}-${i}`}>
                  <line
                    x1={x}
                    x2={x}
                    y1={y - 6}
                    y2={y + 6}
                    stroke={isSelected ? railColor : "currentColor"}
                    className={isSelected ? "" : "stroke-foreground/50"}
                    strokeWidth={isSelected ? 2.5 : 1.25}
                  />
                  <text
                    x={x}
                    y={y - 12}
                    textAnchor="middle"
                    fontSize="10"
                    className="fill-foreground/80 num-tabular"
                  >
                    {fmtShoe(tickVal)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <text x={VIEW_W / 2} y={VIEW_H - 8} textAnchor="middle" fontSize="11" className="fill-muted-foreground">
        Conventional, not exact — manufacturers vary up to ½ size.
      </text>
    </VizFrame>
  );
}

function fmtShoe(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1).replace(/\.0$/, "");
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return n;
  return Math.min(1, Math.max(0, n));
}

// ---------------------------------------------------------------------------
// LINEAR RULER — used for shirts and pants. Continuous in / cm scales with
// alpha-size anchors above.
// ---------------------------------------------------------------------------
type LinearRulerProps = Props & {
  inMin: number;
  inMax: number;
  inStep: number;
  anchors: Array<{ in: number; label: string }>;
  title: string;
  inUnitId: string;
  cmUnitId: string;
};

function LinearRuler({
  value,
  fromUnit,
  toUnit,
  categoryId,
  inMin,
  inMax,
  inStep,
  anchors,
  title,
  inUnitId,
  cmUnitId,
}: LinearRulerProps) {
  // Use inches as the canonical axis. Translate value into inches.
  const valueInInches = Number.isFinite(value)
    ? fromUnit === inUnitId
      ? value
      : convert(categoryId, value, fromUnit, inUnitId)
    : NaN;

  const markerProgress = Number.isFinite(valueInInches)
    ? clamp01((valueInInches - inMin) / (inMax - inMin))
    : NaN;
  const markerX = PAD_L + markerProgress * TRACK_W;

  // Find the surrounding alpha-anchor bracket.
  const bracket = Number.isFinite(valueInInches)
    ? findBracket(anchors, valueInInches)
    : null;

  const inTicks: number[] = [];
  for (let v = inMin; v <= inMax + 0.0001; v += inStep) inTicks.push(round(v, 4));

  const Y_ALPHA = 70;
  const Y_IN = 130;
  const Y_CM = 200;

  return (
    <VizFrame
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      title={title}
      description={
        Number.isFinite(valueInInches)
          ? `${formatValue(valueInInches)} inches ≈ ${formatValue(valueInInches * 2.54)} cm. ${
              bracket ? `Closest alpha size: ${bracket}.` : ""
            }`
          : "Enter a value to see it on the inch and cm rulers."
      }
    >
      <text x={VIEW_W / 2} y={30} textAnchor="middle" fontSize="14" fontWeight="600" className="fill-foreground">
        {title} — inches and centimeters
      </text>

      {/* Alpha anchor labels above */}
      {anchors.map((a, i) => {
        const x = PAD_L + clamp01((a.in - inMin) / (inMax - inMin)) * TRACK_W;
        const isActive = bracket === a.label;
        return (
          <g key={`anchor-${i}`}>
            <rect
              x={x - 18}
              y={Y_ALPHA - 18}
              width={36}
              height={22}
              rx={6}
              className={
                isActive
                  ? "fill-imperial/20 stroke-imperial"
                  : "fill-muted stroke-border"
              }
              strokeWidth={1}
            />
            <text
              x={x}
              y={Y_ALPHA - 3}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              className={isActive ? "fill-imperial-deep dark:fill-imperial" : "fill-foreground/75"}
            >
              {a.label}
            </text>
          </g>
        );
      })}

      {/* Marker spanning the two rulers */}
      {Number.isFinite(markerProgress) ? (
        <motion.line
          x1={0}
          x2={0}
          y1={Y_ALPHA + 4}
          y2={Y_CM + 30}
          stroke="hsl(174 72% 40%)"
          strokeWidth={2}
          strokeDasharray="6 4"
          initial={false}
          animate={{ x: markerX }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        />
      ) : null}

      {/* Inch ruler (imperial) */}
      <text x={PAD_L - 8} y={Y_IN + 4} textAnchor="end" fontSize="11" fontWeight="600" className="fill-imperial-deep dark:fill-imperial">
        in
      </text>
      <line x1={PAD_L} x2={VIEW_W - PAD_R} y1={Y_IN} y2={Y_IN} className="stroke-border" strokeWidth={1.5} />
      {inTicks.map((tv, i) => {
        const x = PAD_L + clamp01((tv - inMin) / (inMax - inMin)) * TRACK_W;
        const isMajor = Number.isInteger(tv);
        return (
          <g key={`in-${i}`}>
            <line
              x1={x}
              x2={x}
              y1={Y_IN - (isMajor ? 8 : 4)}
              y2={Y_IN + (isMajor ? 8 : 4)}
              className={isMajor ? "stroke-foreground/60" : "stroke-foreground/25"}
              strokeWidth={isMajor ? 1.5 : 1}
            />
            {isMajor ? (
              <text
                x={x}
                y={Y_IN + 22}
                textAnchor="middle"
                fontSize="10"
                className="fill-foreground/80 num-tabular"
              >
                {tv}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* CM ruler (metric) */}
      <text x={PAD_L - 8} y={Y_CM + 4} textAnchor="end" fontSize="11" fontWeight="600" className="fill-metric-deep dark:fill-metric">
        cm
      </text>
      <line x1={PAD_L} x2={VIEW_W - PAD_R} y1={Y_CM} y2={Y_CM} className="stroke-border" strokeWidth={1.5} />
      {(() => {
        const cmMin = Math.ceil(inMin * 2.54);
        const cmMax = Math.floor(inMax * 2.54);
        const cmTicks = [];
        for (let c = cmMin; c <= cmMax; c++) cmTicks.push(c);
        return cmTicks.map((cv, i) => {
          const vIn = cv / 2.54;
          const x = PAD_L + clamp01((vIn - inMin) / (inMax - inMin)) * TRACK_W;
          const isMajor = cv % 5 === 0;
          return (
            <g key={`cm-${i}`}>
              <line
                x1={x}
                x2={x}
                y1={Y_CM - (isMajor ? 8 : 4)}
                y2={Y_CM + (isMajor ? 8 : 4)}
                className={isMajor ? "stroke-foreground/60" : "stroke-foreground/25"}
                strokeWidth={isMajor ? 1.5 : 1}
              />
              {isMajor ? (
                <text
                  x={x}
                  y={Y_CM + 22}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-foreground/80 num-tabular"
                >
                  {cv}
                </text>
              ) : null}
            </g>
          );
        });
      })()}

      <text x={VIEW_W / 2} y={VIEW_H - 8} textAnchor="middle" fontSize="11" className="fill-muted-foreground">
        Inches × 2.54 = centimeters. Alpha sizes vary by brand.
      </text>
    </VizFrame>
  );
}

function findBracket(
  anchors: Array<{ in: number; label: string }>,
  v: number,
): string | null {
  if (anchors.length === 0) return null;
  if (v <= anchors[0].in) return anchors[0].label;
  if (v >= anchors[anchors.length - 1].in) return anchors[anchors.length - 1].label;
  // Find closest anchor.
  let closest = anchors[0];
  let bestDist = Math.abs(v - anchors[0].in);
  for (const a of anchors) {
    const d = Math.abs(v - a.in);
    if (d < bestDist) {
      bestDist = d;
      closest = a;
    }
  }
  return closest.label;
}

function round(n: number, places: number): number {
  const f = Math.pow(10, places);
  return Math.round(n * f) / f;
}
