import { describe, expect, test } from "vitest";
import * as fc from "fast-check";
import { MGA, USD } from "currencies/index.ts";
import { equal, multiply, toSnapshot, toUnits } from "api/index.ts";
import { money } from "mod";

// Number tests
test("multiply - number: multiplies positive Money objects", () => {
  const d = money({ amount: 400n, currency: USD });

  expect(toSnapshot(multiply(d, 4))).toEqual({
    amount: 1600n,
    scale: 2,
    currency: USD,
  });
  expect(toSnapshot(multiply(d, -1))).toEqual({
    amount: -400n,
    scale: 2,
    currency: USD,
  });
});

test("multiply - number: multiplies negative Money objects", () => {
  const d = money({ amount: -400n, currency: USD });

  expect(toSnapshot(multiply(d, 4))).toEqual({
    amount: -1600n,
    scale: 2,
    currency: USD,
  });
  expect(toSnapshot(multiply(d, 1))).toEqual({
    amount: -400n,
    scale: 2,
    currency: USD,
  });
});

test("multiply - number: converts multiplied amount to safest scale", () => {
  const d = money({ amount: 401n, currency: USD });

  const snapshot = toSnapshot(multiply(d, { amount: 2001n, scale: 3 }));
  expect(snapshot).toEqual({
    amount: 802401n,
    scale: 5,
    currency: USD,
  });
});

describe("multiply - non-decimal currencies", () => {
  // The multiplier's scale is always decimal, whatever the currency base.
  const half = { amount: 5n, scale: 1 };

  test("applies a scaled multiplier in a single base", () => {
    const m = money({ amount: 50n, currency: MGA }); // 10 ariary

    expect(toSnapshot(multiply(m, half))).toEqual({
      amount: 25n,
      scale: 1,
      currency: MGA,
    });
  });

  test("applies a scaled multiplier in a multi-base", () => {
    const GBP = { code: "GBP", base: [20, 12], exponent: 1 };
    const m = money({ amount: 267n, currency: GBP }); // £1 2s 3d

    expect(toUnits(multiply(m, { amount: 20n, scale: 1 }))).toEqual([
      2n,
      4n,
      6n,
    ]);
    // Half a penny needs one more scale step.
    expect(toSnapshot(multiply(m, half))).toEqual({
      amount: 32040n,
      scale: 2,
      currency: GBP,
    });
  });

  test("throws when the product has no exact representation", () => {
    const m = money({ amount: 1n, currency: MGA });

    expect(() => multiply(m, half)).toThrow(
      "[Money] Division has no exact result in the currency base.",
    );
  });

  test("agrees with the same factor given as an integer", async () => {
    await fc.assert(
      fc.property(
        fc.bigInt({ min: -100000n, max: 100000n }),
        fc.integer({ min: -1000, max: 1000 }),
        fc.integer({ min: 0, max: 5 }),
        (amount, factor, scale) => {
          const m = money({ amount, currency: MGA });
          const scaled = {
            amount: BigInt(factor) * 10n ** BigInt(scale),
            scale,
          };

          expect(equal(multiply(m, scaled), multiply(m, factor))).toBe(true);
        },
      ),
    );
  });
});
