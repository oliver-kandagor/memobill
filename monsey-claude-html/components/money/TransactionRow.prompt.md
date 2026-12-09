One transaction line. Income = bold "+", expense = regular "−", transfer = unsigned with ⇄ tile.

```jsx
<TransactionRow category="food" title="Phở Thìn" note="Bữa sáng" wallet="Tiền mặt" time="08:42" amount={65000} />
<TransactionRow category="income" title="Lương tháng 10" kind="income" amount={18500000} wallet="VCB" />
<TransactionRow kind="transfer" title="Sang Tiết kiệm" amount={2000000} note="VCB → Ví tiết kiệm" />
<TransactionRow category="shopping" amount={42.9} currency="USD" attachment swipeable />
```
