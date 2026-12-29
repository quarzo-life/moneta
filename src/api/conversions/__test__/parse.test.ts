import { describe, expect, test } from "vitest";
import * as fc from "fast-check";
import {
  CURRENCIES,
  type CurrencyCode,
  EUR,
  JPY,
  money,
  parse,
  toSnapshot,
} from "mod";

const BTC = { code: "BTC", base: 10, exponent: 8 };

describe("parse", () => {
  test("round-trips any built-in currency, amount and scale", async () => {
    await fc.assert(
      fc.property(
        fc.constantFrom(...Object.keys(CURRENCIES) as CurrencyCode[]),
        fc.bigInt(),
        fc.integer({ min: 0, max: 30 }),
        (currency, amount, scale) => {
          const m = money({ amount, currency, scale });

          expect(toSnapshot(parse(JSON.stringify(m)))).toEqual(toSnapshot(m));
        },
      ),
    );
  });

  test("defaults a missing scale to the currency exponent, like money()", () => {
    expect(toSnapshot(parse('{"amount":"500n","currency":"EUR"}'))).toEqual({
      amount: 500n,
      scale: 2,
      currency: EUR,
    });
    expect(parse('{"amount":"500n","currency":"JPY"}').scale).toBe(0);
  });

  test("keeps an explicit zero amount and scale", () => {
    expect(toSnapshot(parse('{"amount":"0n","currency":"EUR","scale":0}')))
      .toEqual({ amount: 0n, scale: 0, currency: EUR });
    expect(parse('{"amount":0,"currency":"EUR"}').amount).toBe(0n);
  });

  test.each([
    '{"currency":"EUR","scale":2}',
    '{"amount":null,"currency":"EUR","scale":2}',
    '{"amount":"","currency":"EUR","scale":2}',
    '{"amount":true,"currency":"EUR","scale":2}',
    "null",
    "[]",
  ])("throws without a valid amount: %s", (text) => {
    expect(() => parse(text)).toThrow("[Money]");
  });

  test.each([
    '{"amount":"500n","scale":2}',
    '{"amount":"500n","currency":null,"scale":2}',
    '{"amount":"500n","currency":"XXX","scale":2}',
    '{"amount":"500n","currency":"toString","scale":2}',
  ])("throws without a known currency: %s", (text) => {
    expect(() => parse(text)).toThrow("[Money]");
  });

  test("resolves the custom currencies it is given", () => {
    const m = money({ amount: 100_000_000n, currency: BTC });
    const text = JSON.stringify(m);

    expect(() => parse(text)).toThrow("[Money] Unknown currency code: BTC");
    expect(toSnapshot(parse(text, { currencies: [BTC] }))).toEqual(
      toSnapshot(m),
    );
    expect(
      parse(JSON.stringify(money({ currency: JPY })), {
        currencies: [BTC],
      }).currency,
    ).toBe(JPY);
  });

  test("prefers a custom currency over the built-in with the same code", () => {
    const GBP = { code: "GBP", base: [20, 12], exponent: 1 };
    const m = money({ amount: 267n, currency: GBP });

    expect(parse(JSON.stringify(m), { currencies: [GBP] }).currency).toBe(GBP);
  });

  test("can be passed directly to Array.map", () => {
    const texts = [1n, 2n].map((amount) =>
      JSON.stringify(money({ amount, currency: EUR }))
    );

    expect(texts.map(parse).map((m) => m.amount)).toEqual([1n, 2n]);
  });
});
