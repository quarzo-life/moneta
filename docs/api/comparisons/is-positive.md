---
title: isPositive
description: Check whether the value of a Money object is positive.
returns: boolean
---

# isPositive

Check whether the value of a Money object is positive, i.e. whether its amount
is strictly greater than `0`. Zero is not positive.

## Parameters

| Name           | Type    | Description                | Required |
| -------------- | ------- | -------------------------- | -------- |
| `monetaObject` | `Money` | The Money object to check. | Yes      |

## Code examples

```ts
import { isPositive, money, USD } from "jsr:@quarzo-life/moneta";

isPositive(money({ amount: 100n, currency: USD })); // true
isPositive(money({ amount: 0n, currency: USD })); // false
isPositive(money({ amount: -100n, currency: USD })); // false
```
