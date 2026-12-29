import type { Money } from "money/index.ts";

/**
 * Check whether the value of a Money object is positive. Zero is not positive.
 * @param monetaObject The Money object to check.
 * @returns true if the amount is strictly greater than `0`
 */
export const isPositive = (monetaObject: Money): boolean =>
  monetaObject.amount > 0n;
