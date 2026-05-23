import { describe, it, expect } from "vitest";
import {
  convert,
  computeBMI,
  bmiCategory,
  categoryRegistry,
  type CategoryId,
} from "./conversions";

// epsilon strategies:
//   - linear/formula: 1e-6 of magnitude (relative) is fine because all our
//     factors are exact rationals.
//   - lookup with interpolation: 1e-9 because we use simple linear interp.
const EPS_LINEAR = 1e-9;
const EPS_FORMULA = 1e-9;
const EPS_LOOKUP = 1e-9;

function approx(a: number, b: number, eps = EPS_LINEAR) {
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  const diff = Math.abs(a - b);
  if (Math.abs(b) < 1) return diff < eps;
  return diff / Math.abs(b) < eps;
}

// ---------------------------------------------------------------------------
// LENGTH
// ---------------------------------------------------------------------------
describe("length", () => {
  it("1 inch = 2.54 cm (NIST exact)", () => {
    expect(approx(convert("length", 1, "inch", "cm"), 2.54)).toBe(true);
  });
  it("1 mile = 1.609344 km (exact)", () => {
    expect(approx(convert("length", 1, "mile", "km"), 1.609344)).toBe(true);
  });
  it("1 nautical mile = 1.852 km (ISO 80000-3 exact)", () => {
    expect(approx(convert("length", 1, "nautical_mile", "km"), 1.852)).toBe(true);
  });
  it("100 m = 109.36132983377079 yards", () => {
    expect(approx(convert("length", 100, "m", "yard"), 100 / 0.9144)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// WEIGHT
// ---------------------------------------------------------------------------
describe("weight", () => {
  it("1 lb = 0.45359237 kg (NIST exact)", () => {
    expect(approx(convert("weight", 1, "pound", "kilogram"), 0.45359237)).toBe(true);
  });
  it("1 oz = 28.349523125 g", () => {
    expect(approx(convert("weight", 1, "ounce", "gram"), 28.349523125)).toBe(true);
  });
  it("1 stone = 14 lb", () => {
    expect(approx(convert("weight", 1, "stone", "pound"), 14)).toBe(true);
  });
  it("1 US ton = 907.18474 kg", () => {
    expect(approx(convert("weight", 1, "ton_us", "kilogram"), 907.18474)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// VOLUME LIQUID
// ---------------------------------------------------------------------------
describe("volume_liquid", () => {
  it("1 US gallon = 3.785411784 L (exact)", () => {
    expect(approx(convert("volume_liquid", 1, "gallon_us", "L"), 3.785411784)).toBe(true);
  });
  it("1 UK gallon = 4.54609 L (exact)", () => {
    expect(approx(convert("volume_liquid", 1, "gallon_uk", "L"), 4.54609)).toBe(true);
  });
  it("1 US cup = 236.5882365 ml", () => {
    expect(approx(convert("volume_liquid", 1, "cup_us", "ml"), 236.5882365)).toBe(true);
  });
  it("1 US fl oz = 29.5735295625 ml", () => {
    expect(approx(convert("volume_liquid", 1, "fl_oz_us", "ml"), 29.5735295625)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// VOLUME COOKING
// ---------------------------------------------------------------------------
describe("volume_cooking", () => {
  it("1 tsp ≈ 4.93 ml", () => {
    expect(approx(convert("volume_cooking", 1, "tsp_us", "ml"), 4.92892159375)).toBe(true);
  });
  it("1 tbsp = 3 tsp", () => {
    expect(approx(convert("volume_cooking", 1, "tbsp_us", "tsp_us"), 3)).toBe(true);
  });
  it("15 ml ≈ 1 tbsp (~1.014)", () => {
    expect(approx(convert("volume_cooking", 15, "ml", "tbsp_us"), 15 / 14.78676478125)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// TEMPERATURE
// ---------------------------------------------------------------------------
describe("temperature", () => {
  it("32°F = 0°C", () => {
    expect(approx(convert("temperature", 32, "F", "C"), 0)).toBe(true);
  });
  it("212°F = 100°C", () => {
    expect(approx(convert("temperature", 212, "F", "C"), 100)).toBe(true);
  });
  it("-40°F = -40°C", () => {
    expect(approx(convert("temperature", -40, "F", "C"), -40)).toBe(true);
  });
  it("0°C = 273.15 K", () => {
    expect(approx(convert("temperature", 0, "C", "K"), 273.15, EPS_FORMULA)).toBe(true);
  });
  it("body temp: 98.6°F ≈ 37°C", () => {
    expect(approx(convert("temperature", 98.6, "F", "C"), 37, 1e-3)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// AREA
// ---------------------------------------------------------------------------
describe("area", () => {
  it("1 sq ft = 0.09290304 m²", () => {
    expect(approx(convert("area", 1, "sq_ft", "sq_m"), 0.09290304)).toBe(true);
  });
  it("1 acre = 0.40468564224 hectare", () => {
    expect(approx(convert("area", 1, "acre", "hectare"), 0.40468564224)).toBe(true);
  });
  it("1 sq mile = 2.589988110336 sq km", () => {
    expect(approx(convert("area", 1, "sq_mi", "sq_km"), 2.589988110336)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// SPEED
// ---------------------------------------------------------------------------
describe("speed", () => {
  it("60 mph = 96.5606 km/h", () => {
    expect(approx(convert("speed", 60, "mph", "km_per_h"), 60 * 1.609344)).toBe(true);
  });
  it("1 knot ≈ 1.852 km/h", () => {
    expect(approx(convert("speed", 1, "knot", "km_per_h"), 1.852)).toBe(true);
  });
  it("100 km/h ≈ 27.778 m/s", () => {
    expect(approx(convert("speed", 100, "km_per_h", "m_per_s"), 100000 / 3600)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// PRESSURE
// ---------------------------------------------------------------------------
describe("pressure", () => {
  it("1 psi = 6.894757293168361 kPa", () => {
    expect(approx(convert("pressure", 1, "psi", "kPa"), 6.894757293168361)).toBe(true);
  });
  it("1 bar = 100 kPa (exact)", () => {
    expect(approx(convert("pressure", 1, "bar", "kPa"), 100)).toBe(true);
  });
  it("29.92 inHg ≈ 1013.25 hPa (1 atm)", () => {
    // 29.92 × 3386.389 = 101321.07088 Pa = 1013.2107 hPa (close to standard 1013.25)
    expect(approx(convert("pressure", 29.92, "inHg", "hPa"), (29.92 * 3386.389) / 100, 1e-6)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// ENERGY
// ---------------------------------------------------------------------------
describe("energy", () => {
  it("1 BTU = 1055.05585262 J", () => {
    expect(approx(convert("energy", 1, "btu_it", "J"), 1055.05585262)).toBe(true);
  });
  it("1 kcal = 4.1868 kJ", () => {
    expect(approx(convert("energy", 1, "kcal_it", "kJ"), 4.1868)).toBe(true);
  });
  it("1 kWh = 3.6 MJ (exact)", () => {
    expect(approx(convert("energy", 1, "kWh", "MJ"), 3.6)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// POWER
// ---------------------------------------------------------------------------
describe("power", () => {
  it("1 hp ≈ 0.7457 kW", () => {
    expect(approx(convert("power", 1, "hp_mech", "kW"), 0.7456998715822702)).toBe(true);
  });
  it("100 hp ≈ 74.57 kW", () => {
    expect(approx(convert("power", 100, "hp_mech", "kW"), 74.56998715822702)).toBe(true);
  });
  it("1 kW = 1000 W (exact)", () => {
    expect(approx(convert("power", 1, "kW", "W"), 1000)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// FUEL ECONOMY (inverse)
// ---------------------------------------------------------------------------
describe("fuel_economy", () => {
  it("30 mpg (US) ≈ 7.84 L/100km", () => {
    expect(approx(convert("fuel_economy", 30, "mpg_us", "l_per_100km"), 235.21458331452 / 30)).toBe(true);
  });
  it("5 L/100km ≈ 47.04 mpg (US)", () => {
    expect(approx(convert("fuel_economy", 5, "l_per_100km", "mpg_us"), 235.21458331452 / 5)).toBe(true);
  });
  it("100 km/L = 1 L/100km", () => {
    expect(approx(convert("fuel_economy", 100, "km_per_l", "l_per_100km"), 1)).toBe(true);
  });
  it("mpg_us → mpg_uk is the gallon ratio", () => {
    // 1 imperial gallon = 1.20095... US gallons, so mpg_uk ≈ 1.20095 × mpg_us
    expect(
      approx(
        convert("fuel_economy", 25, "mpg_us", "mpg_uk"),
        25 * (4.54609 / 3.785411784),
        1e-6,
      ),
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// SHOES (lookup) — exact rows
// ---------------------------------------------------------------------------
describe("shoes_men", () => {
  it("US 9 → EU 42", () => expect(convert("shoes_men", 9, "us", "eu")).toBe(42));
  it("US 9 → UK 8.5", () => expect(convert("shoes_men", 9, "us", "uk")).toBe(8.5));
  it("EU 43 → US 10", () => expect(convert("shoes_men", 43, "eu", "us")).toBe(10));
  it("interpolates US 9.5 → EU 42.5", () => {
    expect(approx(convert("shoes_men", 9.5, "us", "eu"), 42.5, EPS_LOOKUP)).toBe(true);
  });
});

describe("shoes_women", () => {
  it("US 8 → EU 38.5", () => expect(convert("shoes_women", 8, "us", "eu")).toBe(38.5));
  it("US 8 → UK 5.5", () => expect(convert("shoes_women", 8, "us", "uk")).toBe(5.5));
  it("EU 40.5 → US 10", () => expect(convert("shoes_women", 40.5, "eu", "us")).toBe(10));
});

describe("shoes_kids", () => {
  it("US 10 → EU 27", () => expect(convert("shoes_kids", 10, "us", "eu")).toBe(27));
  it("US 12 → UK 11.5", () => expect(convert("shoes_kids", 12, "us", "uk")).toBe(11.5));
  it("clamps below table range", () => {
    expect(convert("shoes_kids", 1, "us", "eu")).toBe(26);
  });
});

// ---------------------------------------------------------------------------
// SHIRTS / PANTS (linear)
// ---------------------------------------------------------------------------
describe("shirts", () => {
  it("15 in = 38.1 cm neck", () => {
    expect(approx(convert("shirts", 15, "neck_in", "neck_cm"), 38.1)).toBe(true);
  });
  it("40 cm ≈ 15.748 in", () => {
    expect(approx(convert("shirts", 40, "neck_cm", "neck_in"), 40 / 2.54)).toBe(true);
  });
  it("0 inch = 0 cm", () => {
    expect(convert("shirts", 0, "neck_in", "neck_cm")).toBe(0);
  });
});

describe("pants_waist", () => {
  it("32 in = 81.28 cm", () => {
    expect(approx(convert("pants_waist", 32, "waist_in", "waist_cm"), 81.28)).toBe(true);
  });
  it("80 cm ≈ 31.496 in", () => {
    expect(approx(convert("pants_waist", 80, "waist_cm", "waist_in"), 80 / 2.54)).toBe(true);
  });
  it("38 in = 96.52 cm", () => {
    expect(approx(convert("pants_waist", 38, "waist_in", "waist_cm"), 96.52)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// COOKING TEMP (lookup)
// ---------------------------------------------------------------------------
describe("cooking_temp", () => {
  it("350°F → 180°C (table value)", () => {
    expect(convert("cooking_temp", 350, "f", "c")).toBe(180);
  });
  it("Gas 4 → 350°F", () => {
    expect(convert("cooking_temp", 4, "gas", "f")).toBe(350);
  });
  it("450°F → Gas 8", () => {
    expect(convert("cooking_temp", 450, "f", "gas")).toBe(8);
  });
  it("interpolates 360°F → ~184°C", () => {
    expect(approx(convert("cooking_temp", 360, "f", "c"), 184, EPS_LOOKUP)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// TIRE PRESSURE
// ---------------------------------------------------------------------------
describe("tire_pressure", () => {
  it("32 psi ≈ 220.6 kPa", () => {
    expect(approx(convert("tire_pressure", 32, "psi", "kPa"), 32 * 6.894757293168361)).toBe(true);
  });
  it("2.5 bar = 250 kPa", () => {
    expect(approx(convert("tire_pressure", 2.5, "bar", "kPa"), 250)).toBe(true);
  });
  it("35 psi ≈ 2.413 bar", () => {
    expect(approx(convert("tire_pressure", 35, "psi", "bar"), (35 * 6894.757293168361) / 100000)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// HEIGHT
// ---------------------------------------------------------------------------
describe("height", () => {
  it("70 in = 177.8 cm", () => {
    expect(approx(convert("height", 70, "in", "cm"), 177.8)).toBe(true);
  });
  it("6 ft = 182.88 cm", () => {
    expect(approx(convert("height", 6, "ft", "cm"), 182.88)).toBe(true);
  });
  it("180 cm ≈ 70.866 in", () => {
    expect(approx(convert("height", 180, "cm", "in"), 180 / 2.54)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// BMI
// ---------------------------------------------------------------------------
describe("BMI", () => {
  it("180cm × 75kg ≈ 23.15", () => {
    expect(approx(computeBMI(180, 75), 75 / 1.8 / 1.8, 1e-6)).toBe(true);
  });
  it("categorizes 22 as normal", () => {
    expect(bmiCategory(22)).toBe("normal");
  });
  it("categorizes 30.1 as obese", () => {
    expect(bmiCategory(30.1)).toBe("obese");
  });
  it("rejects nonsense input", () => {
    expect(Number.isNaN(computeBMI(0, 75))).toBe(true);
    expect(Number.isNaN(computeBMI(180, -10))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// ROUND-TRIP: for each category, picking arbitrary values, A→B→A should
// recover the original within epsilon.
// ---------------------------------------------------------------------------
describe("round-trip stability", () => {
  const cases: Array<{ id: CategoryId; value: number; from: string; to: string }> = [
    { id: "length", value: 123.456, from: "mile", to: "km" },
    { id: "weight", value: 7.5, from: "stone", to: "kilogram" },
    { id: "volume_liquid", value: 2.75, from: "gallon_us", to: "L" },
    { id: "volume_cooking", value: 6, from: "tbsp_us", to: "ml" },
    { id: "temperature", value: 72, from: "F", to: "C" },
    { id: "area", value: 250, from: "acre", to: "hectare" },
    { id: "speed", value: 60, from: "mph", to: "km_per_h" },
    { id: "pressure", value: 14.7, from: "psi", to: "kPa" },
    { id: "energy", value: 1500, from: "kcal_it", to: "kJ" },
    { id: "power", value: 200, from: "hp_mech", to: "kW" },
    { id: "fuel_economy", value: 28, from: "mpg_us", to: "l_per_100km" },
    { id: "tire_pressure", value: 32, from: "psi", to: "bar" },
    { id: "height", value: 175, from: "cm", to: "in" },
    { id: "shirts", value: 16, from: "neck_in", to: "neck_cm" },
    { id: "pants_waist", value: 34, from: "waist_in", to: "waist_cm" },
  ];

  for (const c of cases) {
    it(`${c.id}: ${c.value} ${c.from} → ${c.to} → ${c.from}`, () => {
      const round = convert(c.id, convert(c.id, c.value, c.from, c.to), c.to, c.from);
      expect(approx(round, c.value, EPS_FORMULA)).toBe(true);
    });
  }
});

// ---------------------------------------------------------------------------
// SANITY: every category in the registry is reachable + has ≥2 units
// ---------------------------------------------------------------------------
describe("registry", () => {
  it("every category has at least 2 units", () => {
    for (const [id, cat] of Object.entries(categoryRegistry)) {
      expect(Object.keys(cat.units).length, `${id} should have ≥2 units`).toBeGreaterThanOrEqual(2);
    }
  });
  it("identity conversion returns input", () => {
    for (const [id, cat] of Object.entries(categoryRegistry)) {
      const unit = Object.keys(cat.units)[0];
      expect(convert(id as CategoryId, 42, unit, unit)).toBe(42);
    }
  });
});
