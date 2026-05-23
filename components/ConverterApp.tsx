"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CategoryTabs } from "@/components/CategoryTabs";
import { ConverterPanel, type ConverterPanelHandle } from "@/components/ConverterPanel";
import { QuickReference } from "@/components/QuickReference";
import { MemoryTip } from "@/components/MemoryTip";
import { HistoryPanel } from "@/components/HistoryPanel";
import { decodeState, encodeState, defaultStateFor } from "@/lib/url-state";
import {
  addHistoryEntry,
  clearHistory,
  getHistory,
  type HistoryEntry,
} from "@/lib/history";
import { getUiCategory, uiCategories, type QuickRefChip } from "@/lib/categories";

export function ConverterApp() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, setState] = React.useState(() => decodeState(searchParams.toString()));
  const [history, setHistory] = React.useState<HistoryEntry[]>([]);
  const panelRef = React.useRef<ConverterPanelHandle>(null);

  // Pull history out of localStorage after mount (SSR-safe).
  React.useEffect(() => {
    setHistory(getHistory());
  }, []);

  const uiCategory = getUiCategory(state.uiCategoryId);

  React.useEffect(() => {
    const next = encodeState({
      uiCategoryId: state.uiCategoryId,
      subtype: state.subtype,
      fromUnit: state.fromUnit,
      toUnit: state.toUnit,
      value: state.value,
    });
    if (next !== searchParams.toString()) {
      router.replace(`${pathname}?${next}`, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.uiCategoryId, state.subtype, state.fromUnit, state.toUnit, state.value]);

  const visibleChips: QuickRefChip[] = React.useMemo(() => {
    if (!uiCategory.subtypes) return uiCategory.quickRef;
    return uiCategory.quickRef.filter(
      (chip) => !chip.categoryId || chip.categoryId === state.subtype,
    );
  }, [uiCategory, state.subtype]);

  return (
    <main className="min-h-screen">
      <header className="border-b border-border bg-card/60 backdrop-blur">
        <div className="container flex items-center justify-between gap-4 py-3">
          <div>
            <h1 className="text-base font-bold tracking-tight sm:text-lg">Unit Converter</h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Imperial ↔ metric, with visual memory aids.
            </p>
          </div>
          <ThemeToggle />
        </div>
        {/* Horizontal-scroll tabs for narrow screens. Hidden on lg+ where the
            left sidebar takes over. */}
        <div className="container lg:hidden">
          <CategoryTabs
            active={state.uiCategoryId}
            onChange={(id) => setState(defaultStateFor(id))}
          />
        </div>
      </header>

      <div className="container grid gap-6 py-6 lg:grid-cols-[200px_minmax(0,1fr)_320px]">
        {/* Vertical sidebar on lg+ */}
        <aside className="hidden lg:block lg:sticky lg:top-4 lg:self-start" aria-label="Categories">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 px-1">
            Categories
          </div>
          <CategoryTabs
            active={state.uiCategoryId}
            onChange={(id) => setState(defaultStateFor(id))}
            orientation="vertical"
          />
        </aside>

        <section aria-label={`${uiCategory.label} converter`} className="space-y-4 min-w-0">
          <ConverterPanel
            key={state.uiCategoryId}
            ref={panelRef}
            uiCategory={uiCategory}
            initial={{
              subtype: state.subtype,
              fromUnit: state.fromUnit,
              toUnit: state.toUnit,
              value: state.value,
            }}
            onSettle={(snapshot) => {
              setState((prev) => ({
                ...prev,
                subtype: snapshot.subtype,
                fromUnit: snapshot.fromUnit,
                toUnit: snapshot.toUnit,
                value: snapshot.value,
              }));
              const numeric = Number(snapshot.value.replace(",", "."));
              if (
                snapshot.value !== "" &&
                Number.isFinite(numeric) &&
                Number.isFinite(snapshot.result)
              ) {
                const updated = addHistoryEntry({
                  uiCategoryId: state.uiCategoryId,
                  subtype: snapshot.subtype,
                  fromUnit: snapshot.fromUnit,
                  toUnit: snapshot.toUnit,
                  value: numeric,
                  result: snapshot.result,
                });
                setHistory(updated);
              }
            }}
          />
          <HistoryPanel
            entries={history}
            onApply={(entry) => {
              setState({
                uiCategoryId: entry.uiCategoryId,
                subtype: entry.subtype,
                fromUnit: entry.fromUnit,
                toUnit: entry.toUnit,
                value: String(entry.value),
              });
            }}
            onClear={() => {
              clearHistory();
              setHistory([]);
            }}
          />
        </section>

        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <MemoryTip tip={uiCategory.memoryTip} />
          <QuickReference
            chips={visibleChips}
            onApply={(chip) => panelRef.current?.applyChip(chip)}
          />
        </aside>
      </div>

      <footer className="border-t border-border bg-muted/30 py-6">
        <div className="container text-xs text-muted-foreground">
          <p>
            {uiCategories.length} categories · conversions sourced from NIST SP 811 and ISO 80000.
            Memory tips are mnemonics, not exact.
          </p>
        </div>
      </footer>
    </main>
  );
}
