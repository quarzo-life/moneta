---
title: isNegative
description: Check whether the value of a Money object is negative.
returns: boolean
---

# isNegative

Check whether the value of a Money object is negative, i.e. whether its amount
is strictly less than `0`. Zero is not negative.

## Parameters

| Name           | Type    | Description                | Required |
| -------------- | ------- | -------------------------- | -------- |
| `monetaObject` | `Money` | The Money object to check. | Yes      |

## Code examples

```ts
import { isNegative, money, USD } from "jsr:@quarzo-life/moneta";

isNegative(money({ amount: 100n, currency: USD })); // false
isNegative(money({ amount: 0n, currency: USD })); // false
isNegative(money({ amount: -100n, currency: USD })); // true
```
