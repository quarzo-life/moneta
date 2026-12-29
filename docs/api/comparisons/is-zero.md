---
title: isZero
description: Check whether the value of a Money object is zero.
returns: boolean
---

# isZero

Check whether the value of a Money object is zero, i.e. whether its amount is
`0`.

## Parameters

| Name           | Type    | Description                | Required |
| -------------- | ------- | -------------------------- | -------- |
| `monetaObject` | `Money` | The Money object to check. | Yes      |

## Code examples

```ts
import { isZero, money, USD } from "jsr:@quarzo-life/moneta";

isZero(money({ amount: 100n, currency: USD })); // false
isZero(money({ amount: 0n, currency: USD })); // true
isZero(money({ amount: -100n, currency: USD })); // false
```
