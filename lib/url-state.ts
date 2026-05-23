import { uiCategories, getUiCategory, type UiCategory } from "./categories";
import type { CategoryId } from "./conversions";

/**
 * URL-encoded converter state.
 *
 * Example: `/?category=temperature&from=F&to=C&value=72`
 *          `/?category=clothing&subtype=shoes_women&from=us&to=eu&value=8`
 */

export type ConverterState = {
  uiCategoryId: string;
  /** Only meaningful for the clothing tab. */
  subtype?: CategoryId;
  fromUnit: string;
  toUnit: string;
  /** Raw string so partial typing like "12." round-trips through the URL. */
  value: string;
};

export function encodeState(state: ConverterState): string {
  const p = new URLSearchParams();
  p.set("category", state.uiCategoryId);
  if (state.subtype) p.set("subtype", state.subtype);
  p.set("from", state.fromUnit);
  p.set("to", state.toUnit);
  if (state.value !== "") p.set("value", state.value);
  return p.toString();
}

export function decodeState(search: string | URLSearchParams): ConverterState {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const requestedId = params.get("category");
  const uiCategory: UiCategory =
    (requestedId && uiCategories.find((c) => c.id === requestedId)) || uiCategories[0];

  const subtypeParam = params.get("subtype");
  const subtype =
    uiCategory.subtypes && subtypeParam
      ? uiCategory.subtypes.find((s) => s.categoryId === subtypeParam)?.categoryId
      : undefined;

  const activeSubtype = subtype
    ? uiCategory.subtypes!.find((s) => s.categoryId === subtype)!
    : undefined;

  const defaultFrom = activeSubtype?.defaultFrom ?? uiCategory.defaultFrom ?? "";
  const defaultTo = activeSubtype?.defaultTo ?? uiCategory.defaultTo ?? "";

  return {
    uiCategoryId: uiCategory.id,
    subtype: subtype ?? (uiCategory.subtypes ? uiCategory.subtypes[0].categoryId : undefined),
    fromUnit: params.get("from") ?? defaultFrom,
    toUnit: params.get("to") ?? defaultTo,
    value: params.get("value") ?? "",
  };
}

export function defaultStateFor(uiCategoryId: string): ConverterState {
  const cat = getUiCategory(uiCategoryId);
  if (cat.subtypes) {
    const first = cat.subtypes[0];
    return {
      uiCategoryId: cat.id,
      subtype: first.categoryId,
      fromUnit: first.defaultFrom,
      toUnit: first.defaultTo,
      value: "",
    };
  }
  return {
    uiCategoryId: cat.id,
    fromUnit: cat.defaultFrom ?? "",
    toUnit: cat.defaultTo ?? "",
    value: "",
  };
}
