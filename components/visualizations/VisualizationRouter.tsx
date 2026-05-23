"use client";

import { TemperatureViz } from "./TemperatureViz";
import { RulerViz } from "./RulerViz";
import { DialViz } from "./DialViz";
import { OvenViz } from "./OvenViz";
import { SizedShapeViz } from "./SizedShapeViz";
import { BeakerViz } from "./BeakerViz";
import { LengthViz } from "./LengthViz";
import { FuelEconomyViz } from "./FuelEconomyViz";
import { BodyMeasurementsViz } from "./BodyMeasurementsViz";
import { PlaceholderViz } from "./Placeholder";
import type { CategoryId } from "@/lib/conversions";

type Props = {
  categoryId: CategoryId;
  categoryLabel: string;
  value: number;
  result: number;
  fromUnit: string;
  fromSymbol: string;
  toUnit: string;
  toSymbol: string;
};

/**
 * Dispatches a (value, fromUnit, toUnit) tuple to the right visualization for
 * the active category. Falls back to the numeric placeholder for categories
 * whose dedicated viz isn't built yet.
 */
export function VisualizationRouter(props: Props) {
  const { categoryId, value, fromUnit, toUnit } = props;

  if (categoryId === "temperature") {
    return <TemperatureViz value={value} fromUnit={fromUnit} toUnit={toUnit} />;
  }

  if (
    categoryId === "shoes_men" ||
    categoryId === "shoes_women" ||
    categoryId === "shoes_kids" ||
    categoryId === "shirts" ||
    categoryId === "pants_waist"
  ) {
    return (
      <RulerViz
        value={value}
        fromUnit={fromUnit}
        toUnit={toUnit}
        categoryId={categoryId}
      />
    );
  }

  if (categoryId === "speed" || categoryId === "pressure" || categoryId === "tire_pressure") {
    return (
      <DialViz value={value} fromUnit={fromUnit} toUnit={toUnit} categoryId={categoryId} />
    );
  }

  if (categoryId === "cooking_temp") {
    return <OvenViz value={value} fromUnit={fromUnit} toUnit={toUnit} />;
  }

  if (
    categoryId === "weight" ||
    categoryId === "area" ||
    categoryId === "energy" ||
    categoryId === "power"
  ) {
    return (
      <SizedShapeViz value={value} fromUnit={fromUnit} toUnit={toUnit} categoryId={categoryId} />
    );
  }

  if (categoryId === "volume_liquid" || categoryId === "volume_cooking") {
    return (
      <BeakerViz value={value} fromUnit={fromUnit} toUnit={toUnit} categoryId={categoryId} />
    );
  }

  if (categoryId === "length") {
    return <LengthViz value={value} fromUnit={fromUnit} toUnit={toUnit} />;
  }

  if (categoryId === "fuel_economy") {
    return <FuelEconomyViz value={value} fromUnit={fromUnit} toUnit={toUnit} />;
  }

  if (categoryId === "height") {
    return <BodyMeasurementsViz value={value} fromUnit={fromUnit} toUnit={toUnit} />;
  }

  return (
    <PlaceholderViz
      value={value}
      result={props.result}
      fromUnit={fromUnit}
      fromSymbol={props.fromSymbol}
      toUnit={toUnit}
      toSymbol={props.toSymbol}
      categoryLabel={props.categoryLabel}
    />
  );
}
