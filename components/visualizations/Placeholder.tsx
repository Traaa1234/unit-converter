"use client";

import { VizFrame } from "./VizFrame";
import { formatValue } from "@/lib/format";

type Props = {
  value: number;
  result: number;
  fromUnit: string;
  fromSymbol: string;
  toUnit: string;
  toSymbol: string;
  categoryLabel: string;
};

/**
 * Used for categories whose dedicated viz hasn't shipped yet. Renders the
 * numeric result prominently inside a VizFrame so the page never feels
 * empty, and leaves the rest of the SVG intentionally minimal.
 */
export function PlaceholderViz({
  value,
  result,
  fromSymbol,
  toSymbol,
  categoryLabel,
}: Props) {
  const showResult = Number.isFinite(value) && Number.isFinite(result);
  return (
    <VizFrame
      viewBox="0 0 600 280"
      title={`${categoryLabel} conversion`}
      description={
        showResult
          ? `${formatValue(value)} ${fromSymbol} equals ${formatValue(result)} ${toSymbol}`
          : `${categoryLabel}: enter a value to convert.`
      }
    >
      <rect x="0" y="0" width="600" height="280" className="fill-muted/30" />
      <g transform="translate(300 130)" textAnchor="middle">
        <text className="fill-imperial font-sans" fontSize="42" fontWeight="600">
          {showResult ? `${formatValue(value)} ${fromSymbol}` : `— ${fromSymbol}`}
        </text>
        <text y="36" className="fill-muted-foreground" fontSize="18">
          equals
        </text>
        <text y="86" className="fill-metric font-sans" fontSize="42" fontWeight="600">
          {showResult ? `${formatValue(result)} ${toSymbol}` : `— ${toSymbol}`}
        </text>
      </g>
      <text x="300" y="250" textAnchor="middle" className="fill-muted-foreground" fontSize="12">
        Dedicated visualization for {categoryLabel.toLowerCase()} coming in Phase 2.
      </text>
    </VizFrame>
  );
}
