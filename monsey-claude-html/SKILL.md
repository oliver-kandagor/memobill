---
name: monsey-design
description: Use this skill to generate well-branded interfaces and assets for Monsey, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the readme.md file within this skill, and explore the other available files.
If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.
If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

Key rules: monochrome base (95%) + 4 semantic signals for state only — green = money in/success, red = problem/destructive, yellow = early warning (fill + black content in light mode), blue = info/links/focus/transfers; never color alone; Geist Pixel only for display ≥24px; amounts via `formatMoney` (VND `12.864.000 ₫`, +bold / −regular); "soft shell, pixel core" — containers/touchables rounded (buttons & chips pill, cards 12–16, sheets 24 top, avatars/⊕/mic/shutter circles), data & brand sharp (chart bars, heatmap, tower blocks, receipt zigzag, Mon sprite); one soft float shadow in Paper (`--shadow-float`), 1px border in LED; stepped motion with Reduce Motion fallback; 1.5px round line icons (`assets/icons-line`) for UI, pixelarticons only for categories and brand moments; sentence case in Geist, UPPERCASE Geist Mono only for a few metric labels.
