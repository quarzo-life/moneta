import { bigIntReviver } from "helpers/JSONbigint.ts";
import { assert } from "helpers/assert.ts";
import { INVALID_AMOUNT_MESSAGE, INVALID_CURRENCY_MESSAGE } from "messages";
import { type Money, money } from "money/index.ts";
import type { Currency } from "types/types.ts";

/** Options accepted by {@link parse}. */
export type ParseOptions = {
  /**
   * Custom currencies the JSON may refer to by code. They take precedence over
   * the built-in currencies.
   */
  readonly currencies?: readonly Currency[];
};

/**
 * Parse a JSON string produced by `JSON.stringify(money)` back into a Money
 * object.
 *
 * @param text a Money object as a JSON string. A missing `scale` defaults to
 * the currency exponent, like in `money()`.
 * @returns a Money object
 * @throws if the amount or the currency is missing or invalid.
 */
export function parse(text: string): Money;
/**
 * Parse a JSON string into a Money object, resolving custom currencies.
 *
 * `Money.toJSON` only stores the currency code, so custom currencies must be
 * given back to `parse`.
 *
 * @param text a Money object as a JSON string.
 * @param options custom currencies to resolve codes with.
 * @returns a Money object
 * @throws if the amount or the currency is missing or invalid.
 *
 * @example
 * import { money, parse } from "jsr:@quarzo-life/moneta";
 *
 * const BTC = { code: "BTC", base: 10, exponent: 8 };
 * const json = JSON.stringify(money({ amount: 100_000_000n, currency: BTC }));
 *
 * parse(json, { currencies: [BTC] }); // 1 BTC
 */
export function parse(text: string, options: ParseOptions): Money;
export function parse(text: string, options: ParseOptions = {}): Money {
  const json = JSON.parse(text, bigIntReviver);

  const amount = json?.amount;
  assert(
    ["bigint", "number", "string"].includes(typeof amount),
    INVALID_AMOUNT_MESSAGE,
  );

  const currency =
    options.currencies?.find(({ code }) => code === json.currency) ??
      json.currency;
  assert(!!currency, INVALID_CURRENCY_MESSAGE);

  return money({ amount, currency, scale: json.scale });
}
