import { describe, expect, test } from "vitest";
import { assert, maxBigIntArray, minBigIntArray } from "mod";

describe("helpers exported from the public entrypoint", () => {
  test("assert throws a prefixed error when the condition is false", () => {
    expect(() => assert(true, "nope")).not.toThrow();
    expect(() => assert(false, "nope")).toThrow("[Money] nope");
  });

  test("maxBigIntArray returns the greatest value", () => {
    expect(maxBigIntArray([150n, -50n, 300n])).toBe(300n);
    expect(() => maxBigIntArray([])).toThrow("Array must not be empty");
  });

  test("minBigIntArray returns the lowest value", () => {
    expect(minBigIntArray([150n, -50n, 300n])).toBe(-50n);
    expect(() => minBigIntArray([])).toThrow("Array must not be empty");
  });
});
