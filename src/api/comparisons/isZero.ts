import type { Money } from "money/index.ts";

/**
 * Check whether the value of a Money object is zero.
 * @param monetaObject The Money object to check.
 * @returns true if the amount is `0`
 */
export const isZero = (monetaObject: Money): boolean =>
  monetaObject.amount === 0n;
