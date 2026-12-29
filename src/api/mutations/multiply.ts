import { type Money, money } from "money/index.ts";
import { ScaledAmount } from "types/types.ts";
import { getAmountAndScale } from "utils/index.ts";
import { isDecimal } from "utils/isDecimal.ts";
import { divideExact } from "api/mutations/divideExact.ts";

/**
 * Multiply a Money object.
 *
 * If you need to multiply by a fractional multiplier, you shouldn't use floats, but scaled amounts instead.
 * For example, instead of passing 2.1, you should pass { amount: 21n, scale: 1 }.
 * When using scaled amounts, the function converts the returned objects to the safest scale.
 *
 * The multiplier's scale is always decimal. In a non-decimal currency, the scale
 * of the result therefore only grows as much as needed to stay exact.
 *
 * @param multiplicand Money object
 * @param multiplier multiplier : ScaledAmount | number ex :  { amount: 21n, scale: 1 } or 3
 * @returns Money object
 * @throws if the product has no finite representation in a non-decimal currency
 * (e.g. half an iraimbilanja, in base 5).
 * @example // Multiply by an integer
 * import { Money, multiply, EUR } from "jsr:@quarzo-life/moneta"

const d = money({ amount: 400n, currency: EUR });

multiply(d, 4); // a Money object with amount 1600

* @example // Multiply by a scaled multiplier
 * import { Money, multiply, EUR } from "jsr:@quarzo-life/moneta"

const d = money({ amount: 401n, currency: EUR });

multiply(d, { amount: 2001n, scale: 3 }); // a Money object with amount 802401 and scale 5

 */
export const multiply = (
  multiplicand: Money,
  multiplier: ScaledAmount | number,
): Money => {
  const { amount, currency, scale } = multiplicand;

  const { amount: multiplierAmount, scale: multiplierScale } =
    getAmountAndScale(multiplier);

  const product = amount * multiplierAmount;

  // `scale` counts steps in the currency base, `multiplierScale` in base 10:
  // they only add up when the currency is decimal.
  if (multiplierScale !== 0 && !isDecimal(multiplicand)) {
    return divideExact(
      money({ amount: product, currency, scale }),
      10n ** BigInt(multiplierScale),
    );
  }

  return money({
    amount: product,
    currency,
    scale: scale + multiplierScale,
  });
};
