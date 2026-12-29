import type { Money } from "money/index.ts";
import { getDivisors, getScaleFactor, isArray } from "utils/index.ts";
import { Transformer } from "types/types.ts";

/**
 * Get the amount of a new Money object in units.
 * This function returns the total amount divided into each unit and sub-unit, as an array. For example, an object representing $10.45 expressed as 1045 (with currency USD and no custom scale) would return [10, 45] for 10 dollars and 45 cents.
 *
 * When specifying multiple bases, the function returns as many units as necessary.
 *
 * @param monetaObject The Money object to format.
 * @param transformer An optional transformer function.
 * @returns The units, or the transformer's return value.
 * @example // Format an object in units

 * import { money, toUnits, USD } from "jsr:@quarzo-life/moneta"

const first = money({ amount: 1050, currency: USD });
const second = money({ amount: 10545, currency: USD, scale: 3 });

toUnits(first); // [10n, 50n]
toUnits(second); // [10n, 545n]

* @example // Format a non-decimal object

 * import { money, toUnits } from "jsr:@quarzo-life/moneta"

const GRD = { code: 'GRD', base: 6, exponent: 1 };
const d = money({ amount: 9, currency: GRD });

toUnits(d); // [1n, 3n]

* @example // Format an object with multiple subdivisions

 * import { money, toUnits } from "jsr:@quarzo-life/moneta"

const GBP = { code: 'GBP', base: [20, 12], exponent: 1 };
const d = money({ amount: 267n, currency: GBP });

toUnits(d); // [1n, 2n, 3n]

* @example // Use a custom transformer

// If you need to further transform the value before returning it, you can pass a custom function.

 * import { money, toUnits } from "jsr:@quarzo-life/moneta"

const GBP = { code: 'GBP', base: [20, 12], exponent: 1 };
const d = money({ amount: 267n, currency: GBP });

const labels = ['pounds', 'shillings', 'pence'];

toUnits(d, ({ value }) =>
  value
    .filter((amount) => amount > 0n)
    .map((amount, index) => `${amount} ${labels[index]}`)
    .join(', ')
);

 */
export function toUnits(monetaObject: Money): readonly bigint[];
/** Get the amount in units, passed through `transformer`. */
export function toUnits<TOutput>(
  monetaObject: Money,
  transformer: Transformer<TOutput, readonly bigint[]>,
): TOutput;
/** Get the amount in units, passed through `transformer` when there is one. */
export function toUnits<TOutput>(
  monetaObject: Money,
  transformer?: Transformer<TOutput, readonly bigint[]>,
): TOutput | readonly bigint[];
export function toUnits<TOutput>(
  monetaObject: Money,
  transformer?: Transformer<TOutput, readonly bigint[]>,
): TOutput | readonly bigint[] {
  const { amount, currency, scale } = monetaObject;
  const bases = isArray(currency.base) ? currency.base : [currency.base];
  // Powers are computed as bigint: `base ** scale` on numbers is inexact past
  // 2^53 (from scale 23 in base 10).
  const divisors = getDivisors(bases).map((divisor) =>
    getScaleFactor(divisor, scale)
  );
  const value = divisors.reduce<readonly bigint[]>(
    (amounts, divisor, index) => {
      const amountLeft = amounts[index];

      const quotient = amountLeft / divisor;
      const remainder = amountLeft % divisor;

      return [...amounts.filter((_, i) => i !== index), quotient, remainder];
    },
    [amount],
  );

  return transformer ? transformer({ value, currency }) : value;
}
