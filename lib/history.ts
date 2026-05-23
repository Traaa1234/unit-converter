import type { CategoryId } from "./conversions";

/**
 * Local-storage history of the last 10 conversions.
 *
 * SSR-safe: every function checks for `window` before touching storage.
 */

const KEY = "unit-converter:history";
const MAX_ENTRIES = 10;

export type HistoryEntry = {
  ts: number;
  uiCategoryId: string;
  subtype?: CategoryId;
  fromUnit: string;
  toUnit: string;
  /** Stored as the user typed it, so we can repopulate the input. */
  value: number;
  result: number;
};

export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_ENTRIES) : [];
  } catch {
    return [];
  }
}

export function addHistoryEntry(entry: Omit<HistoryEntry, "ts">): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  if (!Number.isFinite(entry.value) || !Number.isFinite(entry.result)) {
    return getHistory();
  }
  const current = getHistory();
  // Drop any identical previous entry (same category/subtype/units/value)
  // before prepending — avoids dupes when the user pauses typing twice.
  const filtered = current.filter(
    (e) =>
      !(
        e.uiCategoryId === entry.uiCategoryId &&
        e.subtype === entry.subtype &&
        e.fromUnit === entry.fromUnit &&
        e.toUnit === entry.toUnit &&
        e.value === entry.value
      ),
  );
  const next: HistoryEntry[] = [{ ts: Date.now(), ...entry }, ...filtered].slice(0, MAX_ENTRIES);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* quota or privacy mode — silently ignore */
  }
  return next;
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
