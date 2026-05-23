import { Lightbulb } from "lucide-react";

export function MemoryTip({ tip }: { tip: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-imperial/15 text-imperial-deep dark:bg-imperial/20 dark:text-imperial-soft">
          <Lightbulb className="h-4 w-4" />
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Memory tip
          </div>
          <p className="mt-0.5 text-sm text-foreground/90">{tip}</p>
        </div>
      </div>
    </div>
  );
}
