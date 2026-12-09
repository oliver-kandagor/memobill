Every money figure goes through Amount (or formatMoney) — it enforces VND formatting and sign/weight semantics.

```jsx
<Amount value={12864000} size="xl" animate />          // 12.864.000 ₫ (pixel)
<Amount value={45000} kind="expense" />                 // −45.000 ₫ regular
<Amount value={15000000} kind="income" />               // +15.000.000 ₫ bold
<Amount value={1204.5} currency="USD" />                // $1,204.50
<Amount value={12900000} compact size="mono-small" />   // 12,9tr
```

Never color amounts. Pixel sizes (xl–s) only for hero/entry figures; lists use mono.
