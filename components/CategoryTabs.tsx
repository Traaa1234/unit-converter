"use client";

import * as React from "react";
import * as Icons from "lucide-react";
import { uiCategories } from "@/lib/categories";
import { cn } from "@/lib/utils";

type Props = {
  active: string;
  onChange: (id: string) => void;
  orientation?: "horizontal" | "vertical";
  className?: string;
};

export function CategoryTabs({
  active,
  onChange,
  orientation = "horizontal",
  className,
}: Props) {
  if (orientation === "vertical") {
    return (
      <nav
        role="tablist"
        aria-label="Conversion categories"
        aria-orientation="vertical"
        className={cn("flex flex-col gap-0.5", className)}
      >
        {uiCategories.map((cat) => {
          const Icon = lookupIcon(cat.iconName);
          const isActive = cat.id === active;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(cat.id)}
              className={cn(
                "group flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                "border border-transparent text-left",
                isActive
                  ? "bg-card text-foreground border-border shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive
                    ? "text-imperial-deep dark:text-imperial"
                    : "text-muted-foreground/70 group-hover:text-foreground",
                )}
              />
              <span className="truncate">{cat.label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  // Horizontal — mobile / narrow screens.
  return (
    <div className={cn("-mx-4 overflow-x-auto px-4 pb-1", className)}>
      <nav
        role="tablist"
        aria-label="Conversion categories"
        className="flex w-max gap-1 sm:gap-1.5"
      >
        {uiCategories.map((cat) => {
          const Icon = lookupIcon(cat.iconName);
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

function lookupIcon(name: string) {
  const lookup = Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>;
  return lookup[name] ?? Icons.Circle;
}
