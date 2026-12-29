/**
 * Example of how to use the Money library.
 * @module example
 */
import {
  add,
  allocate,
  assert,
  compare,
  convert,
  dangerDivide,
  dangerTransformScale,
  divideExact,
  EUR,
  fxRate,
  halfEven,
  haveSameAmount,
  haveSameCurrency,
  isNegative,
  isPositive,
  isZero,
  JPY,
  maxBigIntArray,
  maximum,
  minBigIntArray,
  minimum,
  type Money,
  money,
  multiply,
  normalizeScale,
  rescaleExact,
  subtract,
  toDecimal,
  toSnapshot,
  toUnits,
  up,
  USD,
  zeroMoney,
} from "mod"; // "jsr:@quarzo-life/moneta";

// examples
const example1 = () => {
  console.log("To add many Money object");
  const d1 = money({ amount: 300n, currency: USD });
  const d2 = money({ amount: 200n, currency: USD });
  const d3 = money({ amount: 100n, currency: USD });

  const addMany = (addends: Money[]) => addends.reduce(add);

  console.log(toSnapshot(addMany([d1, d2, d3]))); // a Money object with amount 600
};

const example2 = () => {
  console.log("Subtract more than two objects");

  const d1 = money({ amount: 400n, currency: USD });
  const d2 = money({ amount: 200n, currency: USD });
  const d3 = money({ amount: 100n, currency: USD });

  const subtractMany = (subtrahends: Money[]) => subtrahends.reduce(subtract);

  console.log(toSnapshot(subtractMany([d1, d2, d3]))); // a Money object with amount 100
};

const example3 = () => {
  console.log("Subtract objects with a different scale");

  const d1 = money({ amount: 500n, currency: USD });
  const d2 = money({ amount: 1000n, currency: USD, scale: 3 });

  console.log(toSnapshot(subtract(d1, d2))); // a Money object with amount 4000 and scale 3
};

const example4 = () => {
  console.log("Allocate Money object");

  const m = money({ amount: 1003n, currency: EUR });
  const [m1, m2, m3] = allocate(m, [0, 50, 50]);

  console.log(toSnapshot(m1)); // a Money object with amount 0
  console.log(toSnapshot(m2)); // a Money object with amount 502
  console.log(toSnapshot(m3)); // a Money object with amount 501
};

const example5 = () => {
  console.log("Multiply Money object");

  const d = money({ amount: 401n, currency: EUR });
  const result = multiply(d, { amount: 2001n, scale: 3 });

  console.log(toSnapshot(result)); // a Money object with amount 802401 and scale 5
};

const example6 = () => {
  console.log("Trim a Money object's scale");

  const d = money({ amount: 500000n, currency: USD, scale: 5 });
  const result = rescaleExact(d);

  console.log(toSnapshot(result)); // a Money object with amount 500 and scale 2
};

const example7 = () => {
  console.log("Compare two objects with different amount");

  const d1 = money({ amount: 1000n, currency: USD });
  const d2 = money({ amount: 2000n, currency: USD });

  console.log(haveSameAmount([d1, d2])); // false
};

const example8 = () => {
  console.log("Compare two objects with the same amount once normalized");

  const d1 = money({ amount: 1000n, currency: USD });
  const d2 = money({ amount: 10000n, currency: USD, scale: 3 });

  console.log(haveSameAmount([d1, d2])); // true
};

const example9 = () => {
  console.log("Rescale an object exactly");

  const d = money({ amount: 12300n, currency: USD, scale: 4 }); // $1.2300

  console.log(toSnapshot(rescaleExact(d, 2))); // a Money object with amount 123 and scale 2
  console.log(toSnapshot(rescaleExact(d, 6))); // a Money object with amount 1230000 and scale 6

  try {
    rescaleExact(money({ amount: 1234n, currency: USD, scale: 3 }), 2); // $1.234
  } catch (e) {
    console.log((e as Error).message); // [Money] Rescaling would discard non-zero digits.
  }
};

const example10 = () => {
  console.log("Reduce the scale with an explicit rounding");

  const d = money({ amount: 10455n, currency: USD, scale: 3 });

  console.log(toSnapshot(dangerTransformScale(d, 2, up))); // a Money object with amount 1046 and scale 2
};

const example11 = () => {
  console.log("Format an object in units");

  const d1 = money({ amount: 1050n, currency: USD });
  const d2 = money({ amount: 10545n, currency: USD, scale: 3 });

  console.log(toUnits(d1)); // [10, 50]
  console.log(toUnits(d2)); // [10, 545]
};

const example12 = () => {
  console.log("Format a non-decimal object");

  const GRD = { code: "GRD", base: 6, exponent: 1 };
  const d = money({ amount: 9n, currency: GRD });

  console.log(toUnits(d)); // [1, 3]
};

const example13 = () => {
  console.log("Format an object with multiple subdivisions");

  const GBP = { code: "GBP", base: [20, 12], exponent: 1 };
  const d = money({ amount: 267n, currency: GBP });

  console.log(toUnits(d)); // [1, 2, 3]
};

/*
const example14 = () => {
  console.log("Use a custom transformer");

  const GBP = { code: "GBP", base: [20, 12], exponent: 1 };
  const d = money({ amount: 267n, currency: GBP });

  const labels = ["pounds", "shillings", "pence"];

  console.log(
    toUnits(d, ({ value }) =>
      value
        .filter((amount) => amount > 0n)
        .map((amount, index) => `${amount} ${labels[index]}`)
        .join(", "),
    ),
  );
};
*/

const example15 = () => {
  console.log("Format an object in decimal format");

  const d1 = money({ amount: 1050n, currency: USD });
  const d2 = money({ amount: 10545n, currency: USD, scale: 3 });

  console.log(toDecimal(d1)); // "10.50"
  console.log(toDecimal(d2)); // "10.545"
};

const example16 = () => {
  console.log("Use a custom transformer");

  const d = money({ amount: 1050n, currency: USD });

  console.log(
    toDecimal(d, ({ value, currency }) => `${currency.code} ${value}`),
  ); // "USD 10.50"
};

const example17 = () => {
  console.log("Normalize objects to the same scale");

  const d1 = money({ amount: 100n, currency: USD, scale: 2 });
  const d2 = money({ amount: 2000n, currency: USD, scale: 3 });

  const [one, two] = normalizeScale([d1, d2]);

  console.log(toSnapshot(one)); // a Money object with amount 1000 and scale 3
  console.log(toSnapshot(two)); // a Money object with amount 2000 and scale 3
};

const example18 = () => {
  console.log("Compare two objects with the same currency");

  const d1 = money({ amount: 1000n, currency: USD });
  const d2 = money({ amount: 2000n, currency: USD });

  console.log(haveSameCurrency([d1, d2])); // true
};

const example19 = () => {
  console.log("Compare two objects with different currencies");

  const d1 = money({ amount: 1000n, currency: USD });
  const d2 = money({ amount: 10000n, currency: EUR });

  console.log(haveSameCurrency([d1, d2])); // false
};

const example20 = () => {
  console.log("Create a snapshot of a Money object");

  const d = money({ amount: 1000n, currency: USD });

  console.log(toSnapshot(d)); // { amount: 1000n, currency: USD, scale: 2 }
};

const example21 = () => {
  console.log("Stringify/Parse a object including a Money object");

  const anOjbect = {
    id: 1,
    amount: money({ amount: "1000", currency: USD }),
  };

  const a = JSON.stringify(anOjbect);
  console.log(a);
  // try to parse the stringified object
  const parsedObject = JSON.parse(a);
  console.log(parsedObject);
  const b = money(parsedObject.amount);
  console.log(b);
};

const example22 = () => {
  console.log("Zero Money object");

  const zeroEUR = zeroMoney("EUR");
  console.log(zeroEUR);
  const zeroUSD = zeroMoney(USD);
  console.log(zeroUSD);
};

const example23 = () => {
  console.log("Print a object including a Money object");

  const anOjbect = {
    id: 1,
    amount: money({ amount: "1000", currency: USD }),
  };

  console.log(USD);
  console.log(anOjbect);

  const d = money({ amount: 100123n, currency: USD, scale: 3 });

  console.log(
    toDecimal(
      d,
      ({ value, currency }) =>
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: currency.code,
        })
          .format(Number(value)),
    ),
  );
  console.log(
    toDecimal(
      d,
      ({ value, currency }) =>
        new Intl.NumberFormat("fr-FR", {
          style: "currency",
          currency: currency.code,
        })
          .format(Number(value)),
    ),
  );
};

const example24 = () => {
  const d1 = money({ amount: 150, currency: USD });
  const d2 = money({ amount: 50, currency: USD });

  console.log(minimum([d1, d2]));
  console.log(maximum([d1, d2]));

  const d3 = money({ amount: 500n, currency: USD });
  const d4 = money({ amount: 1000n, currency: USD, scale: 3 });

  console.log(maximum([d3, d4]));
};

const example25 = () => {
  console.log("Convert an object");

  const fx = { from: EUR, to: JPY, rate: { amount: 1826655n, scale: 4 } };
  const d = money({ amount: 1000, currency: EUR, scale: 0 });

  const dJPY = convert(d, fx);

  console.log(d, dJPY);
  console.log(
    toDecimal(
      d,
      ({ value, currency }) =>
        new Intl.NumberFormat("fr-FR", {
          style: "currency",
          currency: currency.code,
        })
          .format(Number(value)),
    ),
    "=>",
    toDecimal(
      dJPY,
      ({ value, currency }) =>
        new Intl.NumberFormat("fr-FR", {
          style: "currency",
          currency: currency.code,
        })
          .format(Number(value)),
    ),
  );
};

const example26 = () => {
  console.log("Allocate an investment object");

  const mm = money({ amount: 100153n, currency: EUR });
  const mm1 = money({ amount: 10153n, currency: EUR });
  const mm2 = money({ amount: 4510n, currency: EUR });
  const mm3 = money({ amount: 4500n, currency: EUR });
  const [m1, m2, m3] = allocate(mm, [mm1, mm2, mm3]);
  const [r1, r2, r3] = allocate(mm, [10153, 4510, 4500]);

  console.log(m1, m2, m3);
  console.log(r1, r2, r3);
  console.log(toSnapshot(m1));
  console.log(toSnapshot(m2));
  console.log(toSnapshot(m3));
};

const example27 = () => {
  console.log("Divide exactly, or round explicitly");

  const d = money({ amount: 100n, currency: EUR }); // 1,00 €

  console.log(toSnapshot(divideExact(d, 8))); // a Money object with amount 125 and scale 3

  try {
    divideExact(d, 3);
  } catch (e) {
    console.log((e as Error).message); // [Money] Division has no exact result in the currency base.
  }

  console.log(toSnapshot(dangerDivide(d, 3, halfEven, 4))); // a Money object with amount 3333 and scale 4
};

const example28 = () => {
  console.log("Build a traceable FX rate and choose the conversion rounding");

  const fx = fxRate({
    from: "EUR",
    to: "USD",
    rate: { amount: 11n, scale: 1 }, // 1 EUR = 1.1 USD
    context: {
      id: "ecb-2026-10-21-usd",
      source: "ECB",
      kind: "reference",
      quotedAt: "2026-10-21",
    },
  });

  const d = money({ amount: 115n, currency: EUR }); // 1,15 € → 1.265 $

  console.log(toSnapshot(convert(d, fx))); // amount 127 (halfUp, default)
  console.log(toSnapshot(convert(d, fx, halfEven))); // amount 126
  console.log(fx.context);
};

const example29 = () => {
  console.log("Bigint helpers");

  const amounts = [150n, 50n, 300n];
  assert(amounts.length > 0, "At least one amount is required.");

  console.log(maxBigIntArray(amounts)); // 300n
  console.log(minBigIntArray(amounts)); // 50n
};

const example30 = () => {
  console.log("Compare, sort and check the sign");
  const prices = [800n, -500n, 0n].map((amount) =>
    money({ amount, currency: USD })
  );

  console.log(prices.sort(compare).map((m) => toDecimal(m))); // ["-5.00", "0.00", "8.00"]
  console.log(prices.map(isNegative)); // [true, false, false]
  console.log(prices.map(isZero)); // [false, true, false]
  console.log(prices.map(isPositive)); // [false, false, true]
};

// Run all examples
example1();
example2();
example3();
example4();
example5();
example6();
example7();
example8();
example9();
example10();
example11();
example12();
example13();
// example14();
example15();
example16();
example17();
example18();
example19();
example20();
example21();
example22();
example23();
example24();
example25();
example26();
example27();
example28();
example29();
example30();
