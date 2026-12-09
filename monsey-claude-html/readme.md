# Monsey Design System

Monsey is a mobile personal-finance app for Vietnamese users. It's AI-first: people log spending by typing or speaking plain Vietnamese ("cà phê 45k với Lan"), or by snapping a receipt or a bank-transfer screenshot. The AI parses the input, and the user confirms before anything is saved.

**Direction:** strictly black and white. Calm, precise, slightly futuristic, like a well-made instrument rather than a bank. Geist Pixel is the signature: it turns money figures into a digital readout, and everything else stays quiet.

**Sources:** a written brief and the original app-icon logo. No Figma, codebase or illustration files were provided. Everything here was built from scratch to that brief.

---

## Index

- `styles.css` — the one file consumers link. It contains only `@import` lines.
- `tokens/` — the tokens:
  - `fonts.css` (@font-face)
  - `colors.css` (light + `[data-theme="dark"]`)
  - `typography.css`
  - `spacing.css`
  - `motion.css` (+ keyframes, Reduce Motion)
  - `base.css`
  - `monsey.tokens.json` (the same tokens in DTCG-style JSON)
- `assets/fonts/` — Geist Pixel Square, Geist (variable) and Geist Mono (variable) as woff2, all SIL OFL.
- `assets/icons/` — 57 pixel icons in SVG (pixelarticons, MIT). `components/core/icons.js` holds the same glyphs inline.
- `guidelines/` — 18 foundation cards (Colors, Type, Spacing, Brand).
- `components/` — React primitives, one folder per concern. Each has a `.jsx`, `.d.ts`, `.prompt.md` and a card.
  - `core/` — Icon, CategoryIcon (+ `CATEGORIES`), PixelLoader, Button, IconButton, FAB, Chip, SegmentedControl, Tabs
  - `money/` — Amount (+ `formatMoney`, `formatCompact`), TransactionRow, TransactionList, BalanceHeader, StatCard
  - `ai/` — AIInputBar, PixelWaveform, BlockCursor, AIConfirmCard, ChatBubble, InsightCard, RecapCard
  - `forms/` — TextField, AmountField (+ `evalExpr`), Keypad (+ `applyKey`), SearchField, DatePicker, PickerSheet
  - `navigation/` — TabBar, TopAppBar
  - `overlays/` — BottomSheet, Dialog, Toast, ConsentSheet
  - `dataviz/` — BarChart, LineChart, ProgressRing, BudgetBar (+ `patterns.js`)
  - `feedback/` — Skeleton, Illustration, EmptyState, ErrorState, OfflineBanner
  - `premium/` — PaywallCard
  - `planning/` — WorthRating, WorthCard (“Có đáng không?”), SafeToSpend (“Hôm nay được tiêu”), WaitItem (“Hỏi trước khi mua”), RecurringRow, DebtRow
  - `wealth/` — WealthPyramid (Tháp tài sản, 81 pixel blocks / 3 tiers), AssetRow (live gold / savings / stocks)
  - `share/` — PixelReceipt (“Hoá đơn pixel”)
  - also added: core/Avatar, Switch, ListRow, PageDots · forms/OTPField · navigation/AppHeader · TabBar centre ⊕ Ghi cell
- `ui_kits/monsey-full/` — **whole-sitemap click-through** (Khởi đầu → ⊕ Ghi → Tổng quan · Phân tích · Kế hoạch · Tài sản → Avatar/Cài đặt, paywall, offline / AI-error states). Left panel jumps to any node.
- `ui_kits/monsey-app/` — (earlier 3-screen proof) click-through Home, AI entry + confirmation, and Monthly report (plus Transactions and Account).
- `_dev/ds-loader.js` — preview helper. It uses the compiled bundle when one exists; otherwise it transpiles the sources in the browser.
- `SKILL.md` — makes this folder usable as an Agent Skill.

**Intentional additions** (not named in the brief):
- **PixelLoader** — the only spinner, used by loading states.
- **Illustration** — a slot for the 1-bit art.
- **CategoryIcon** — a shared tile used by rows, pickers and cards.
- **Checkbox** — lives inside ConsentSheet and is needed for consent.

---

## Content fundamentals

- **Language:** Vietnamese first. Address the user as **bạn**. Monsey refers to itself as **mình** in AI chat ("Mình hiểu như sau…"). The tone is friendly and peer-level.
- **Tone:** calm, short and factual, like an instrument. No exclamation marks, no hype, no guilt about spending. Insights state a fact plus a cause: "Ăn uống tuần này cao hơn 32%. Chủ yếu từ 6 lần đặt đồ ăn sau 21:00."
- **Casing:** sentence case in Geist by default: "Lưu giao dịch", "Chọn danh mục". UPPERCASE wide-tracked Geist Mono is reserved for a few short metric labels ("HÔM NAY ĐƯỢC TIÊU", "TỔNG"); never for buttons, titles or body copy, because stacked Vietnamese diacritics collide.
- **Buttons are verbs that name the object:** "Lưu", "Sửa", "Xoá ví", "Khôi phục giao dịch mua". Never "OK" or "Xác nhận" on destructive actions.
- **Errors say what happened and what to do:** "Không nghe rõ. Thử nói lại hoặc gõ bằng tay."
- **AI honesty:** when the AI is unsure, it asks one closed question ("“Grab 85k” là đi xe hay đặt đồ ăn?") and offers chips. It never guesses silently.
- **Numbers:**
  - VND: no decimals, dot thousands separator, "₫" suffix after a non-breaking space: `12.864.000 ₫`.
  - Compact form (charts only): `12,9tr`, `350k`, `1,2 tỷ`.
  - Other currencies: locale-formatted (`$1,204.50`) plus a code chip.
  - Signs: income `+` (bold), expense `−` (U+2212, regular).
  - Dates: `14/10/2026`. Times: 24h `08:42`. Weeks start on Monday (T2…CN).
- **No emoji.** Pixel icons only.

---

## Visual foundations

- **Color — monochrome base + 4 semantic signals.**
  - **Base:** pure black and white plus 10 grays. About 95% of every surface stays monochrome. Primary buttons are black. Categories and chart series never get hues; they use grays and 1-bit dither patterns.
  - **Modes:** light is **Paper**, dark is **LED**. The neutrals invert; the signals brighten.
  - **Signals:** state only, never decoration, and at most about 10% of a screen. Each token set has five parts:
    - `-text` — 4.5:1 or better, for text;
    - `-signal` — 3:1 or better, for icons and blocks;
    - `-fill` — a solid surface;
    - `-on` — content placed on the fill;
    - `-bg` — an 8–12% tint.
  - **Green `--positive-*`:** money in (+), success, under budget, goal or tier reached, savings from cancelled subscriptions, "Đáng".
  - **Red `--negative-*`:** over budget, negative balance, insufficient funds, errors, destructive buttons, "Phí".
  - **Yellow `--warning-*`:** budget at 80% or more, upcoming charge, trial ending, price increase, AI uncertain. In Paper, yellow is **only a fill with black content**: never text or thin icons.
  - **Blue `--info-*`:** links, wallet transfers, focus rings (`--focus-ring`), neutral insights, AI processing.
  - **Expenses** stay black with "−". Red appears only when something is actually wrong.
  - **LED mode:** signals render as indicator lights (`SignalDot`): a 6px pixel square with a 4px glow (`--led-glow`), blinking in steps for pending states.
  - **Never color alone:** always pair with a sign (+/−), an icon or glyph (✓ ✕ ▲), or **Geist Pixel Triangle** (`--font-pixel-warn`) for warning figures. The "Semantic signals" card has deuteranopia and protanopia previews.
  - **Pivot gray:** `gray-500 #767676` passes AA on both white and black, so `text/tertiary` doesn't change between modes. `border/default` is for dividers only; interactive boundaries use `border/control` (3:1 or better).
- **Type:** three families, one system. All line-heights snap to 4px.
  - **Geist Pixel Square** is for display only, at 24px or more: hero balance, entry amount, one screen title per screen, empty-state headline, wordmark. Never body text, buttons, labels or list amounts.
  - **Geist** covers all UI text.
  - **Geist Mono** with `tabular-nums slashed-zero` covers list amounts, dates, times and percentages.
- **Spacing:** 4px base. Tokens: 4, 8, 12, 16, 24, 32, 48, 64.
  - Screens are 375–430pt wide, with 16pt margins and 4 columns on a 12pt gutter.
  - Touch targets are 44pt or more. Controls are 36, 48 or 56 tall; the tab bar is 64, the app bar 56.
- **Shape — "soft shell, pixel core":** containers and touchable elements are soft; data and brand moments stay sharp/pixel.
  - Tokens: `radius-none` 0 · `xs` 4 · `sm` 8 · `md` 12 · `lg` 16 · `xl` 24 · `full` 9999. Cards and sheets use continuous (squircle-style) corners where the platform supports it. Nested radius = outer radius − padding.
  - **Rounded:** avatars (always circular; fallback = initials in Geist on `bg/secondary`), primary buttons (pill), chips (pill), the ⊕ Ghi button, mic and shutter buttons (circles), toggles, status dots, inputs (8; 12 when they hold an inline button), cards (12–16), toasts (16), bottom sheets/modals (24 top corners), floating tab bar (24 or pill), keypad keys (12).
  - **Sharp (0):** asset-tower blocks, heatmap cells, chart bars, budget block bars, waveform blocks, thermal-receipt elements (the zigzag edge sits under a card with rounded top corners), confetti, and the Mon sprite (placed inside a circle when used as the AI avatar).
  - 4px spacing grid, 16px side margins, 44×44 minimum touch targets.
- **Borders and elevation:**
  - 1px by default. 2px means focus, selected or error.
  - One elevation token, `--shadow-float` = `0 8px 24px rgba(0,0,0,0.08)`, for floating elements only (sheets, toasts, floating tab bar, ⊕ button) in Paper. In LED it resolves to nothing and `--float-border` adds a 1px `border/default` instead. Everything else separates by border, inverted surface or scrim (`--overlay`).
  - The ⊕ button keeps a 4px bg-coloured keyline on top of the float shadow so it reads cleanly over the tab bar.
- **Cards:** a 1px `border/default` frame, radius 12–16, no fill change. Emphasis cards use `border/strong` (AI confirmation, paywall) or go fully inverted (RecapCard, StatCard `inverse`). Use at most one inverted card per view.
- **Backgrounds:** flat `bg/primary`. `bg/secondary` is only for sticky headers, search fields and keypad operator keys. No gradients, textures, photos or blur.
- **Imagery:** 1-bit pixel-art illustrations, black on transparent, scaled by whole numbers with `image-rendering: pixelated`. Shading comes from dither, not gray. In dark mode the bitmap is inverted. No colour photos or 3D art in the UI chrome.
- **States:**
  - Press: primary steps to gray-700; secondary and outline buttons invert; ghost and tertiary get a gray-100 wash; keypad keys invert.
  - Hover on web mirrors press.
  - Focus: 2px outline offset by 2px.
  - Disabled: gray-100 fill with gray-400 text (`text/disabled`, which is exempt from contrast rules).
  - Loading: PixelLoader, three blocks blinking in sequence.
- **Motion:** soft shell, pixel core — containers move on springs, digital content moves in steps. Full spec + looping demos: `04-Motion.dc.html`.
  - Springs (CSS `linear()`, twins in `components/core/motion.js`): `--spring-snappy` 250ms (buttons, chips, toggles, tabs), `--spring-smooth` 350ms (cards, sheets, screens, expand/collapse), `--spring-bouncy` 450ms (celebrations).
  - Steps: `--step-6|8|10` over 150/250/400ms for digits, pixels, tower blocks, receipt lines.
  - Every interaction calls `haptic(kind)` (selection · light · medium · heavy · success · warning · error); elements carry `data-haptic`.
  - Signature moves: the balance counter ticks in 8 steps, the AI block cursor blinks (`steps(1)`, 1s), the waveform resamples every 100ms in 4px blocks, and transitions use a pixel dissolve.
  - With `prefers-reduced-motion`, all steps become a simple fade: counters jump, the cursor stays solid, the waveform freezes.
- **Transparency:** used only by the modal scrim (56% black in light mode, 72% in dark).
- **Fixed elements:** the top app bar, the AI input bar docked directly above the tab bar, and the tab bar (64 + safe area). Sticky date headers sit inside lists.

---

## Iconography

- **Two sets, two jobs.**
  - **UI icons — line:** 1.5px outline, round caps and joins, 24px grid (Geist-like). Files in `assets/icons-line/*.svg`, data in `components/core/icons-line.js`. Drawn for Monsey; extend in the same style (stroke 1.5, `fill="none"`, `stroke="currentColor"`, corner radius ~2 on boxes).
  - **Pixel icons:** [pixelarticons](https://pixelarticons.com) v1.8.1 (MIT) in `assets/icons/*.svg` — **only** for spending categories and brand moments (permission primers, empty states, the Mon sprite world).
  - ⚠️ Both sets are stand-ins until a proprietary Monsey set exists.
- **Rendering:** always `<Icon name>` (inline SVG, `currentColor`). Line icons render with normal anti-aliasing at any size ≥16px; pixel icons use `shape-rendering: crispEdges` at 24px or integer multiples.
- **Active state:** a line icon on a pill-shaped inverted indicator (e.g. 56×32 behind the active tab icon). Category tiles: pixel glyph in a 12px-radius tile; selected = inverted tile.
- **Categories:** Ăn uống `coffee` · Mua sắm `shopping-bag` · Nhà ở `home` · Di chuyển `car` · Giải trí `gamepad` · Sức khoẻ `heart` · Giáo dục `book-open` · Hoá đơn `reciept` · Thu nhập `coin` · Chuyển khoản `arrows-horizontal` · Tiết kiệm `bullseye-arrow` · Khác `more-horizontal`.
- **No emoji. Unicode is limited to text glyphs:** `+`, `−` and `₫`.

## Logo

Redrawn from the original rounded-stroke M (`uploads/pasted-1792125919437-0.png`) to fit "soft shell, pixel core".
- **Kept:** the double-peak M and the ring around it.
- **Soft shell:** a superellipse (squircle) app-icon container and a 2.5-unit ring.
- **Pixel core:** the M is rebuilt on a 17×12 grid with 2-cell strokes and stepped diagonals. No gradient, no shadow, monochrome only.
- **Files:** `assets/brand/monsey-icon-dark.svg` (default app icon), `monsey-icon-light.svg`, `monsey-mark.svg` (M only, `currentColor`, use as a CSS mask), `monsey-badge.svg` (M in a circle).
- **Sizes:** use the full icon at 28px and up. Below 24px use the mark inside a circle and drop the ring (notification badges, the lock-screen widget).
- **Lockup:** the mark at 2/3 of the cap height plus the word **monsey** in Geist Pixel Square, with an 8px gap at 24px.

## Fonts

Geist, Geist Mono and Geist Pixel come from Vercel under SIL OFL 1.1. The woff2 files were taken from npm `geist@1.7.2`.

⚠️ **Geist Pixel (Square / Grid / Triangle, v1.7.2) only partly covers Vietnamese.** These were tested and found missing:
- dot below (ạ ặ ệ ị ọ ộ ợ ụ ự ỵ);
- horn letters (ơ ư and everything built on them);
- hook above (ả ể ỏ);
- the ₫ sign.

These work: grave, acute and tilde accents, circumflex (â ê ô), breve (ă), and đ.

Rules that follow:
- **Use Geist Pixel only for numbers and strings checked to be glyph-safe.**
- Always set ₫ in Geist Mono at 0.6em next to a pixel figure.
- Vietnamese headlines that contain missing glyphs use Geist 600.
- AI thinking text uses "ĐANG NGHĨ" (safe), not "ĐANG ĐỌC".
- Re-test when a newer Geist Pixel ships.
