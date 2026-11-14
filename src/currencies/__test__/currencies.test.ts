import { describe, expect, test } from "vitest";
import { CURRENCIES } from "currencies/index.ts";

describe("CURRENCIES", () => {
  test.each(Object.entries(CURRENCIES))(
    "%s is registered under its own code",
    (key, currency) => {
      expect(currency.code).toBe(key);
    },
  );
});
