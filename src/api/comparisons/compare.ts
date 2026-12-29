import type { Money } from "money/index.ts";
import { compareAmounts } from "api/comparisons/compareAmounts.ts";

/**
 * Compare the value of a Money object relative to another.
 *
 * You can only compare objects that share the same currency.
 * The function also normalizes objects to the same scale (the highest)
 * before comparing them.
 *
 * It can be passed directly to `Array.prototype.sort`.
 *
 * @param first The first Money object to compare.
 * @param second The second Money object to compare.
 * @returns `-1` if first < second, `1` if first > second, `0` otherwise.
 *
 * @example
 * import { compare, money, USD } from "jsr:@quarzo-life/moneta";
 *
 * const a = money({ amount: 800n, currency: USD });
 * const b = money({ amount: 500n, currency: USD });
 *
 * compare(a, b); // 1
 * [a, b].sort(compare); // [b, a]
 */
export const compare = (first: Money, second: Money): -1 | 0 | 1 =>
  compareAmounts(first, second, (a, b) => a < b ? -1 : a > b ? 1 : 0);
