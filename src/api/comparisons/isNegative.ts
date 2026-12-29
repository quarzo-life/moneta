import type { Money } from "money/index.ts";

/**
 * Check whether the value of a Money object is negative. Zero is not negative.
 * @param monetaObject The Money object to check.
 * @returns true if the amount is strictly less than `0`
 */
export const isNegative = (monetaObject: Money): boolean =>
  monetaObject.amount < 0n;
