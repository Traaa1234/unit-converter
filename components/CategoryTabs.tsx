"use client";

import * as React from "react";
import * as Icons from "lucide-react";
import { uiCategories } from "@/lib/categories";
import { cn } from "@/lib/utils";

type Props = {
  active: string;
  onChange: (id: string) => void;
};

export function CategoryTabs({ active, onChange }: Props) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-1">
      <nav
        role="tablist"
        aria-label="Conversion categories"
        className="flex w-max gap-1 sm:gap-1.5"
      >
        {uiCategories.map((cat) => {
          // Lucide icon lookup. Fall back to a generic icon if not found.
          const Icon =
            (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[
              cat.iconName
            ] ?? Icons.Circle;
          const isActive = cat.id === active;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(cat.id)}
              className={cn(
                "group flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                "border border-transparent",
                isActive
                  ? "bg-card text-foreground border-border shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{cat.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
