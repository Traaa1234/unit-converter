"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Shared frame for every visualization. Standardizes:
 *  - responsive <svg viewBox>
 *  - the amber-imperial / teal-metric palette
 *  - screen-reader title + description
 *  - subtle card background so empty/placeholder viz still look intentional
 *
 * Visualizations should embed their content inside this frame so the color
 * scheme and accessibility shape stay consistent across categories.
 */

type Props = {
  viewBox?: string;
  title: string;
  description: string;
  className?: string;
  children: React.ReactNode;
};

export function VizFrame({
  viewBox = "0 0 600 360",
  title,
  description,
  className,
  children,
}: Props) {
  const titleId = React.useId();
  const descId = React.useId();
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-border bg-card",
        className,
      )}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="block w-full h-auto"
      >
        <title id={titleId}>{title}</title>
        <desc id={descId}>{description}</desc>
        {children}
      </svg>
    </div>
  );
}
