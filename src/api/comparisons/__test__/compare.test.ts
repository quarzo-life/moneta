import { describe, expect, test } from "vitest";
import * as fc from "fast-check";
import {
  compare,
  equal,
  EUR,
  greaterThan,
  lessThan,
  MGA,
  money,
  toDecimal,
  USD,
} from "mod";

describe("compare", () => {
  const lesser = money({ amount: 500n, currency: USD });
  const greater = money({ amount: 800n, currency: USD });

  test("returns -1, 0 or 1", () => {
    expect(compare(lesser, greater)).toBe(-1);
    expect(compare(greater, lesser)).toBe(1);
    expect(compare(lesser, lesser)).toBe(0);
  });

  test("normalizes scales", () => {
    expect(compare(lesser, money({ amount: 5000n, currency: USD, scale: 3 })))
      .toBe(0);
    expect(compare(lesser, money({ amount: 5001n, currency: USD, scale: 3 })))
      .toBe(-1);
  });

  test("normalizes scales in a non-decimal currency", () => {
    const m = money({ amount: 5n, currency: MGA });

    expect(compare(m, money({ amount: 25n, currency: MGA, scale: 2 }))).toBe(0);
  });

  test("sorts Money objects", () => {
    const sorted = [800n, -500n, 0n, 650n]
      .map((amount) => money({ amount, currency: USD }))
      .sort(compare);

    expect(sorted.map((m) => toDecimal(m))).toEqual([
      "-5.00",
      "0.00",
      "6.50",
      "8.00",
    ]);
  });

  test("throws when currencies differ", () => {
    expect(() => compare(lesser, money({ amount: 500n, currency: EUR })))
      .toThrow("[Money] Objects must have the same currency.");
  });

  test("agrees with lessThan, equal and greaterThan", async () => {
    const arbitrary = fc.record({
      amount: fc.bigInt({ min: -1000n, max: 1000n }),
      scale: fc.integer({ min: 0, max: 3 }),
    }).map((options) => money({ ...options, currency: USD }));

    await fc.assert(
      fc.property(arbitrary, arbitrary, (a, b) => {
        const result = compare(a, b);

        expect(result === -1).toBe(lessThan(a, b));
        expect(result === 0).toBe(equal(a, b));
        expect(result === 1).toBe(greaterThan(a, b));
      }),
    );
  });
});
