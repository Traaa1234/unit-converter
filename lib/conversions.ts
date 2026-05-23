// All numeric conversion factors live here. UI components must NEVER multiply by
// a raw factor — go through `convert()`.
//
// Sources cited inline:
//   NIST SP 811 (2008): https://physics.nist.gov/cuu/pdf/sp811.pdf
//   NIST HB 44 / international yard & pound agreement (1959): inch = 0.0254 m exactly
//   IHO / ISO 80000-3: nautical mile = 1852 m exactly
//   BIPM SI brochure 9th ed.

export type UnitSystem = "imperial" | "metric" | "other";

export type Unit = {
  id: string;
  label: string;
  symbol: string;
  system: UnitSystem;
};

export type LinearUnit = Unit & {
  /** Multiplicative factor to convert this unit into the category's base unit. */
  toBase: number;
};

export type LinearCategory = {
  kind: "linear";
  baseUnit: string;
  baseSymbol: string;
  units: Record<string, LinearUnit>;
};

export type FormulaCategory = {
  kind: "formula";
  /** Symbolic "base" name for documentation only. */
  baseUnit: string;
  units: Record<string, Unit>;
  toBase: (value: number, fromUnit: string) => number;
  fromBase: (value: number, toUnit: string) => number;
};

export type LookupCategory = {
  kind: "lookup";
  units: Record<string, Unit>;
  table: Array<Record<string, number>>;
};

export type Category = LinearCategory | FormulaCategory | LookupCategory;

export type CategoryId =
  | "length"
  | "weight"
  | "volume_liquid"
  | "volume_cooking"
  | "temperature"
  | "area"
  | "speed"
  | "pressure"
  | "energy"
  | "power"
  | "fuel_economy"
  | "shoes_men"
  | "shoes_women"
  | "shoes_kids"
  | "shirts"
  | "pants_waist"
  | "cooking_temp"
  | "tire_pressure"
  | "height";

// ---------------------------------------------------------------------------
// LENGTH (base = meter)
// ---------------------------------------------------------------------------
const length: LinearCategory = {
  kind: "linear",
  baseUnit: "meter",
  baseSymbol: "m",
  units: {
    inch: { id: "inch", label: "inches", symbol: "in", system: "imperial", toBase: 0.0254 }, // NIST: exact
    foot: { id: "foot", label: "feet", symbol: "ft", system: "imperial", toBase: 0.3048 }, // = 12 × 0.0254, exact
    yard: { id: "yard", label: "yards", symbol: "yd", system: "imperial", toBase: 0.9144 }, // = 3 × 0.3048, exact
    mile: { id: "mile", label: "miles", symbol: "mi", system: "imperial", toBase: 1609.344 }, // = 5280 × 0.3048, exact
    nautical_mile: {
      id: "nautical_mile",
      label: "nautical miles",
      symbol: "nmi",
      system: "other",
      toBase: 1852, // ISO 80000-3, exact
    },
    cm: { id: "cm", label: "centimeters", symbol: "cm", system: "metric", toBase: 0.01 },
    m: { id: "m", label: "meters", symbol: "m", system: "metric", toBase: 1 },
    km: { id: "km", label: "kilometers", symbol: "km", system: "metric", toBase: 1000 },
  },
};

// ---------------------------------------------------------------------------
// WEIGHT / MASS (base = kilogram)
// ---------------------------------------------------------------------------
const weight: LinearCategory = {
  kind: "linear",
  baseUnit: "kilogram",
  baseSymbol: "kg",
  units: {
    ounce: { id: "ounce", label: "ounces", symbol: "oz", system: "imperial", toBase: 0.028349523125 }, // exact (av. ounce)
    pound: { id: "pound", label: "pounds", symbol: "lb", system: "imperial", toBase: 0.45359237 }, // NIST: exact
    stone: { id: "stone", label: "stones", symbol: "st", system: "imperial", toBase: 6.35029318 }, // = 14 × 0.45359237
    ton_us: { id: "ton_us", label: "US tons", symbol: "ton", system: "imperial", toBase: 907.18474 }, // 2000 lb
    gram: { id: "gram", label: "grams", symbol: "g", system: "metric", toBase: 0.001 },
    kilogram: { id: "kilogram", label: "kilograms", symbol: "kg", system: "metric", toBase: 1 },
    tonne: { id: "tonne", label: "metric tonnes", symbol: "t", system: "metric", toBase: 1000 },
  },
};

// ---------------------------------------------------------------------------
// VOLUME — LIQUID (base = liter)
// ---------------------------------------------------------------------------
const volume_liquid: LinearCategory = {
  kind: "linear",
  baseUnit: "liter",
  baseSymbol: "L",
  units: {
    fl_oz_us: { id: "fl_oz_us", label: "US fluid ounces", symbol: "fl oz", system: "imperial", toBase: 0.0295735295625 }, // exact = US gal / 128
    cup_us: { id: "cup_us", label: "US cups", symbol: "cup", system: "imperial", toBase: 0.2365882365 }, // = 8 × fl oz
    pint_us: { id: "pint_us", label: "US pints", symbol: "pt", system: "imperial", toBase: 0.473176473 }, // = 16 × fl oz
    quart_us: { id: "quart_us", label: "US quarts", symbol: "qt", system: "imperial", toBase: 0.946352946 }, // = 32 × fl oz
    gallon_us: { id: "gallon_us", label: "US gallons", symbol: "gal", system: "imperial", toBase: 3.785411784 }, // exact
    gallon_uk: { id: "gallon_uk", label: "UK gallons", symbol: "gal (UK)", system: "imperial", toBase: 4.54609 }, // exact, imperial
    ml: { id: "ml", label: "milliliters", symbol: "ml", system: "metric", toBase: 0.001 },
    L: { id: "L", label: "liters", symbol: "L", system: "metric", toBase: 1 },
  },
};

// ---------------------------------------------------------------------------
// VOLUME — COOKING (base = milliliter)
// ---------------------------------------------------------------------------
const volume_cooking: LinearCategory = {
  kind: "linear",
  baseUnit: "milliliter",
  baseSymbol: "ml",
  units: {
    tsp_us: { id: "tsp_us", label: "US teaspoons", symbol: "tsp", system: "imperial", toBase: 4.92892159375 }, // = US fl oz / 6
    tbsp_us: { id: "tbsp_us", label: "US tablespoons", symbol: "tbsp", system: "imperial", toBase: 14.78676478125 }, // = 3 × tsp
    ml: { id: "ml", label: "milliliters", symbol: "ml", system: "metric", toBase: 1 },
  },
};

// ---------------------------------------------------------------------------
// TEMPERATURE (formula, base = Kelvin)
// ---------------------------------------------------------------------------
const temperature: FormulaCategory = {
  kind: "formula",
  baseUnit: "kelvin",
  units: {
    F: { id: "F", label: "Fahrenheit", symbol: "°F", system: "imperial" },
    C: { id: "C", label: "Celsius", symbol: "°C", system: "metric" },
    K: { id: "K", label: "Kelvin", symbol: "K", system: "metric" },
  },
  toBase: (v, from) => {
    if (from === "F") return (v - 32) * (5 / 9) + 273.15;
    if (from === "C") return v + 273.15;
    if (from === "K") return v;
    throw new Error(`Unknown temperature unit: ${from}`);
  },
  fromBase: (k, to) => {
    if (to === "F") return (k - 273.15) * (9 / 5) + 32;
    if (to === "C") return k - 273.15;
    if (to === "K") return k;
    throw new Error(`Unknown temperature unit: ${to}`);
  },
};

// ---------------------------------------------------------------------------
// AREA (base = m²)
// ---------------------------------------------------------------------------
const area: LinearCategory = {
  kind: "linear",
  baseUnit: "square meter",
  baseSymbol: "m²",
  units: {
    sq_in: { id: "sq_in", label: "square inches", symbol: "in²", system: "imperial", toBase: 0.00064516 }, // = 0.0254²
    sq_ft: { id: "sq_ft", label: "square feet", symbol: "ft²", system: "imperial", toBase: 0.09290304 }, // = 0.3048²
    sq_yd: { id: "sq_yd", label: "square yards", symbol: "yd²", system: "imperial", toBase: 0.83612736 }, // = 0.9144²
    acre: { id: "acre", label: "acres", symbol: "ac", system: "imperial", toBase: 4046.8564224 }, // = 43560 × sq_ft
    sq_mi: { id: "sq_mi", label: "square miles", symbol: "mi²", system: "imperial", toBase: 2589988.110336 }, // = 1609.344²
    sq_m: { id: "sq_m", label: "square meters", symbol: "m²", system: "metric", toBase: 1 },
    hectare: { id: "hectare", label: "hectares", symbol: "ha", system: "metric", toBase: 10000 },
    sq_km: { id: "sq_km", label: "square kilometers", symbol: "km²", system: "metric", toBase: 1000000 },
  },
};

// ---------------------------------------------------------------------------
// SPEED (base = m/s)
// ---------------------------------------------------------------------------
const speed: LinearCategory = {
  kind: "linear",
  baseUnit: "meters per second",
  baseSymbol: "m/s",
  units: {
    mph: { id: "mph", label: "miles per hour", symbol: "mph", system: "imperial", toBase: 0.44704 }, // = 1609.344 / 3600
    knot: { id: "knot", label: "knots", symbol: "kn", system: "other", toBase: 0.5144444444444444 }, // = 1852 / 3600
    km_per_h: { id: "km_per_h", label: "kilometers per hour", symbol: "km/h", system: "metric", toBase: 0.2777777777777778 }, // = 1000 / 3600
    m_per_s: { id: "m_per_s", label: "meters per second", symbol: "m/s", system: "metric", toBase: 1 },
  },
};

// ---------------------------------------------------------------------------
// PRESSURE (base = Pa)
// ---------------------------------------------------------------------------
const pressure: LinearCategory = {
  kind: "linear",
  baseUnit: "pascal",
  baseSymbol: "Pa",
  units: {
    psi: { id: "psi", label: "pounds per square inch", symbol: "psi", system: "imperial", toBase: 6894.757293168361 }, // NIST SP 811
    inHg: { id: "inHg", label: "inches of mercury", symbol: "inHg", system: "imperial", toBase: 3386.389 }, // NIST conventional inHg
    Pa: { id: "Pa", label: "pascals", symbol: "Pa", system: "metric", toBase: 1 },
    hPa: { id: "hPa", label: "hectopascals", symbol: "hPa", system: "metric", toBase: 100 },
    kPa: { id: "kPa", label: "kilopascals", symbol: "kPa", system: "metric", toBase: 1000 },
    bar: { id: "bar", label: "bar", symbol: "bar", system: "metric", toBase: 100000 }, // exact, by definition
  },
};

// ---------------------------------------------------------------------------
// ENERGY (base = J)
// ---------------------------------------------------------------------------
const energy: LinearCategory = {
  kind: "linear",
  baseUnit: "joule",
  baseSymbol: "J",
  units: {
    btu_it: { id: "btu_it", label: "BTU (IT)", symbol: "BTU", system: "imperial", toBase: 1055.05585262 }, // ISO 31-4: IT btu exact
    cal_it: { id: "cal_it", label: "calories (IT)", symbol: "cal", system: "other", toBase: 4.1868 }, // exact, IT calorie
    kcal_it: { id: "kcal_it", label: "kilocalories (IT)", symbol: "kcal", system: "other", toBase: 4186.8 },
    J: { id: "J", label: "joules", symbol: "J", system: "metric", toBase: 1 },
    kJ: { id: "kJ", label: "kilojoules", symbol: "kJ", system: "metric", toBase: 1000 },
    MJ: { id: "MJ", label: "megajoules", symbol: "MJ", system: "metric", toBase: 1000000 },
    kWh: { id: "kWh", label: "kilowatt-hours", symbol: "kWh", system: "metric", toBase: 3600000 }, // = 3600 kJ, exact
  },
};

// ---------------------------------------------------------------------------
// POWER (base = W)
// ---------------------------------------------------------------------------
const power: LinearCategory = {
  kind: "linear",
  baseUnit: "watt",
  baseSymbol: "W",
  units: {
    hp_mech: { id: "hp_mech", label: "horsepower (mechanical)", symbol: "hp", system: "imperial", toBase: 745.6998715822702 }, // 550 ft·lbf/s
    W: { id: "W", label: "watts", symbol: "W", system: "metric", toBase: 1 },
    kW: { id: "kW", label: "kilowatts", symbol: "kW", system: "metric", toBase: 1000 },
  },
};

// ---------------------------------------------------------------------------
// FUEL ECONOMY (formula, base = L/100km — chosen so metric is the canonical form)
// Note: this is an inverse relationship. higher mpg = lower L/100km.
// ---------------------------------------------------------------------------
const MPG_US_TO_L100KM = 235.21458331452; // 100 × 3.785411784 / 1.609344
const MPG_UK_TO_L100KM = 282.4809362; // 100 × 4.54609 / 1.609344

const fuel_economy: FormulaCategory = {
  kind: "formula",
  baseUnit: "L/100km",
  units: {
    mpg_us: { id: "mpg_us", label: "miles per US gallon", symbol: "mpg", system: "imperial" },
    mpg_uk: { id: "mpg_uk", label: "miles per UK gallon", symbol: "mpg (UK)", system: "imperial" },
    l_per_100km: { id: "l_per_100km", label: "liters per 100 km", symbol: "L/100km", system: "metric" },
    km_per_l: { id: "km_per_l", label: "kilometers per liter", symbol: "km/L", system: "metric" },
  },
  toBase: (v, from) => {
    if (v === 0) return Infinity;
    if (from === "mpg_us") return MPG_US_TO_L100KM / v;
    if (from === "mpg_uk") return MPG_UK_TO_L100KM / v;
    if (from === "km_per_l") return 100 / v;
    if (from === "l_per_100km") return v;
    throw new Error(`Unknown fuel-economy unit: ${from}`);
  },
  fromBase: (l100, to) => {
    if (l100 === 0) return Infinity;
    if (to === "mpg_us") return MPG_US_TO_L100KM / l100;
    if (to === "mpg_uk") return MPG_UK_TO_L100KM / l100;
    if (to === "km_per_l") return 100 / l100;
    if (to === "l_per_100km") return l100;
    throw new Error(`Unknown fuel-economy unit: ${to}`);
  },
};

// ---------------------------------------------------------------------------
// SHOE SIZES — lookup tables, approximate consumer-grade mappings.
// Sources: standard footwear conversion charts (e.g., ISO/TS 19407). EU sizing
// uses the Paris point system; UK sizing the inch-barleycorn system. Adult
// US ↔ UK women differs from men by 1.5 size offset.
// ---------------------------------------------------------------------------
const shoes_men: LookupCategory = {
  kind: "lookup",
  units: {
    us: { id: "us", label: "US (men's)", symbol: "US", system: "imperial" },
    eu: { id: "eu", label: "EU", symbol: "EU", system: "metric" },
    uk: { id: "uk", label: "UK (men's)", symbol: "UK", system: "other" },
  },
  table: [
    { us: 6, eu: 39, uk: 5.5 },
    { us: 7, eu: 40, uk: 6.5 },
    { us: 8, eu: 41, uk: 7.5 },
    { us: 9, eu: 42, uk: 8.5 },
    { us: 10, eu: 43, uk: 9.5 },
    { us: 11, eu: 44.5, uk: 10.5 },
    { us: 12, eu: 45.5, uk: 11.5 },
    { us: 13, eu: 46.5, uk: 12.5 },
  ],
};

const shoes_women: LookupCategory = {
  kind: "lookup",
  units: {
    us: { id: "us", label: "US (women's)", symbol: "US", system: "imperial" },
    eu: { id: "eu", label: "EU", symbol: "EU", system: "metric" },
    uk: { id: "uk", label: "UK (women's)", symbol: "UK", system: "other" },
  },
  table: [
    { us: 5, eu: 35.5, uk: 2.5 },
    { us: 6, eu: 36.5, uk: 3.5 },
    { us: 7, eu: 37.5, uk: 4.5 },
    { us: 8, eu: 38.5, uk: 5.5 },
    { us: 9, eu: 39.5, uk: 6.5 },
    { us: 10, eu: 40.5, uk: 7.5 },
    { us: 11, eu: 41.5, uk: 8.5 },
    { us: 12, eu: 42.5, uk: 9.5 },
  ],
};

const shoes_kids: LookupCategory = {
  kind: "lookup",
  units: {
    us: { id: "us", label: "US (kids')", symbol: "US", system: "imperial" },
    eu: { id: "eu", label: "EU", symbol: "EU", system: "metric" },
    uk: { id: "uk", label: "UK (kids')", symbol: "UK", system: "other" },
  },
  // Simplified monotonic table for the toddler→youth range. Real kids' sizing
  // restarts at "1 Youth" after "13 Little Kid" — phase-1 viz ignores that.
  table: [
    { us: 9, eu: 26, uk: 8.5 },
    { us: 10, eu: 27, uk: 9.5 },
    { us: 11, eu: 28, uk: 10.5 },
    { us: 12, eu: 30, uk: 11.5 },
    { us: 13, eu: 31, uk: 12.5 },
  ],
};

// ---------------------------------------------------------------------------
// SHIRTS — neck circumference in inches/cm (linear).
// Alpha sizes (S/M/L/XL) live in categories.ts as anchor labels.
// ---------------------------------------------------------------------------
const shirts: LinearCategory = {
  kind: "linear",
  baseUnit: "centimeter",
  baseSymbol: "cm",
  units: {
    neck_in: { id: "neck_in", label: "neck (inches)", symbol: "in", system: "imperial", toBase: 2.54 },
    neck_cm: { id: "neck_cm", label: "neck (cm)", symbol: "cm", system: "metric", toBase: 1 },
  },
};

// ---------------------------------------------------------------------------
// PANTS WAIST — waist circumference in inches/cm (linear).
// ---------------------------------------------------------------------------
const pants_waist: LinearCategory = {
  kind: "linear",
  baseUnit: "centimeter",
  baseSymbol: "cm",
  units: {
    waist_in: { id: "waist_in", label: "waist (inches)", symbol: "in", system: "imperial", toBase: 2.54 },
    waist_cm: { id: "waist_cm", label: "waist (cm)", symbol: "cm", system: "metric", toBase: 1 },
  },
};

// ---------------------------------------------------------------------------
// COOKING TEMPERATURES — lookup (Gas-mark mappings are conventional rather
// than purely numeric). C values are the rounded "convenient" cooking temps.
// ---------------------------------------------------------------------------
const cooking_temp: LookupCategory = {
  kind: "lookup",
  units: {
    f: { id: "f", label: "Fahrenheit", symbol: "°F", system: "imperial" },
    c: { id: "c", label: "Celsius", symbol: "°C", system: "metric" },
    gas: { id: "gas", label: "Gas mark", symbol: "gas", system: "other" },
  },
  table: [
    { f: 225, c: 110, gas: 0.25 },
    { f: 250, c: 130, gas: 0.5 },
    { f: 275, c: 140, gas: 1 },
    { f: 300, c: 150, gas: 2 },
    { f: 325, c: 170, gas: 3 },
    { f: 350, c: 180, gas: 4 },
    { f: 375, c: 190, gas: 5 },
    { f: 400, c: 200, gas: 6 },
    { f: 425, c: 220, gas: 7 },
    { f: 450, c: 230, gas: 8 },
    { f: 475, c: 240, gas: 9 },
  ],
};

// ---------------------------------------------------------------------------
// TIRE PRESSURE (base = Pa) — narrowed pressure unit set common on tires.
// ---------------------------------------------------------------------------
const tire_pressure: LinearCategory = {
  kind: "linear",
  baseUnit: "pascal",
  baseSymbol: "Pa",
  units: {
    psi: { id: "psi", label: "pounds per square inch", symbol: "psi", system: "imperial", toBase: 6894.757293168361 },
    bar: { id: "bar", label: "bar", symbol: "bar", system: "metric", toBase: 100000 },
    kPa: { id: "kPa", label: "kilopascals", symbol: "kPa", system: "metric", toBase: 1000 },
  },
};

// ---------------------------------------------------------------------------
// HEIGHT (base = cm) — body height, separate from generic length so it can get
// its own silhouette viz and compound ft/in display.
// ---------------------------------------------------------------------------
const height: LinearCategory = {
  kind: "linear",
  baseUnit: "centimeter",
  baseSymbol: "cm",
  units: {
    in: { id: "in", label: "inches", symbol: "in", system: "imperial", toBase: 2.54 },
    ft: { id: "ft", label: "feet", symbol: "ft", system: "imperial", toBase: 30.48 },
    cm: { id: "cm", label: "centimeters", symbol: "cm", system: "metric", toBase: 1 },
    m: { id: "m", label: "meters", symbol: "m", system: "metric", toBase: 100 },
  },
};

// ---------------------------------------------------------------------------
// REGISTRY
// ---------------------------------------------------------------------------
export const categoryRegistry: Record<CategoryId, Category> = {
  length,
  weight,
  volume_liquid,
  volume_cooking,
  temperature,
  area,
  speed,
  pressure,
  energy,
  power,
  fuel_economy,
  shoes_men,
  shoes_women,
  shoes_kids,
  shirts,
  pants_waist,
  cooking_temp,
  tire_pressure,
  height,
};

export function getCategory(id: CategoryId): Category {
  const c = categoryRegistry[id];
  if (!c) throw new Error(`Unknown category: ${id}`);
  return c;
}

export function getUnits(id: CategoryId): Record<string, Unit> {
  return getCategory(id).units;
}

// ---------------------------------------------------------------------------
// CORE CONVERT
// ---------------------------------------------------------------------------
export function convert(
  categoryId: CategoryId,
  value: number,
  fromUnit: string,
  toUnit: string,
): number {
  if (!Number.isFinite(value)) return NaN;
  const cat = getCategory(categoryId);
  if (fromUnit === toUnit) return value;

  if (cat.kind === "linear") {
    const from = cat.units[fromUnit];
    const to = cat.units[toUnit];
    if (!from) throw new Error(`Unknown unit in ${categoryId}: ${fromUnit}`);
    if (!to) throw new Error(`Unknown unit in ${categoryId}: ${toUnit}`);
    return (value * from.toBase) / to.toBase;
  }

  if (cat.kind === "formula") {
    if (!cat.units[fromUnit]) throw new Error(`Unknown unit in ${categoryId}: ${fromUnit}`);
    if (!cat.units[toUnit]) throw new Error(`Unknown unit in ${categoryId}: ${toUnit}`);
    return cat.fromBase(cat.toBase(value, fromUnit), toUnit);
  }

  // lookup
  if (!cat.units[fromUnit]) throw new Error(`Unknown unit in ${categoryId}: ${fromUnit}`);
  if (!cat.units[toUnit]) throw new Error(`Unknown unit in ${categoryId}: ${toUnit}`);
  return lookupConvert(cat.table, value, fromUnit, toUnit);
}

function lookupConvert(
  rows: Array<Record<string, number>>,
  value: number,
  fromUnit: string,
  toUnit: string,
): number {
  if (rows.length === 0) return NaN;
  const sorted = [...rows].sort((a, b) => a[fromUnit] - b[fromUnit]);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  // Clamp outside the table range — better than extrapolating into nonsense.
  if (value <= first[fromUnit]) return first[toUnit];
  if (value >= last[fromUnit]) return last[toUnit];

  for (let i = 0; i < sorted.length - 1; i++) {
    const lo = sorted[i];
    const hi = sorted[i + 1];
    if (value >= lo[fromUnit] && value <= hi[fromUnit]) {
      const span = hi[fromUnit] - lo[fromUnit];
      if (span === 0) return lo[toUnit];
      const t = (value - lo[fromUnit]) / span;
      return lo[toUnit] + t * (hi[toUnit] - lo[toUnit]);
    }
  }
  return first[toUnit]; // unreachable
}

// ---------------------------------------------------------------------------
// BMI — body measurements helper. Not a "unit conversion" but lives here so
// the UI body-measurements tab has one place to source from.
// BMI = weight(kg) / height(m)²
// ---------------------------------------------------------------------------
export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

export function computeBMI(heightCm: number, weightKg: number): number {
  if (!Number.isFinite(heightCm) || heightCm <= 0) return NaN;
  if (!Number.isFinite(weightKg) || weightKg <= 0) return NaN;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function bmiCategory(bmi: number): BmiCategory | null {
  if (!Number.isFinite(bmi) || bmi <= 0) return null;
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "overweight";
  return "obese";
}
