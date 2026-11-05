---
theme: default
title: Moneta — Money math without losing cents
info: |
  Internal dev talk about @quarzo-life/moneta: why floats and naive rounding
  lose cents, and how Moneta makes every loss explicit.
author: Quarzo Life Engineering
routerMode: hash
colorSchema: light
fonts:
  sans: Inter
  mono: Roboto Mono
  weights: "400,500,600"
themeConfig:
  primary: "#2D68C4"
lineNumbers: false
transition: slide-left
mdc: true
layout: cover
---

<img src="/moneta.svg" class="w-20 mb-8" alt="Moneta logo" />

<p class="kicker">Internal dev talk</p>

# Money math without losing cents

**@quarzo-life/moneta**: safe monetary calculations, backed by `bigint`

<div class="brand"><b>Quarzo<span>Life</span></b> · Engineering</div>

<!--
Goal of the talk: show that money bugs come from two sources, floats and
rounding, and that the second one survives even when you use integers.
-->

---
layout: intro
---

<p class="kicker" style="color: var(--ql-light-blue)">Warm-up</p>

# A client pays a **€100** annual premium in 12 monthly installments.

How much is each installment?

<v-click>

<div class="big mt-8">€8.33 × 12 = €99.96</div>

Where did the **4 cents** go?

</v-click>

<!--
Let the room answer first. Most people say 8.33. Then reveal the total.
We'll come back to this at the end of part 3.
-->

---

# Agenda

<div class="grid grid-cols-2 gap-6 mt-8">
<div class="card good">
  <div class="label">Part 1</div>
  <div class="value">JavaScript numbers lie</div>
</div>
<div class="card good">
  <div class="label">Part 2</div>
  <div class="value">VAT, the classic trap</div>
</div>
<div class="card good">
  <div class="label">Part 3</div>
  <div class="value">More counterintuitive cases</div>
</div>
<div class="card good">
  <div class="label">Part 4</div>
  <div class="value">Moneta's rules of the road</div>
</div>
</div>

---
layout: section
---

<p class="kicker">Part 1</p>

# JavaScript numbers lie

---

# Floats can't represent cents

```ts {1|2-3|4|5-6|7}
0.1 + 0.2               // 0.30000000000000004
19.99 * 100             // 1998.9999999999998
Math.floor(19.99 * 100) // 1998   ← one cent gone
(1.005).toFixed(2)      // "1.00" ← should be "1.01"
Math.round(2.5)         // 3
Math.round(-2.5)        // -2     ← not symmetric
2 ** 53 + 1             // 9007199254740992 ← off by one
```

<v-click>

<div class="takeaway">
A <code>number</code> is a binary fraction. <strong>0.1 doesn't exist in base 2.</strong>
Past 2<sup>53</sup>, integers don't either. That matters for crypto amounts in wei.
</div>

</v-click>

<!--
19.99 * 100 is the one that bites in real code: converting a price typed by a
user into cents with Math.floor.
-->

---

# Moneta's answer: integers + scale

```ts
import { EUR, money, multiply, toDecimal } from "jsr:@quarzo-life/moneta";

const price = money({ amount: 1999n, currency: EUR }); // €19.99
price.amount; // 1999n  ← integer count of cents, a bigint
price.scale;  // 2
toDecimal(price); // "19.99"
```

<v-click>

Precision **grows** instead of being dropped:

```ts
const grown = multiply(money({ amount: 401n, currency: EUR }), { amount: 2001n, scale: 3 });
toDecimal(grown); // "8.02401"  (4.01 × 2.001, scale 5, nothing lost)
```

</v-click>

<v-click>

<div class="takeaway">
No <code>number</code> arithmetic anywhere. <strong>Nothing is rounded until you decide to.</strong>
</div>

</v-click>

---
layout: section
---

<p class="kicker">Part 2</p>

# VAT, the classic trap

Integers don't save you from **rounding twice**.

---

# Split €10.05 (incl. VAT) into net + VAT at 20%

```ts
const gross = money({ amount: 1005n, currency: EUR }); // €10.05

const net = dangerDivide(gross, { amount: 12n, scale: 1 }, halfUp); // gross ÷ 1.2
const vat = dangerDivide(gross, 6, halfUp);                          // gross ÷ 6
```

<v-click>

<div class="grid grid-cols-3 gap-4 mt-6">
<div class="card">
  <div class="label">Net (837.5¢)</div>
  <div class="value">€8.38</div>
</div>
<div class="card">
  <div class="label">VAT (167.5¢)</div>
  <div class="value">€1.68</div>
</div>
<div class="card bad">
  <div class="label">Net + VAT</div>
  <div class="value">€10.06 ❌</div>
</div>
</div>

</v-click>

<v-click>

With `down` instead of `halfUp`: €8.37 + €1.67 = **€10.04**. Different strategy, same bug.

<div class="takeaway">
Two roundings on two halves of the same number: <strong>the errors add up, they don't cancel.</strong>
</div>

</v-click>

<!--
837.5 and 167.5: both halves land exactly on .5, both round up. With integers,
with bigint, with Moneta. The library doesn't save you from a bad formula.
-->

---

# Fix: round once, derive the rest

```ts {3|4|6}
const gross = money({ amount: 1005n, currency: EUR }); // €10.05

const vat = dangerDivide(gross, 6, halfUp); // €1.68, the only rounding
const net = subtract(gross, vat);           // €8.37, exact

// add(net, vat) === gross, by construction
```

<v-click>

<div class="grid grid-cols-3 gap-4 mt-6">
<div class="card good">
  <div class="label">Net</div>
  <div class="value">€8.37</div>
</div>
<div class="card good">
  <div class="label">VAT</div>
  <div class="value">€1.68</div>
</div>
<div class="card good">
  <div class="label">Net + VAT</div>
  <div class="value">€10.05 ✅</div>
</div>
</div>

</v-click>

<v-click>

<div class="takeaway">
When parts must sum to a whole: <strong>round N−1 parts, subtract for the last one.</strong>
</div>

</v-click>

---

# Per line or per invoice?

An invoice with 3 lines at **€0.99** net, VAT 20%.

<div class="grid grid-cols-2 gap-6 mt-6">
<div>

### VAT per line

| Line  | 0.99 × 20% | Rounded |
| ----- | ---------- | ------- |
| 1     | 0.198      | 0.20    |
| 2     | 0.198      | 0.20    |
| 3     | 0.198      | 0.20    |
| **Σ** |            | **0.60** |

</div>
<div v-click>

### VAT on the total

| Total | 2.97 × 20% | Rounded  |
| ----- | ---------- | -------- |
|       | 0.594      | **0.59** |

<div class="card bad mt-6">
  <div class="label">Gap</div>
  <div class="value">1 cent</div>
</div>

</div>
</div>

<v-click>

<div class="takeaway">
<strong>The sum of the rounded values ≠ the rounded sum.</strong> Pick one rule and apply it everywhere.
</div>

</v-click>

<!--
Both conventions exist. The bug is mixing them: invoice header computed on the
total, accounting lines computed per line, and the two never reconcile.
-->

---

# VAT on the total, broken down per line: `allocate`

Accounting wants the VAT per line, but it must add up to the invoice VAT.

```ts {1-2|4-5|7-8}
const lines = [99n, 99n, 99n].map((amount) => money({ amount, currency: EUR }));
const total = lines.reduce(add); // €2.97

const twentyPercent = { amount: 2n, scale: 1 };
const vat = dangerTransformScale(multiply(total, twentyPercent), 2, halfUp); // €0.59

const weights = lines.map((line) => ({ amount: line.amount, scale: 0 }));
const vatPerLine = allocate(vat, weights); // [€0.20, €0.20, €0.19]
```

<v-click>

<div class="grid grid-cols-4 gap-4 mt-4">
<div class="card good"><div class="label">Line 1</div><div class="value">€0.20</div></div>
<div class="card good"><div class="label">Line 2</div><div class="value">€0.20</div></div>
<div class="card good"><div class="label">Line 3</div><div class="value">€0.19</div></div>
<div class="card good"><div class="label">Σ</div><div class="value">€0.59 ✅</div></div>
</div>

</v-click>

<v-click>

<div class="takeaway">
<code>allocate</code> spreads the remainder cent by cent. <strong>The parts always sum back to the whole.</strong>
</div>

</v-click>

---

# The round trip that doesn't come back

```ts
const gross = money({ amount: 999n, currency: EUR });                // €9.99
const net = dangerDivide(gross, { amount: 12n, scale: 1 }, halfUp);  // €8.33
const back = dangerTransformScale(multiply(net, { amount: 12n, scale: 1 }), 2, halfUp);
toDecimal(back); // "10.00"
```

<div class="grid grid-cols-3 gap-4 mt-6 items-center">
<div class="card"><div class="label">Gross</div><div class="value">€9.99</div></div>
<div class="card"><div class="label">→ Net</div><div class="value">€8.33</div></div>
<div class="card bad"><div class="label">→ Gross again</div><div class="value">€10.00 ❌</div></div>
</div>

<v-click>

<div class="takeaway">
Rounding destroys information. <strong>Store the amount you were given</strong>, never recompute it from a derived one.
</div>

</v-click>

---
layout: section
---

<p class="kicker">Part 3</p>

# More counterintuitive cases

---

# Back to the warm-up: monthly premiums

<div class="grid grid-cols-2 gap-6">
<div>

### `dangerDivide`

```ts
const premium = money({ amount: 10000n, currency: EUR });
const monthly = dangerDivide(premium, 12, halfUp);
// €8.33 × 12 = €99.96
```

<div class="card bad mt-4">
  <div class="label">Collected</div>
  <div class="value">€99.96 ❌</div>
</div>

</div>
<div v-click>

### `allocate`

```ts
const installments = allocate(premium, Array(12).fill(1));
// 4 × €8.34 + 8 × €8.33
```

<div class="card good mt-4">
  <div class="label">Collected</div>
  <div class="value">€100.00 ✅</div>
</div>

</div>
</div>

<v-click>

<div class="takeaway">
Splitting money between people or periods? <strong>Never divide. Allocate.</strong>
</div>

</v-click>

<!--
4 cents per contract per year. Multiply by the number of contracts and it
becomes a reconciliation ticket.
-->

---

# Double rounding

Round **€1.445** to one decimal.

```ts
const x = money({ amount: 1445n, currency: EUR, scale: 3 }); // 1.445

dangerTransformScale(dangerTransformScale(x, 2, halfUp), 1, halfUp); // 1.445 → 1.45 → 1.5
dangerTransformScale(x, 1, halfUp);                                  // 1.445 → 1.4
```

<div class="grid grid-cols-2 gap-6 mt-6">
<div class="card bad"><div class="label">Rounded twice</div><div class="value">1.5 ❌</div></div>
<div class="card good"><div class="label">Rounded once</div><div class="value">1.4 ✅</div></div>
</div>

<v-click>

<div class="takeaway">
Rounding is not composable. <strong>Keep full precision, round once at the end.</strong>
</div>

</v-click>

<!--
This is why dangerDivide accepts a target scale: it rounds directly at that
scale instead of dividing then rescaling.
-->

---

# `halfUp` is biased

Round **0.125, 0.135, 0.145, 0.155** to cents, then sum. The exact sum is **0.560**.

| Strategy               | 0.125 | 0.135 | 0.145 | 0.155 | Σ          |
| ---------------------- | ----- | ----- | ----- | ----- | ---------- |
| `halfUp`               | 0.13  | 0.14  | 0.15  | 0.16  | 0.58 ❌     |
| `halfEven` (banker's)  | 0.12  | 0.14  | 0.14  | 0.16  | **0.56** ✅ |

<v-click>

`halfUp` always pushes ties up, so the error accumulates. `halfEven` sends half
the ties up and half down, so on average it cancels out.

<div class="takeaway">
Rounding many values that get summed (interest, fees, distributions)? <strong>Use <code>halfEven</code>.</strong>
</div>

</v-click>

---

# Bonus trap: `allocate` guarantees the sum, not the rounding

```ts
allocate(money({ amount: 1000n, currency: EUR }), [100, 20]); // [€8.34, €1.66]
```

<div class="grid grid-cols-2 gap-6 mt-6">
<div class="card"><div class="label">Net (should be 8.333…)</div><div class="value">€8.34</div></div>
<div class="card bad"><div class="label">VAT (should be 1.666… → 1.67)</div><div class="value">€1.66 ❌</div></div>
</div>

<v-click>

The remainder goes to the **first** parts, in order, not to the part closest to rounding up.

<div class="takeaway">
<code>allocate</code> to <strong>split</strong> (installments, recipients, lines).
Round once + <code>subtract</code> to <strong>decompose</strong> (net + VAT).
</div>

</v-click>

<!--
The sum is right, and that is all allocate promises. For a legal VAT amount
you want the correctly rounded VAT, so compute it directly and subtract.
-->

---

# Some divisions have no exact answer

```ts
const one = money({ amount: 100n, currency: EUR }); // €1.00

divideExact(one, 4); // €0.25
divideExact(one, 8); // €0.125, scale grows to 3
divideExact(one, 3); // throws: "[Money] Division has no exact result in the currency base."
```

<v-click>

<div class="takeaway">
<code>divideExact</code> <strong>refuses</strong> to round. If you get an exception, your
business rule is missing: who gets the extra cent?
</div>

</v-click>

---

# Not every currency has cents

<div class="grid grid-cols-2 gap-6">
<div>

| Currency | Minor units          |
| -------- | -------------------- |
| EUR, USD | 2 decimals           |
| JPY      | **0**: ¥1500 is `1500n` |
| MGA      | base **5**, not 10   |
| Pre-1971 GBP | base `[20, 12]`  |

</div>
<div>

```ts
toDecimal(money({ amount: 1500n, currency: JPY })); // "1500"

add(
  money({ amount: 100n, currency: EUR }),
  money({ amount: 100n, currency: USD }),
); // throws: "Objects must have the same currency."
```

</div>
</div>

<v-click>

<div class="takeaway">
Never hardcode <code>/ 100</code>. <strong>The currency carries its exponent and base.</strong>
</div>

</v-click>

---
layout: section
---

<p class="kicker">Part 4</p>

# Moneta's rules of the road

---

# `danger*` is load-bearing

Operations that **lose precision** are prefixed with `danger` and have **no default rounding**.

```ts
dangerDivide(m, 3, halfEven);
dangerTransformScale(m, 2, halfUp);
dangerRound(m, down);
```

<v-click>

- You must pass a `DivideOperation`: `down`, `up`, `halfUp`, `halfDown`, `halfEven`, `halfOdd`, `halfTowardsZero`, `halfAwayFromZero`.
- The loss is a **decision**, visible in code review.
- One deliberate exception: `convert` defaults to `halfUp`.

</v-click>

<v-click>

<div class="takeaway">
If you type <code>danger</code>, <strong>write a comment explaining why the loss is acceptable.</strong>
</div>

</v-click>

---

# Which operation do I need?

| I want to…                                         | Use                                  |
| -------------------------------------------------- | ------------------------------------ |
| Split an amount between people, periods or lines   | `allocate`                           |
| Decompose a total (net + VAT)                       | round one part, `subtract` the rest  |
| Divide, and the result must be exact               | `divideExact` (throws otherwise)     |
| Divide, and I accept discarding the remainder      | `dangerDivide(m, x, op)`             |
| Change the scale without losing anything           | `rescaleExact` (throws otherwise)    |
| Change the scale and round                         | `dangerTransformScale(m, scale, op)` |
| Display it                                         | `toDecimal`                          |

---

# Takeaways

<v-clicks>

1. **Never** put money in a `number`.
2. Round **once**, as late as possible, from full precision.
3. Parts of a whole: round N−1 parts, **subtract** for the last.
4. Splitting: **allocate**, never divide and multiply back.
5. Many values summed: prefer **`halfEven`**.
6. Store what you were given, don't **recompute** it.
7. `danger` in the diff means **a comment** in the diff.

</v-clicks>

---
layout: end
---

<p class="kicker" style="color: var(--ql-light-blue)">Thank you</p>

# Questions?

```sh
deno add jsr:@quarzo-life/moneta
npx jsr add @quarzo-life/moneta
```

[Documentation](https://quarzo-life.github.io/moneta/) · [JSR](https://jsr.io/@quarzo-life/moneta) · [GitHub](https://github.com/quarzo-life/moneta)
