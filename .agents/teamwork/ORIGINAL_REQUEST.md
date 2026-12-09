# Original User Request

## Approved Task Prompt — 2026-11-02T10:49:36Z

Build a production-ready, English-language Flutter and Dart finance and expense tracking application localized for Kenya, incorporating the brand assets in `memobills_logo.svg` and adapting the feature set from the reference in `monsey-claude-html`.

Working directory: /Users/kanda/Music/memobill
Integrity mode: development

## Requirements

### R1. Flutter & Dart Application Foundation
Develop a cross-platform mobile application in Flutter and Dart using English as the interface language. Integrate the provided logo (`memobills_logo.svg`) into the app branding, splash screen, and navigation headers.

### R2. Feature Parity & Reference Adaptation
Analyze the reference implementation in `monsey-claude-html` to understand its architecture and financial management features (such as income and expense tracking, budget management, account summaries, transaction history, and reports), and reproduce equivalent core functionality within the Flutter application.

### R3. Kenyan Localization
Adapt the financial interface and data models specifically for Kenya. Display all currency values formatted in Kenyan Shillings (KES), utilize standard Kenyan financial terminology, and provide default expense and income categories tailored to typical Kenyan household and personal budgets without requiring M-Pesa SMS parsing.

### R4. Monetisation and Financial Monitoring
Evaluate and implement appropriate monetization structures (such as premium feature tiers, pro dashboard analytics, or export capabilities) alongside personal financial monitoring, leaving the specific monetization model to the team's discretion.

### R5. Automated Verification & Testing
Provide a comprehensive automated test suite (unit and widget/integration tests) verifying state management, calculation accuracy, currency formatting, and UI flows.

## Acceptance Criteria

### Build & Platform
- [ ] The Flutter project compiles cleanly and runs without errors using standard Flutter tooling (`flutter analyze` reports zero errors, and `flutter build` succeeds).
- [ ] The logo from `memobills_logo.svg` is integrated into the application's visual branding and assets.

### Localization & Currency
- [ ] All financial figures and transactions are displayed in Kenyan Shillings (KES) with proper currency formatting.
- [ ] All UI strings, labels, and prompts are in English.
- [ ] Default categories reflect Kenyan budgeting contexts.

### Financial Management Features
- [ ] Users can create, view, edit, and delete income and expense transactions.
- [ ] Budget tracking accurately computes totals, remaining balances, and category breakdowns matching the functionality demonstrated in `monsey-claude-html`.
- [ ] Monetization and financial monitoring features are functional within the application.

### Verification
- [ ] Automated test suite executes with 100% pass rate via `flutter test`.
- [ ] Test cases cover transaction CRUD operations, budget calculations, and KES currency formatting logic.
