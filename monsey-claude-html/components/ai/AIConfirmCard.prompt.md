Shows parsed transaction(s) for confirmation with "Sửa" / "Lưu".

```jsx
<AIConfirmCard source="voice" transactions={[{ amount: 45000, category: "food", wallet: "Tiền mặt", date: "14/10/2026", note: "Cà phê với Lan" }]} onSave={save} />
<AIConfirmCard source="receipt" transactions={[a, b, c]} />
<AIConfirmCard question="“Grab 85k” là đi xe hay đặt đồ ăn?" options={["Di chuyển","Ăn uống"]} transactions={[{ amount: 85000, category: "other", wallet: "MoMo", date: "14/10/2026" }]} />
```

Header is inverted (black) for confident parses; uncertain uses a white header with 2px rule + info icon.
