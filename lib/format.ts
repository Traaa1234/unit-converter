/**
 * Number formatting helpers used across the converter UI.
 *
 * Default display: 4 significant figures. Toggleable "full precision" mode
 * shows up to 12 digits. NaN and Infinity render as friendly placeholders.
 */

export type PrecisionMode = "sig4" | "full";

export function formatValue(value: number, mode: PrecisionMode = "sig4"): string {
  if (!Number.isFinite(value)) {
    if (Number.isNaN(value)) return "—";
    return value > 0 ? "∞" : "−∞";
  }
  if (value === 0) return "0";

  const sign = value < 0 ? "−" : "";
  const abs = Math.abs(value);

  if (mode === "full") {
    // Up to 12 sig digits, dropping trailing zeros.
    return sign + stripTrailingZeros(abs.toPrecision(12));
  }

  // sig4: scientific notation outside a comfortable range, otherwise fixed.
  if (abs >= 1e6 || abs < 1e-3) {
    return sign + stripTrailingZeros(abs.toExponential(3));
  }
  // toPrecision(4), then strip trailing zeros for readability.
  return sign + stripTrailingZeros(abs.toPrecision(4));
}

function stripTrailingZeros(s: string): string {
  // Don't touch exponential notation; just clean fixed parts of it.
  if (s.includes("e")) {
    const [mantissa, exp] = s.split("e");
    return `${stripTrailingZeros(mantissa)}e${exp}`;
  }
  if (!s.includes(".")) return s;
  return s.replace(/\.?0+$/, "");
}

/**
 * Parse a user-typed numeric string. Returns `null` for empty input,
 * `NaN` for unparseable input.
 */
export function parseUserNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  // Accept European decimal commas as a convenience.
  const normalized = trimmed.replace(",", ".").replace("−", "-");
  const n = Number(normalized);
  return n;
}

/**
 * Pretty-print a height in centimeters as "ft' in"" — used by the
 * body-measurements tab.
 */
export function formatHeightFeetInches(cm: number): string {
  if (!Number.isFinite(cm) || cm <= 0) return "—";
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches - feet * 12;
  return `${feet}' ${inches.toFixed(1)}"`;
}
