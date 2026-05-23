"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { convert, getCategory, type CategoryId } from "@/lib/conversions";
import { formatValue } from "@/lib/format";

type Props = {
  categoryId: CategoryId;
  fromUnit: string;
  toUnit: string;
};

/**
 * Compact "1-to-N" companion. Shows two stacked bars sized in proportion to
 * how much physical space one of each unit actually takes up — making the
 * relation visceral instead of just numeric ("1 mile" really is longer than
 * "1 km", and the bar shows it).
 *
 * Linear categories use unit toBase factors.
 * Temperature shows the per-degree delta (1°C step = 1.8°F step), since the
 * absolute scales have an offset that makes a single bar comparison
 * misleading.
 * Lookup categories (shoes / cooking_temp) have no consistent ratio so they
 * render nothing.
 */
export function UnitComparison({ categoryId, fromUnit, toUnit }: Props) {
  if (fromUnit === toUnit) return null;
  const cat = getCategory(categoryId);

  // --- Linear: direct ratio ---
  if (cat.kind === "linear") {
    const fromMeta = cat.units[fromUnit];
    const toMeta = cat.units[toUnit];
    if (!fromMeta || !toMeta) return null;
    const fromBase = fromMeta.toBase;
    const toBase = toMeta.toBase;
    const oneFromInTo = convert(categoryId, 1, fromUnit, toUnit);
    const oneToInFrom = convert(categoryId, 1, toUnit, fromUnit);
    return (
      <BarsCard
        title="Unit-for-unit"
        rows={[
          { label: `1 ${fromMeta.symbol}`, sub: `= ${formatValue(oneFromInTo)} ${toMeta.symbol}`, size: fromBase, tone: "imperial" },
          { label: `1 ${toMeta.symbol}`, sub: `= ${formatValue(oneToInFrom)} ${fromMeta.symbol}`, size: toBase, tone: "metric" },
        ]}
      />
    );
  }

  // --- Temperature: per-degree delta ---
  if (categoryId === "temperature") {
    const stepK: Record<string, number> = { F: 5 / 9, C: 1, K: 1 };
    const fromStep = stepK[fromUnit];
    const toStep = stepK[toUnit];
    if (fromStep === undefined || toStep === undefined) return null;
    const oneFromInTo = fromStep / toStep;
    const oneToInFrom = toStep / fromStep;
    const symbol = (u: string) => (u === "K" ? "K" : `°${u}`);
    return (
      <BarsCard
        title="Per-degree step (a 1° change in each scale)"
        rows={[
          {
            label: `1 ${symbol(fromUnit)} change`,
            sub: `= ${formatValue(oneFromInTo)} ${symbol(toUnit)} change`,
            size: fromStep,
            tone: "imperial",
          },
          {
            label: `1 ${symbol(toUnit)} change`,
            sub: `= ${formatValue(oneToInFrom)} ${symbol(fromUnit)} change`,
            size: toStep,
            tone: "metric",
          },
        ]}
      />
    );
  }

  // Lookup categories + fuel_economy don't have a single consistent ratio.
  return null;
}

// ---------------------------------------------------------------------------

type Row = {
  label: string;
  sub: string;
  /** Relative size in any consistent unit. Internal scaling handles the rest. */
  size: number;
  tone: "imperial" | "metric";
};

const MAX_RATIO = 50; // beyond this, smaller bar is capped to keep it visible
const MIN_BAR_FRAC = 0.025;

function BarsCard({ title, rows }: { title: string; rows: Row[] }) {
  const maxSize = Math.max(...rows.map((r) => r.size));
  // Clamp the ratio so the smaller bar never disappears.
  const scaled = rows.map((r) => {
    const raw = r.size / maxSize;
    if (raw >= 1 / MAX_RATIO) return { ...r, frac: Math.max(MIN_BAR_FRAC, raw) };
    return { ...r, frac: MIN_BAR_FRAC, clamped: true };
  });

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </span>
        <span className="text-[10px] text-muted-foreground">
          bars sized to physical scale
        </span>
      </div>
      <div className="space-y-2">
        {scaled.map((r, i) => {
          const fill =
            r.tone === "imperial" ? "hsl(38 92% 50%)" : "hsl(174 72% 40%)";
          const bgClass =
            r.tone === "imperial" ? "bg-imperial/10" : "bg-metric/10";
          return (
            <div key={i} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span
                  className={
                    r.tone === "imperial"
                      ? "font-semibold text-imperial-deep dark:text-imperial"
                      : "font-semibold text-metric-deep dark:text-metric"
                  }
                >
                  {r.label}
                </span>
                <span className="num-tabular text-muted-foreground">{r.sub}</span>
              </div>
              <div className={`relative h-3 w-full overflow-hidden rounded-full ${bgClass}`}>
                <motion.div
                  className="absolute left-0 top-0 h-full rounded-full"
                  style={{ background: fill }}
                  initial={false}
                  animate={{ width: `${r.frac * 100}%` }}
                  transition={{ type: "spring", stiffness: 140, damping: 22 }}
                />
                {"clamped" in r && r.clamped ? (
                  <span
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] uppercase tracking-wide text-muted-foreground"
                    style={{ pointerEvents: "none" }}
                  >
                    not to scale
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
