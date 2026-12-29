import { allocate, createDinero, dinero } from "npm:dinero.js@2.0.2";
import { calculator } from "npm:dinero.js@2.0.2/bigint";
import { allocate as allocate_moneta } from "../mod.ts";
import { EUR } from "../src/currencies/eur.ts";
import { money } from "../mod.ts";

const EUR_Bigint = {
  code: "EUR",
  base: 10n,
  exponent: 2n,
};

Deno.bench("Money", { group: "allocate" }, () => {
  const ratios = [
    { amount: 505n, scale: 1 },
    { amount: 495n, scale: 1 },
  ]; // translates to ratios 50.5 and 49.5
  const m = money({ amount: 100n, currency: EUR });

  allocate_moneta(m, ratios);
});

Deno.bench("Dinero.js : number", { group: "allocate" }, () => {
  const ratios = [
    { amount: 505, scale: 1 },
    { amount: 495, scale: 1 },
  ]; // translates to ratios 50.5 and 49.5
  const d = dinero({ amount: 100, currency: EUR });

  allocate(d, ratios);
});

Deno.bench("Dinero.js : bigint", { group: "allocate" }, () => {
  const dineroBigint = createDinero({ calculator });

  const ratios = [
    { amount: 505n, scale: 1n },
    { amount: 495n, scale: 1n },
  ]; // translates to ratios 50.5 and 49.5
  const d = dineroBigint({ amount: 100n, currency: EUR_Bigint });

  allocate(d, ratios);
});
