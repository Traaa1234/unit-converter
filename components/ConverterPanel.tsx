"use client";

import * as React from "react";
import { ArrowLeftRight, Check, Copy } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  getCategory,
  type CategoryId,
} from "@/lib/conversions";
import { formatValue, parseUserNumber } from "@/lib/format";
import type { QuickRefChip, UiCategory } from "@/lib/categories";
import { PlaceholderViz } from "@/components/visualizations/Placeholder";
import { TemperatureViz } from "@/components/visualizations/TemperatureViz";

export type ConverterPanelHandle = {
  /** Programmatically apply a quick-reference chip. */
  applyChip: (chip: QuickRefChip) => void;
};

type Props = {
  uiCategory: UiCategory;
  /** Initial state from URL. */
  initial: {
    subtype?: CategoryId;
    fromUnit: string;
    toUnit: string;
    value: string;
  };
  /** Called whenever the conversion settles. Used for URL + history sync. */
  onSettle: (snapshot: {
    subtype?: CategoryId;
    fromUnit: string;
    toUnit: string;
    value: string;
    result: number;
  }) => void;
};

export const ConverterPanel = React.forwardRef<ConverterPanelHandle, Props>(function ConverterPanel(
  { uiCategory, initial, onSettle },
  ref,
) {
  const [subtype, setSubtype] = React.useState<CategoryId | undefined>(initial.subtype);
  const [fromUnit, setFromUnit] = React.useState(initial.fromUnit);
  const [toUnit, setToUnit] = React.useState(initial.toUnit);
  const [leftText, setLeftText] = React.useState(initial.value);
  const [rightText, setRightText] = React.useState("");
  const [activeSide, setActiveSide] = React.useState<"left" | "right">("left");

  const internalCategoryId: CategoryId = (subtype ?? uiCategory.internal!) as CategoryId;
  const cat = getCategory(internalCategoryId);
  const units = cat.units;
  const fromMeta = units[fromUnit];
  const toMeta = units[toUnit];

  // ----- Derived right-hand side text -----
  // Whenever leftText / fromUnit / toUnit changes AND the user is editing the
  // left, recompute the right side. Mirror logic for the right side.
  React.useEffect(() => {
    if (activeSide !== "left") return;
    const n = parseUserNumber(leftText);
    if (n === null || !Number.isFinite(n)) {
      setRightText("");
      return;
    }
    const r = convert(internalCategoryId, n, fromUnit, toUnit);
    setRightText(Number.isFinite(r) ? formatValue(r) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leftText, fromUnit, toUnit, internalCategoryId, activeSide]);

  React.useEffect(() => {
    if (activeSide !== "right") return;
    const n = parseUserNumber(rightText);
    if (n === null || !Number.isFinite(n)) {
      setLeftText("");
      return;
    }
    const l = convert(internalCategoryId, n, toUnit, fromUnit);
    setLeftText(Number.isFinite(l) ? formatValue(l) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rightText, fromUnit, toUnit, internalCategoryId, activeSide]);

  // ----- Re-sync when initial changes (parent navigated/category switch) -----
  React.useEffect(() => {
    setSubtype(initial.subtype);
    setFromUnit(initial.fromUnit);
    setToUnit(initial.toUnit);
    setLeftText(initial.value);
    setActiveSide("left");
  }, [
    initial.subtype,
    initial.fromUnit,
    initial.toUnit,
    initial.value,
    uiCategory.id,
  ]);

  // ----- Settle (debounced) — pushes to URL + history ------------------------
  const fromValue = parseUserNumber(activeSide === "left" ? leftText : leftText);
  const numericResult =
    fromValue !== null && Number.isFinite(fromValue)
      ? convert(internalCategoryId, fromValue, fromUnit, toUnit)
      : NaN;

  const settleRef = React.useRef(onSettle);
  React.useEffect(() => {
    settleRef.current = onSettle;
  }, [onSettle]);

  React.useEffect(() => {
    const handle = window.setTimeout(() => {
      settleRef.current({
        subtype,
        fromUnit,
        toUnit,
        value: leftText,
        result: numericResult,
      });
    }, 400);
    return () => window.clearTimeout(handle);
  }, [subtype, fromUnit, toUnit, leftText, numericResult]);

  // ----- Imperative handle: apply a quick-ref chip --------------------------
  React.useImperativeHandle(ref, () => ({
    applyChip(chip) {
      if (chip.categoryId && uiCategory.subtypes) {
        setSubtype(chip.categoryId);
      }
      setFromUnit(chip.from);
      setToUnit(chip.to);
      setLeftText(String(chip.value));
      setActiveSide("left");
    },
  }));

  function swap() {
    const newFrom = toUnit;
    const newTo = fromUnit;
    // Carry the visible "to" value over as the new "from" text.
    const carry = rightText;
    setFromUnit(newFrom);
    setToUnit(newTo);
    setLeftText(carry);
    setActiveSide("left");
  }

  // ----- Render --------------------------------------------------------------
  return (
    <div className="space-y-4">
      {uiCategory.subtypes ? (
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Type
          </label>
          <Select
            value={subtype}
            onValueChange={(v) => {
              const sub = uiCategory.subtypes!.find((s) => s.categoryId === v);
              if (!sub) return;
              setSubtype(sub.categoryId);
              setFromUnit(sub.defaultFrom);
              setToUnit(sub.defaultTo);
              setLeftText("");
              setRightText("");
              setActiveSide("left");
            }}
          >
            <SelectTrigger className="h-8 max-w-[14rem]" aria-label="Clothing subtype">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {uiCategory.subtypes.map((s) => (
                <SelectItem key={s.categoryId} value={s.categoryId}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
        <SideInput
          side="left"
          label="Imperial / from"
          tone="imperial"
          units={units}
          unit={fromUnit}
          onUnitChange={(u) => {
            setFromUnit(u);
            // If switching to same as to, swap to a different unit.
            if (u === toUnit) {
              const other = Object.keys(units).find((id) => id !== u);
              if (other) setToUnit(other);
            }
          }}
          text={leftText}
          onTextChange={(t) => {
            setActiveSide("left");
            setLeftText(t);
          }}
          onFocus={() => setActiveSide("left")}
          ariaLabel={`Value in ${fromMeta?.label ?? fromUnit}`}
        />

        <div className="flex justify-center pb-2 md:pb-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={swap}
            aria-label="Swap units"
            className="rotate-0 md:rotate-0"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </Button>
        </div>

        <SideInput
          side="right"
          label="Metric / to"
          tone="metric"
          units={units}
          unit={toUnit}
          onUnitChange={(u) => {
            setToUnit(u);
            if (u === fromUnit) {
              const other = Object.keys(units).find((id) => id !== u);
              if (other) setFromUnit(other);
            }
          }}
          text={rightText}
          onTextChange={(t) => {
            setActiveSide("right");
            setRightText(t);
          }}
          onFocus={() => setActiveSide("right")}
          ariaLabel={`Value in ${toMeta?.label ?? toUnit}`}
        />
      </div>

      <div className="mt-2">
        {internalCategoryId === "temperature" ? (
          <TemperatureViz
            value={parseUserNumber(leftText) ?? NaN}
            fromUnit={fromUnit}
            toUnit={toUnit}
          />
        ) : (
          <PlaceholderViz
            value={parseUserNumber(leftText) ?? NaN}
            result={numericResult}
            fromUnit={fromUnit}
            fromSymbol={fromMeta?.symbol ?? fromUnit}
            toUnit={toUnit}
            toSymbol={toMeta?.symbol ?? toUnit}
            categoryLabel={uiCategory.label}
          />
        )}
      </div>
    </div>
  );
});

// ---------------------------------------------------------------------------
// SideInput — paired input + unit dropdown + copy button.
// ---------------------------------------------------------------------------

type Tone = "imperial" | "metric";

function SideInput({
  side,
  label,
  tone,
  units,
  unit,
  onUnitChange,
  text,
  onTextChange,
  onFocus,
  ariaLabel,
}: {
  side: "left" | "right";
  label: string;
  tone: Tone;
  units: Record<string, { id: string; label: string; symbol: string }>;
  unit: string;
  onUnitChange: (id: string) => void;
  text: string;
  onTextChange: (t: string) => void;
  onFocus: () => void;
  ariaLabel: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const accent =
    tone === "imperial"
      ? "ring-imperial/40 focus-within:ring-imperial"
      : "ring-metric/40 focus-within:ring-metric";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "text-xs font-semibold uppercase tracking-wide",
            tone === "imperial" ? "text-imperial-deep dark:text-imperial-soft" : "text-metric-deep dark:text-metric-soft",
          )}
        >
          {label}
        </span>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <div className={cn("relative rounded-md ring-2 ring-transparent transition-shadow", accent)}>
          <Input
            inputMode="decimal"
            value={text}
            placeholder="—"
            onChange={(e) => onTextChange(e.target.value)}
            onFocus={onFocus}
            aria-label={ariaLabel}
            className={cn(
              "pr-10 font-semibold text-lg",
              side === "right" ? "text-foreground" : "text-foreground",
            )}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1 h-10 w-10"
            aria-label={copied ? "Copied" : "Copy value"}
            disabled={!text}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1200);
              } catch {
                /* no clipboard available */
              }
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
        <Select value={unit} onValueChange={onUnitChange}>
          <SelectTrigger className="w-[8.5rem]" aria-label={`${label} unit`}>
            <SelectValue placeholder="Unit" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(units).map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.symbol} — {u.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
