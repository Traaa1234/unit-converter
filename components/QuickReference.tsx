"use client";

import { Button } from "@/components/ui/button";
import type { QuickRefChip } from "@/lib/categories";

type Props = {
  chips: QuickRefChip[];
  onApply: (chip: QuickRefChip) => void;
};

export function QuickReference({ chips, onApply }: Props) {
  if (chips.length === 0) return null;
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Quick reference
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {chips.map((chip, i) => (
          <Button
            key={i}
            variant="chip"
            size="chip"
            onClick={() => onApply(chip)}
            className="num-tabular"
            aria-label={`Apply: ${chip.label}`}
          >
            {chip.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
