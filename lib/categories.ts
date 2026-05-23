import type { CategoryId } from "./conversions";

/**
 * UI-facing category metadata.
 *
 * The conversions library has 19 internal categories. The UI presents 15 tabs
 * — `clothing` groups the 5 lookup-style clothing categories under one tab
 * with a subtype switcher, and `body_measurements` hosts height + BMI.
 */

export type SubtypeOption = {
  /** Underlying category id in the conversions library. */
  categoryId: CategoryId;
  /** Label shown in the subtype switcher. */
  label: string;
  /** Default from/to units for this subtype. */
  defaultFrom: string;
  defaultTo: string;
};

export type QuickRefChip = {
  /** Optional override: which subtype this chip targets (clothing tab). */
  categoryId?: CategoryId;
  label: string;
  value: number;
  from: string;
  to: string;
};

export type UiCategory = {
  id: string;
  label: string;
  /** Lucide icon name. */
  iconName: string;
  /** Single category (most tabs). */
  internal?: CategoryId;
  /** Or grouped subtypes (clothing). */
  subtypes?: SubtypeOption[];
  /** Default from/to units when single-internal. */
  defaultFrom?: string;
  defaultTo?: string;
  memoryTip: string;
  quickRef: QuickRefChip[];
  /** Optional: include a BMI calculator sub-widget on this tab. */
  hasBMI?: boolean;
};

export const uiCategories: UiCategory[] = [
  {
    id: "length",
    label: "Length",
    iconName: "Ruler",
    internal: "length",
    defaultFrom: "mile",
    defaultTo: "km",
    memoryTip: "A meter is a yard plus a hand — 1 m ≈ 1.09 yd. For miles, take 60% of km.",
    quickRef: [
      { label: "1 in = 2.54 cm", value: 1, from: "inch", to: "cm" },
      { label: "1 ft = 30.48 cm", value: 1, from: "foot", to: "cm" },
      { label: "1 yd ≈ 0.914 m", value: 1, from: "yard", to: "m" },
      { label: "1 mile = 1.609 km", value: 1, from: "mile", to: "km" },
      { label: "1 nmi = 1.852 km", value: 1, from: "nautical_mile", to: "km" },
    ],
  },
  {
    id: "weight",
    label: "Weight",
    iconName: "Weight",
    internal: "weight",
    defaultFrom: "pound",
    defaultTo: "kilogram",
    memoryTip: "A kilo is just over 2 pounds (×2.2). 100 g ≈ ¼ pound.",
    quickRef: [
      { label: "1 oz ≈ 28.35 g", value: 1, from: "ounce", to: "gram" },
      { label: "1 lb ≈ 0.454 kg", value: 1, from: "pound", to: "kilogram" },
      { label: "1 stone = 6.35 kg", value: 1, from: "stone", to: "kilogram" },
      { label: "1 US ton = 0.907 t", value: 1, from: "ton_us", to: "tonne" },
    ],
  },
  {
    id: "volume_liquid",
    label: "Volume (liquid)",
    iconName: "GlassWater",
    internal: "volume_liquid",
    defaultFrom: "gallon_us",
    defaultTo: "L",
    memoryTip: "A US gallon is ~3.8 L. A liter is just over a US quart.",
    quickRef: [
      { label: "1 fl oz ≈ 29.6 ml", value: 1, from: "fl_oz_us", to: "ml" },
      { label: "1 cup ≈ 237 ml", value: 1, from: "cup_us", to: "ml" },
      { label: "1 pt ≈ 0.473 L", value: 1, from: "pint_us", to: "L" },
      { label: "1 US gal = 3.785 L", value: 1, from: "gallon_us", to: "L" },
      { label: "1 UK gal = 4.546 L", value: 1, from: "gallon_uk", to: "L" },
    ],
  },
  {
    id: "volume_cooking",
    label: "Volume (cooking)",
    iconName: "Soup",
    internal: "volume_cooking",
    defaultFrom: "tsp_us",
    defaultTo: "ml",
    memoryTip: "1 tsp ≈ 5 ml, 1 tbsp ≈ 15 ml. Three teaspoons make a tablespoon.",
    quickRef: [
      { label: "1 tsp ≈ 4.93 ml", value: 1, from: "tsp_us", to: "ml" },
      { label: "1 tbsp ≈ 14.79 ml", value: 1, from: "tbsp_us", to: "ml" },
      { label: "15 ml ≈ 1 tbsp", value: 15, from: "ml", to: "tbsp_us" },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    iconName: "Thermometer",
    internal: "temperature",
    defaultFrom: "F",
    defaultTo: "C",
    memoryTip: "Double Celsius and add 30 for rough Fahrenheit. 28°C ≈ 82°F; close enough for weather.",
    quickRef: [
      { label: "32°F = 0°C", value: 32, from: "F", to: "C" },
      { label: "68°F = 20°C", value: 68, from: "F", to: "C" },
      { label: "98.6°F ≈ 37°C", value: 98.6, from: "F", to: "C" },
      { label: "212°F = 100°C", value: 212, from: "F", to: "C" },
      { label: "–40°F = –40°C", value: -40, from: "F", to: "C" },
    ],
  },
  {
    id: "area",
    label: "Area",
    iconName: "Square",
    internal: "area",
    defaultFrom: "acre",
    defaultTo: "hectare",
    memoryTip: "1 acre ≈ 0.4 hectare. A football field (US) is about 1.3 acres.",
    quickRef: [
      { label: "1 sq ft = 0.0929 m²", value: 1, from: "sq_ft", to: "sq_m" },
      { label: "1 acre ≈ 0.405 ha", value: 1, from: "acre", to: "hectare" },
      { label: "1 sq mi = 2.59 km²", value: 1, from: "sq_mi", to: "sq_km" },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    iconName: "Gauge",
    internal: "speed",
    defaultFrom: "mph",
    defaultTo: "km_per_h",
    memoryTip: "Multiply mph by 1.6 for km/h. 60 mph ≈ 100 km/h (almost exactly 96.6).",
    quickRef: [
      { label: "60 mph ≈ 96.6 km/h", value: 60, from: "mph", to: "km_per_h" },
      { label: "100 km/h ≈ 62 mph", value: 100, from: "km_per_h", to: "mph" },
      { label: "1 knot ≈ 1.852 km/h", value: 1, from: "knot", to: "km_per_h" },
    ],
  },
  {
    id: "pressure",
    label: "Pressure",
    iconName: "CircleGauge",
    internal: "pressure",
    defaultFrom: "psi",
    defaultTo: "kPa",
    memoryTip: "1 atm ≈ 14.7 psi ≈ 101 kPa ≈ 1.013 bar.",
    quickRef: [
      { label: "1 atm = 14.7 psi", value: 14.7, from: "psi", to: "kPa" },
      { label: "1 bar = 100 kPa", value: 1, from: "bar", to: "kPa" },
      { label: "29.92 inHg = 1013 hPa", value: 29.92, from: "inHg", to: "hPa" },
    ],
  },
  {
    id: "energy",
    label: "Energy",
    iconName: "Zap",
    internal: "energy",
    defaultFrom: "btu_it",
    defaultTo: "kJ",
    memoryTip: "1 kcal ≈ 4.2 kJ. 1 kWh = 3.6 MJ. 1 BTU ≈ 1 kJ (slightly more).",
    quickRef: [
      { label: "1 BTU ≈ 1.055 kJ", value: 1, from: "btu_it", to: "kJ" },
      { label: "1 kcal = 4.1868 kJ", value: 1, from: "kcal_it", to: "kJ" },
      { label: "1 kWh = 3.6 MJ", value: 1, from: "kWh", to: "MJ" },
    ],
  },
  {
    id: "power",
    label: "Power",
    iconName: "Bolt",
    internal: "power",
    defaultFrom: "hp_mech",
    defaultTo: "kW",
    memoryTip: "1 hp ≈ ¾ kW (precisely 0.746). 100 hp ≈ 75 kW.",
    quickRef: [
      { label: "1 hp ≈ 0.746 kW", value: 1, from: "hp_mech", to: "kW" },
      { label: "100 hp ≈ 74.6 kW", value: 100, from: "hp_mech", to: "kW" },
      { label: "1 kW ≈ 1.341 hp", value: 1, from: "kW", to: "hp_mech" },
    ],
  },
  {
    id: "fuel_economy",
    label: "Fuel economy",
    iconName: "Fuel",
    internal: "fuel_economy",
    defaultFrom: "mpg_us",
    defaultTo: "l_per_100km",
    memoryTip: "Inverse relationship: mpg × (L/100km) ≈ 235. Higher mpg = lower L/100km.",
    quickRef: [
      { label: "30 mpg ≈ 7.84 L/100km", value: 30, from: "mpg_us", to: "l_per_100km" },
      { label: "5 L/100km ≈ 47 mpg", value: 5, from: "l_per_100km", to: "mpg_us" },
      { label: "20 km/L = 5 L/100km", value: 20, from: "km_per_l", to: "l_per_100km" },
    ],
  },
  {
    id: "clothing",
    label: "Clothing & shoes",
    iconName: "Shirt",
    subtypes: [
      { categoryId: "shoes_men", label: "Men's shoes", defaultFrom: "us", defaultTo: "eu" },
      { categoryId: "shoes_women", label: "Women's shoes", defaultFrom: "us", defaultTo: "eu" },
      { categoryId: "shoes_kids", label: "Kids' shoes", defaultFrom: "us", defaultTo: "eu" },
      { categoryId: "shirts", label: "Shirt (neck)", defaultFrom: "neck_in", defaultTo: "neck_cm" },
      { categoryId: "pants_waist", label: "Pants waist", defaultFrom: "waist_in", defaultTo: "waist_cm" },
    ],
    memoryTip: "Shoe sizes are NOT a formula — they're conventional. US/UK men differ by 0.5, women by 1.5.",
    quickRef: [
      { categoryId: "shoes_men", label: "US 9 men = EU 42", value: 9, from: "us", to: "eu" },
      { categoryId: "shoes_women", label: "US 8 women = EU 38.5", value: 8, from: "us", to: "eu" },
      { categoryId: "shirts", label: "16 in neck = 40.6 cm", value: 16, from: "neck_in", to: "neck_cm" },
      { categoryId: "pants_waist", label: "32 in waist = 81.3 cm", value: 32, from: "waist_in", to: "waist_cm" },
    ],
  },
  {
    id: "cooking_temp",
    label: "Oven temperatures",
    iconName: "Flame",
    internal: "cooking_temp",
    defaultFrom: "f",
    defaultTo: "c",
    memoryTip: "Gas mark 4 ≈ 350°F ≈ 180°C — the universal baking default.",
    quickRef: [
      { label: "350°F = 180°C (gas 4)", value: 350, from: "f", to: "c" },
      { label: "400°F = 200°C (gas 6)", value: 400, from: "f", to: "c" },
      { label: "450°F = 230°C (gas 8)", value: 450, from: "f", to: "c" },
    ],
  },
  {
    id: "tire_pressure",
    label: "Tire pressure",
    iconName: "Disc",
    internal: "tire_pressure",
    defaultFrom: "psi",
    defaultTo: "bar",
    memoryTip: "Normal car: 32 psi ≈ 2.2 bar ≈ 220 kPa. Quick: psi × 0.07 ≈ bar.",
    quickRef: [
      { label: "32 psi ≈ 2.21 bar", value: 32, from: "psi", to: "bar" },
      { label: "35 psi ≈ 2.41 bar", value: 35, from: "psi", to: "bar" },
      { label: "2.5 bar = 250 kPa", value: 2.5, from: "bar", to: "kPa" },
    ],
  },
  {
    id: "body_measurements",
    label: "Body measurements",
    iconName: "PersonStanding",
    internal: "height",
    defaultFrom: "in",
    defaultTo: "cm",
    hasBMI: true,
    memoryTip: "6 ft = 183 cm. Inches × 2.54 = cm. BMI 25 is the upper edge of \"normal\".",
    quickRef: [
      { label: "5'10\" ≈ 178 cm", value: 70, from: "in", to: "cm" },
      { label: "6'0\" = 182.88 cm", value: 6, from: "ft", to: "cm" },
      { label: "180 cm ≈ 70.9 in", value: 180, from: "cm", to: "in" },
    ],
  },
];

export function getUiCategory(id: string): UiCategory {
  const found = uiCategories.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown UI category: ${id}`);
  return found;
}
