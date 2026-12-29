import { describe, expect, test } from "vitest";
import { isNegative, isPositive, isZero, money, USD } from "mod";

describe("isZero, isPositive, isNegative", () => {
  test.each([
    { amount: 1n, zero: false, positive: true, negative: false },
    { amount: 0n, zero: true, positive: false, negative: false },
    { amount: -1n, zero: false, positive: false, negative: true },
  ])("checks the sign of $amount", ({ amount, zero, positive, negative }) => {
    // The scale has no influence on the sign.
    for (const scale of [0, 2, 30]) {
      const m = money({ amount, currency: USD, scale });

      expect(isZero(m)).toBe(zero);
      expect(isPositive(m)).toBe(positive);
      expect(isNegative(m)).toBe(negative);
    }
  });
});
