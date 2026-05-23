# Unit Converter

Imperial ↔ metric, with visual memory aids.

A single-page Next.js converter that doesn't just spit out a number — every
category gets a visualization designed to help you build intuition for the
conversion. Phase 1 shipped the conversion library, the UI shell, and the
Temperature reference visualization. Phase 2 added a dedicated visualization
for every remaining category, grouped into seven reusable families. All 15
user-visible tabs now ship a polished, animated viz on top of the same
tested math.

## Quickstart

```bash
npm install
npm test         # 86 conversion tests, all green
npm run dev      # http://localhost:3000
npm run build    # production build (deployable to Vercel)
```

Open `http://localhost:3000/?category=temperature&from=F&to=C&value=72` to
jump straight into a sharable conversion.

## What's in Phase 1

- **15 category tabs**: length, weight, volume (liquid + cooking),
  temperature, area, speed, pressure, energy, power, fuel economy,
  clothing & shoes (with subtype selector), oven temperatures, tire
  pressure, body measurements (height + BMI).
- **19 internal conversion categories** behind those tabs — clothing
  groups men's/women's/kids' shoes plus shirts and pants under one UI
  tab; body measurements pairs height with a BMI helper.
- **Live two-way binding**: type into either side, the other updates
  instantly. No feedback loop — the panel tracks which side is the
  active source of truth.
- **URL state**: every conversion is sharable. The category, from-unit,
  to-unit, value, and (where relevant) subtype all round-trip through
  search params.
- **History panel**: the last 10 conversions, persisted to
  `localStorage`. Click a row to re-load that conversion.
- **Quick-reference chips** per category — click to load a canonical
  value into the inputs.
- **Memory tip card** per category — short mnemonics, e.g. "Double
  Celsius and add 30 for rough Fahrenheit."
- **Dark mode**, **Copy buttons** on each result, mobile-scrollable
  category tabs, **ARIA** labels and screen-reader descriptions of the
  visualization.

## The differentiator: Temperature reference viz

Two thermometers, one for each selected unit (F/C/K), with a shared
Kelvin y-axis. The mercury column is a Framer Motion `<motion.rect>` that
springs to the new height when the input changes. Four anchor reference
lines span the gap between the thermometers at:

- **273.15 K** — freezing water (0°C / 32°F)
- **293.15 K** — room temperature (20°C / 68°F)
- **310.15 K** — body temperature (37°C / 98.6°F)
- **373.15 K** — boiling water (100°C / 212°F)

Out-of-range temperatures clamp the mercury position but still show the
numeric result. The labels above each thermometer match the user's
current unit selection.

Every future visualization follows the same contract — `{ value,
fromUnit, toUnit }` props, wrapped in `<VizFrame>` for a consistent
border, palette, and accessibility shape (`<title>` + `<desc>` derived
from the live conversion).

## Conversion sources

All numeric factors live in [`lib/conversions.ts`](lib/conversions.ts)
with a source comment on every constant. Authoritative references:

- **NIST SP 811** — guide for SI usage and US-customary conversions:
  https://physics.nist.gov/cuu/pdf/sp811.pdf
- **International yard & pound agreement (1959)** — defines `1 inch =
  0.0254 m` and `1 lb = 0.45359237 kg` exactly.
- **ISO 80000-3 / IHO** — nautical mile = 1852 m exactly.
- **BIPM SI Brochure (9th ed.)** — pascal, joule, watt definitions.
- **ISO 31-4 / IT calorie** — exact 4.1868 J definition.

Special-case formulas:

- **Temperature**: `K = (F − 32) × 5/9 + 273.15`, `K = C + 273.15`.
- **Fuel economy** (inverse): `L/100km = 235.21458 / mpg_us`,
  `L/100km = 282.48094 / mpg_uk`, `L/100km = 100 / (km/L)`.
- **Cooking temperatures**: lookup table for °F → °C → gas mark — the
  °C values are the rounded conventions found in cookbooks, not pure
  arithmetic, because gas marks are oven-dial settings.
- **Shoes**: lookup tables — US/UK/EU sizing follow conventions
  (Paris-point, inch-barleycorn) that don't reduce to a single formula.

## Design philosophy behind the memory aids

A number on its own — "5 miles = 8.05 km" — is a fact. Looking it up
once doesn't teach you anything. The visualizations are designed around
three principles that turn the conversion into something you can *feel*:

1. **Anchor points are always visible.** Every viz includes 2–3
   reference markers — freezing, body temp, boiling on the thermometer;
   1 mile, 1 m, 1 km on a length viz; 1 lb ≈ 454 g on a weight viz —
   that stay on screen regardless of input. Repeated exposure to these
   anchors builds intuition.
2. **Both unit systems are shown side by side.** Imperial (warm amber)
   on one side, metric (cool teal) on the other. The same physical
   quantity occupies the same space on both. You stop translating in
   your head and start seeing them as two labels for one thing.
3. **The viz *moves* when you type.** Static charts are reference; an
   animated mercury column is intuition. Framer Motion springs the
   visualization toward the new value, so your sense of "where" the
   conversion lands persists after you leave the page.

The 14 categories on placeholder viz today convert correctly via the
same tested library. As each gets its dedicated visualization in later
phases, the placeholder is the *only* thing that changes — the math
stays exactly as it is now.

## Tech

- Next.js 14 (App Router) · TypeScript (strict) · Tailwind CSS
- Radix UI primitives wrapped with cva (shadcn-style), `next-themes`,
  Lucide icons
- Framer Motion for viz transitions
- Vitest + jsdom + Testing Library for the conversion-lib tests

## Tests

```bash
npm test
```

86 cases covering ≥3 known-value assertions per category, round-trip
stability for every linear/formula category, lookup interpolation
spot-checks, and a registry sanity sweep that proves every category has
at least two units and an identity conversion.

## Visualization families (Phase 2)

Every non-Temperature category routes through a per-family component.
Each family shares the `VizFrame` contract — same palette, same a11y
shape, same `{ value, fromUnit, toUnit }` props — so adding a new
category to a family is a tick-list and reference-array change, not new
plumbing.

| Family | Categories | Highlights |
|---|---|---|
| Thermometer | temperature | Dual mercury columns, 4 anchor reference lines (freezing/room/body/boiling) |
| Ruler | shoes (×3) · shirts · pants | Three rails (US/EU/UK) for shoes; alpha-size pills (XS/S/M/L/XL) for shirts |
| Dial | speed · pressure · tire_pressure | Half-circle gauge, dual concentric scales, anchor markers (1 atm, 60 mph, 32 psi) |
| Oven | cooking_temp | Full 270° dial, three rails (°F / °C / gas mark), "baking default" flag at 350 °F |
| Sized-shape | weight · area · energy · power | Log-scale circle/square, "≈ a [reference]" annotation, reference axis below |
| Beaker | volume_liquid · volume_cooking | Liquid-filled glass, clipPath meniscus, reference lines (shot, soda can, water bottle, 1 L, US gal) |
| Bar+reference | length · fuel_economy | Length: adaptive visualMax with paperclip→marathon refs; fuel: inverted pair w/ $-per-100-mi callout |
| Silhouette + BMI | body_measurements | Anatomically-proportioned silhouette, dual ft′/cm rulers, BMI sub-panel with banded gauge |

## Out of scope for Phases 1 & 2

- Quiz mode, voice input, PNG export, PWA install.
- Live Vercel deployment (the app *builds* deployable, but no live
  deploy step ran).

## Project layout

```
app/                    # Next App Router — page.tsx (server) wraps
                        # ConverterApp in Suspense for useSearchParams
components/
  ConverterApp.tsx      # client root, owns URL + history state
  ConverterPanel.tsx    # paired inputs, unit selects, swap, viz host
  CategoryTabs.tsx      # 15 tabs, mobile-scrollable
  HistoryPanel.tsx      # last-10 list, click to re-load
  QuickReference.tsx    # clickable canonical-conversion chips
  MemoryTip.tsx         # mnemonic card
  ThemeToggle.tsx       # next-themes light/dark
  ui/                   # shadcn-style Button / Input / Select
  visualizations/
    VizFrame.tsx        # shared <svg viewBox> + a11y title/desc
    VisualizationRouter.tsx  # picks the right viz per category
    TemperatureViz.tsx       # Phase 1 reference — dual thermometer
    RulerViz.tsx             # Phase 2 — shoes / shirts / pants
    DialViz.tsx              # Phase 2 — speed / pressure / tire_pressure
    OvenViz.tsx              # Phase 2 — cooking_temp
    SizedShapeViz.tsx        # Phase 2 — weight / area / energy / power
    BeakerViz.tsx            # Phase 2 — volume_liquid / volume_cooking
    LengthViz.tsx            # Phase 2 — length
    FuelEconomyViz.tsx       # Phase 2 — fuel_economy
    BodyMeasurementsViz.tsx  # Phase 2 — height silhouette + BMI panel
    Placeholder.tsx          # numeric-only fallback (no longer routed to)
lib/
  conversions.ts        # all factors + convert() + computeBMI
  conversions.test.ts   # Vitest, 86 cases
  categories.ts         # UI category metadata, chips, tips
  url-state.ts          # search-param encode/decode
  history.ts            # localStorage 10-item FIFO
  format.ts             # sig-4 / full precision, ft'in" helper
  utils.ts              # cn() class-merge helper
```
