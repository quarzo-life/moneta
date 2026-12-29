---
title: compare
description: Compare two Money objects, returning -1, 0 or 1.
returns: -1 | 0 | 1
---

# compare

Compare the value of a Money object relative to another. Returns `-1` if `first`
is less than `second`, `1` if it is greater, and `0` if both are equal.

**You can only compare objects that share the same currency.** The function also
normalizes objects to the same scale (the highest) before comparing them.

## Parameters

| Name     | Type    | Description                         | Required |
| -------- | ------- | ----------------------------------- | -------- |
| `first`  | `Money` | The first Money object to compare.  | Yes      |
| `second` | `Money` | The second Money object to compare. | Yes      |

## Throws

- If `first` and `second` don't share the same currency.

## Code examples

### Compare two objects

```ts
import { compare, money, USD } from "jsr:@quarzo-life/moneta";

const first = money({ amount: 800n, currency: USD });
const second = money({ amount: 500n, currency: USD });

compare(first, second); // 1
compare(second, first); // -1
compare(first, first); // 0
```

### Sort Money objects

```ts
import { compare, money, USD } from "jsr:@quarzo-life/moneta";

const prices = [800n, 500n, 650n].map((amount) =>
  money({ amount, currency: USD })
);

prices.sort(compare); // $5.00, $6.50, $8.00
```
