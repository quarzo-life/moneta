import { computeBase } from "utils/computeBase.ts";
import { getScaleFactor } from "utils/getScaleFactor.ts";
import type { Money } from "money/index.ts";

/**
 * Money object has sub units
 * @param monetaObject moneta object
 * @returns
 */
export const hasSubUnits = (monetaObject: Money): boolean => {
  const { amount, currency, scale } = monetaObject;
  const base = computeBase(currency.base);
  return amount % getScaleFactor(base, scale) !== 0n;
};
