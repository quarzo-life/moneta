import { describe, expect, expectTypeOf, test } from "vitest";
import * as fc from "fast-check";
import { EUR, MGA, money, toUnits, USD } from "mod";

const GBP = { code: "GBP", base: [20, 12], exponent: 1 };

describe("toUnits", () => {
  test("splits a decimal amount at its scale", () => {
    expect(toUnits(money({ amount: 1050n, currency: USD }))).toEqual([
      10n,
      50n,
    ]);
    expect(toUnits(money({ amount: 10545n, currency: USD, scale: 3 })))
      .toEqual([10n, 545n]);
  });

  test("splits non-decimal amounts", () => {
    expect(toUnits(money({ amount: 13n, currency: MGA }))).toEqual([2n, 3n]);
    expect(toUnits(money({ amount: 267n, currency: GBP }))).toEqual([
      1n,
      2n,
      3n,
    ]);
  });

  test("returns the transformer's own type", () => {
    const labels = ["pounds", "shillings", "pence"];
    const formatted = toUnits(
      money({ amount: 267n, currency: GBP }),
      ({ value }) => value.map((v, i) => `${v} ${labels[i]}`).join(", "),
    );

    expectTypeOf(formatted).toEqualTypeOf<string>();
    expect(formatted).toBe("1 pounds, 2 shillings, 3 pence");
  });

  test("stays exact at any scale", async () => {
    await fc.assert(
      fc.property(
        fc.bigInt({ min: 0n, max: 10n ** 12n }),
        fc.integer({ min: 0, max: 60 }),
        fc.bigInt({ min: 0n }),
        (whole, scale, seed) => {
          const factor = 10n ** BigInt(scale);
          const fraction = seed % factor;
          const m = money({
            amount: whole * factor + fraction,
            currency: EUR,
            scale,
          });

          expect(toUnits(m)).toEqual([whole, fraction]);
        },
      ),
    );
  });

  test("stays exact at a large scale in a multi-base currency", () => {
    const pound = 240n ** 20n;
    const m = money({ amount: 3n * pound + 1n, currency: GBP, scale: 20 });

    expect(toUnits(m)).toEqual([3n, 0n, 1n]);
  });
});
