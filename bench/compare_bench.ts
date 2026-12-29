import { compare, createDinero, dinero } from "npm:dinero.js@2.0.2";
import { calculator } from "npm:dinero.js@2.0.2/bigint";
import { compare as compare_moneta } from "../mod.ts";
import { USD } from "../src/currencies/usd.ts";
import { money } from "../mod.ts";

const USD_Bigint = {
  code: "USD",
  base: 10n,
  exponent: 2n,
};

const dineroBigint = createDinero({ calculator });

/*
    Compare 2 objects
*/

Deno.bench("Money", { group: "compare 2 objects" }, () => {
  const d1 = money({ amount: 500n, currency: USD });
  const d2 = money({ amount: 100n, currency: USD });

  compare_moneta(d1, d2); // 1
});

Deno.bench("Dinero.js : number", { group: "compare 2 objects" }, () => {
  const d1 = dinero({ amount: 500, currency: USD });
  const d2 = dinero({ amount: 100, currency: USD });

  compare(d1, d2); // 1
});

Deno.bench("Dinero.js : bigint", { group: "compare 2 objects" }, () => {
  const d1 = dineroBigint({ amount: 500n, currency: USD_Bigint });
  const d2 = dineroBigint({ amount: 100n, currency: USD_Bigint });

  compare(d1, d2); // 1
});

/*
    Compare 2 objects with different scales
*/

Deno.bench("Money", { group: "compare 2 scales" }, () => {
  const d1 = money({ amount: 500n, currency: USD });
  const d2 = money({ amount: 5001n, currency: USD, scale: 3 });

  compare_moneta(d1, d2); // -1
});

Deno.bench("Dinero.js : number", { group: "compare 2 scales" }, () => {
  const d1 = dinero({ amount: 500, currency: USD });
  const d2 = dinero({ amount: 5001, currency: USD, scale: 3 });

  compare(d1, d2); // -1
});

Deno.bench("Dinero.js : bigint", { group: "compare 2 scales" }, () => {
  const d1 = dineroBigint({ amount: 500n, currency: USD_Bigint });
  const d2 = dineroBigint({ amount: 5001n, currency: USD_Bigint, scale: 3n });

  compare(d1, d2); // -1
});

/*
    Sort 1000 objects. `toSorted` leaves the shuffled input untouched, so every
    iteration sorts the same array.
*/

// 7919 is coprime with 1000: a deterministic shuffle of 0..999.
const amounts = Array.from({ length: 1000 }, (_, i) => (i * 7919) % 1000);

const moneys = amounts.map((amount) => money({ amount, currency: USD }));
const dineros = amounts.map((amount) => dinero({ amount, currency: USD }));
const dinerosBigint = amounts.map((amount) =>
  dineroBigint({ amount: BigInt(amount), currency: USD_Bigint })
);

Deno.bench("Money", { group: "sort 1000 objects" }, () => {
  moneys.toSorted(compare_moneta);
});

Deno.bench("Dinero.js : number", { group: "sort 1000 objects" }, () => {
  dineros.toSorted(compare);
});

Deno.bench("Dinero.js : bigint", { group: "sort 1000 objects" }, () => {
  dinerosBigint.toSorted(compare);
});
