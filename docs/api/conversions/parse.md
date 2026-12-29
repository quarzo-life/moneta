---
title: parse
description: Parse a JSON string back into a Money object.
returns: Money
---

# parse

Parse a JSON string produced by `JSON.stringify(money)` back into a `Money`
object.

`Money.toJSON()` serializes `amount` as a string with a trailing `n` (e.g.
`"500n"`) because `bigint` isn't JSON-serializable. `parse` reverses that: it
uses [`bigIntReviver`](/api/helpers/json-bigint) to restore the `bigint`, then
rebuilds the object through [`money()`](/api/money) — so the result is validated
and frozen like any other `Money` object.

## Parameters

| Name                 | Type                  | Description                                                                   | Required |
| -------------------- | --------------------- | ----------------------------------------------------------------------------- | -------- |
| `text`               | `string`              | A Money object previously serialized to JSON.                                 | Yes      |
| `options.currencies` | `readonly Currency[]` | Custom currencies to resolve codes with. They take precedence over built-ins. | No       |

A missing `scale` defaults to the currency exponent, like in `money()`.

## Throws

- If `amount` is missing or isn't an integer.
- If `currency` is missing, or is neither a built-in code nor one of
  `options.currencies`.

## Code examples

### Round-trip a Money object through JSON

```ts
import { EUR, money, parse } from "jsr:@quarzo-life/moneta";

const original = money({ amount: 500n, currency: EUR });

const json = JSON.stringify(original); // '{"amount":"500n","currency":"EUR","scale":2}'

const restored = parse(json);

restored.amount; // 500n
restored.currency.code; // "EUR"
```

### Parse a custom currency

`toJSON()` only stores the currency code, so give custom currencies back to
`parse`:

```ts
import { money, parse } from "jsr:@quarzo-life/moneta";
import type { Currency } from "jsr:@quarzo-life/moneta";

const BTC: Currency = { code: "BTC", base: 10, exponent: 8 };

const json = JSON.stringify(money({ amount: 100_000_000n, currency: BTC }));

parse(json, { currencies: [BTC] }); // 1 BTC
```
