"use client";

import * as React from "react";
import { History, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatValue } from "@/lib/format";
import { getCategory } from "@/lib/conversions";
import { getUiCategory } from "@/lib/categories";
import type { HistoryEntry } from "@/lib/history";

type Props = {
  entries: HistoryEntry[];
  onApply: (entry: HistoryEntry) => void;
  onClear: () => void;
};

function relativeTime(ts: number, now: number): string {
  const diff = Math.max(0, now - ts);
  if (diff < 60_000) return "just now";
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function HistoryPanel({ entries, onApply, onClear }: Props) {
  // Re-tick the relative-time labels once a minute without touching localStorage.
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <History className="h-3.5 w-3.5" />
          Recent conversions
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Conversions you make will appear here. Saved locally to your browser.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <History className="h-3.5 w-3.5" />
          Recent conversions
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          aria-label="Clear history"
          className="h-7 text-xs text-muted-foreground hover:text-foreground"
        >
          <Trash2 className="mr-1 h-3.5 w-3.5" />
          Clear
        </Button>
      </div>
      <ul className="divide-y divide-border">
        {entries.map((e) => {
          const uiCat = safeUiCategory(e.uiCategoryId);
          const internal = e.subtype ?? uiCat?.internal;
          const cat = internal ? safeInternalCategory(internal) : undefined;
          const fromSym = cat?.units[e.fromUnit]?.symbol ?? e.fromUnit;
          const toSym = cat?.units[e.toUnit]?.symbol ?? e.toUnit;
          return (
            <li key={`${e.ts}-${e.uiCategoryId}-${e.fromUnit}-${e.toUnit}-${e.value}`}>
              <button
                className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                onClick={() => onApply(e)}
              >
                <div className="min-w-0 flex-1">
                  <div className="num-tabular truncate">
                    <span className="text-foreground/90">{formatValue(e.value)} {fromSym}</span>
                    <span className="mx-1.5 text-muted-foreground">→</span>
                    <span className="text-foreground">{formatValue(e.result)} {toSym}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {uiCat?.label ?? e.uiCategoryId}
                  </div>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {relativeTime(e.ts, now)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function safeUiCategory(id: string) {
  try {
    return getUiCategory(id);
  } catch {
    return undefined;
  }
}

function safeInternalCategory(id: string) {
  try {
    return getCategory(id as Parameters<typeof getCategory>[0]);
  } catch {
    return undefined;
  }
}
