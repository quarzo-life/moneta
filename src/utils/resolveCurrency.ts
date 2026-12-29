import { CURRENCIES, type CurrencyCode } from "currencies/index.ts";
import { assert } from "helpers/assert.ts";
import type { Currency } from "types/types.ts";

/**
 * Resolve a Currency object from itself or from a known currency code.
 * @param currency
 * @returns
 */
export const resolveCurrency = (
  currency: Currency | CurrencyCode,
): Currency => {
  if (typeof currency !== "string") {
    return currency;
  }

  // `hasOwn`: codes can come from untrusted JSON ("toString" is not a currency).
  assert(
    Object.hasOwn(CURRENCIES, currency),
    `Unknown currency code: ${currency}`,
  );

  return CURRENCIES[currency];
};
