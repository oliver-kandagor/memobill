# Environment & Asset Survey Report: Memobill

**Date**: 2026-11-02  
**Agent**: teamwork_explorer  
**Scope**: Workspace survey, Flutter/Dart SDK environment, directory structure, brand asset inspection (`memobills_logo.svg`), package ecosystem recommendations, and tooling constraints.

---

## 1. Executive Summary

- **Flutter & Dart SDK**: Flutter **3.47.2** (Channel stable, revision `d3b14c8769`), Dart **3.13.2** on **macOS 15.7.8 (x86_64)** with host locale `en-KE`.
- **Existing Project State**: No Flutter project currently exists in `/Users/kanda/Music/memobill`. A new Flutter project must be initialized directly in the workspace root during the project setup phase (`flutter create --org com.memobill --project-name memobill --platforms=android,ios,macos,web .`).
- **Brand Asset (`memobills_logo.svg`)**: 1024x1024 vector graphic using a strictly monochrome black (`#000000`) and white (`#FFFFFF`) palette. Uses clean SVG 1.1 primitives (`rect`, `path`, `circle`, `g`) with zero complex filters or masks. 100% compatible with `flutter_svg`. Matches the aesthetic of the `monsey-claude-html` reference design system.
- **Recommended Stack**: Riverpod (`flutter_riverpod: ^2.5.1`) for state management, `go_router: ^14.2.0` for navigation, `fl_chart: ^0.68.0` for financial charts, `intl: ^0.19.0` for Kenyan Shilling (KES) currency and date formatting, `flutter_svg: ^2.0.10+1` for logo rendering, `shared_preferences` + `sqflite` (with repository abstraction) for persistence, and `uuid: ^4.4.0` for ID generation.
- **Tooling & Platform Readiness**: Xcode 26.2, CocoaPods 1.16.2, Android SDK 36.0.0 (OpenJDK 17), and Chrome 156 are installed. 3 connected devices are available (Redmi Note 9S physical device, macOS desktop, Chrome web). Headless testing via `flutter test` and static analysis via `flutter analyze` are fully supported.

---

## 2. Flutter & Dart SDK Environment

Command outputs verified via CLI:

| Component | Version / Details | Status |
|---|---|---|
| **Flutter SDK** | `3.47.2` (Channel stable, commit `d3b14c8769`, 2026-08-26) | Installed & Healthy |
| **Dart SDK** | `3.13.2` (stable, Tue Aug 25 01:01:12 2026) | Installed & Healthy |
| **DevTools** | `2.60.0` | Installed |
| **Host System** | macOS 15.7.8 (Build 24G809 darwin-x64), Locale `en-KE` | Ready |
| **Xcode** | Xcode 26.2 (Build 17C52), CocoaPods 1.16.2 | [✓] Verified |
| **Android Toolchain** | Android SDK 36.0.0, Platform android-37.0, Build-tools 36.0.0, OpenJDK 17.0.20.1 | [!] Warnings on licenses & dual adb paths; core tools available |
| **Chrome** | Version 156.0.8078.74 | [✓] Verified |
| **Connected Devices** | 1. Redmi Note 9S (physical Android 17, `fbc7bedc`)<br>2. macOS desktop (`macos`)<br>3. Chrome web (`chrome`) | 3 devices ready |

### Environment Capabilities & Observations:
- Host default locale is already `en-KE`, reflecting Kenya locale conventions.
- Flutter supports multi-platform builds: macOS desktop, Android, iOS, and Web.
- Automated testing (`flutter test`) and linting (`flutter analyze`) operate headlessly without requiring an emulator or physical device.

---

## 3. Existing Workspace Structure

Inspection of `/Users/kanda/Music/memobill`:

```
/Users/kanda/Music/memobill/
├── .agents/                      # Teamwork agent orchestration metadata
│   ├── ORIGINAL_REQUEST.md       # Approved user task prompt and requirements
│   ├── explorer_survey_env/      # Working directory for this survey task
│   ├── interviewer/
│   ├── orchestrator/
│   ├── sentinel/
│   ├── spec_miner_survey_kenya/
│   └── spec_miner_survey_ref/
├── memobills_logo.svg            # Core brand asset (1024x1024 vector)
├── monsey-claude-html/           # Reference implementation (HTML/CSS design system)
└── .DS_Store
```

### Key Workspace Findings:
1. **No existing Flutter codebase**: There is currently no `pubspec.yaml`, `lib/`, `test/`, or platform folders (`android/`, `ios/`, `macos/`, `web/`) in the root workspace or subdirectories.
2. **Project Initialization Requirement**: The Flutter application must be initialized at the root directory (`/Users/kanda/Music/memobill`).
   - Recommended command for the setup phase:
     ```bash
     flutter create --org com.memobill --project-name memobill --platforms=android,ios,macos,web .
     ```
   - Running `flutter create .` in the root workspace will preserve existing folders (`.agents/`, `monsey-claude-html/`, `memobills_logo.svg`) while creating the standard Flutter application skeleton.

---

## 4. Brand Asset Inspection: `memobills_logo.svg`

### 4.1 Asset Specifications
- **File**: `/Users/kanda/Music/memobill/memobills_logo.svg`
- **File Size**: 1,294 bytes (36 lines of clean XML/SVG)
- **ViewBox**: `0 0 1024 1024` (Aspect ratio 1:1, square)
- **Title & Description**:
  - Title: "MemoBills app icon"
  - Description: "A white geometric letter M combined with a checklist receipt, centered on a black rounded square."

### 4.2 Geometry & Layer Structure
1. **Background**: `<rect width="1024" height="1024" rx="210" fill="#000000"/>`
   - High-end squircle with corner radius `rx="210"`, creating an iOS/Android-ready app icon base.
2. **Outer 'M' Silhouette**: `<path ... fill="#FFFFFF"/>`
   - Bold geometric letter 'M' in pure white (`#FFFFFF`) with curved shoulder corners and sharp angled crotches.
3. **Receipt Body Cutout**: `<path ... fill="#000000"/>`
   - Inset negative-space silhouette in black (`#000000`) representing a receipt/invoice nesting inside the 'M'.
4. **Receipt Checklist Rows**: `<g fill="#FFFFFF">`
   - 3 bulleted checklist rows:
     - Row 1: Circle at `(440, 590)`, pill bar `112x24` at `(468, 578)`
     - Row 2: Circle at `(440, 642)`, pill bar `112x24` at `(468, 630)`
     - Row 3: Circle at `(440, 694)`, pill bar `112x24` at `(468, 682)`

### 4.3 Design Alignment with Reference System (`monsey-claude-html`)
- **Strict Monochrome**: Both the logo and reference design system adhere to a clean, high-contrast black (`#000000`) and white (`#FFFFFF`) aesthetic with calm, instrument-like minimalism.
- **Thematic Meaning**: Merges the "Memo" (notes, checklists, reminders) and "Bills" (receipts, expenses, financial accounts) into a unified visual metaphor.

### 4.4 Technical Compatibility with `flutter_svg`
- Uses only SVG standard vector primitives: `<rect>`, `<path>`, `<circle>`, `<g>`.
- Uses standard path commands: Move (`M`), Vertical (`V`), Horizontal (`H`), Cubic Bezier (`C`), Quadratic Bezier (`Q`), Line (`L`), Close (`Z`).
- Contains no embedded bitmaps, no complex clip paths, no masks, no CSS stylesheets, no foreign objects, and no external font dependencies.
- **Compatibility Assessment**: 100% compatible with `flutter_svg: ^2.0.10+1`.
- **Implementation Strategy**:
  - Place asset in `assets/images/memobills_logo.svg`.
  - Reference in `pubspec.yaml` under `flutter: assets:`.
  - Use `SvgPicture.asset('assets/images/memobills_logo.svg', width: ..., height: ...)` in splash screens, app headers, and onboarding flows.
  - Can also be converted to PNG at 1024x1024 for `flutter_launcher_icons` to generate native app icons.

---

## 5. Recommended Flutter Packages & Architecture

Based on the requirements (financial tracking, Kenyan KES localization, parity with Monsey reference features, and 100% test pass rate):

### 5.1 Package Recommendations

| Category | Recommended Package | Version | Purpose & Rationale |
|---|---|---|---|
| **State Management** | `flutter_riverpod` | `^2.5.1` | Compile-time safe, decoupled from widget tree, clean reactive filtering of transactions/budgets, trivial to mock in unit and widget tests via `ProviderContainer` overrides. |
| **Navigation & Routing** | `go_router` | `^14.2.0` | Declarative routing supporting `StatefulShellRoute` for persistent bottom navigation (Dashboard, Transactions, Budget, Reports/Pro), deep linking, and testable URL routes. |
| **Charts & Data Viz** | `fl_chart` | `^0.68.0` | Industry standard Flutter chart library. Supports Pie/Donut charts (expenses by category), Bar charts (income vs expense, monthly spending), and Line charts (cash flow trends). |
| **SVG Asset Rendering** | `flutter_svg` | `^2.0.10+1` | Fast, reliable rendering of `memobills_logo.svg` across all platforms. |
| **Internationalization & Currency** | `intl` | `^0.19.0` | Formats currency with Kenyan Shilling (`KES 1,250.00` / `KSh 1,250`) and date/time formatting (`EEE, d MMM yyyy`). |
| **Persistence: Settings** | `shared_preferences` | `^2.3.2` | Persistent storage for user preferences, onboarding flags, active theme, and Pro status. |
| **Persistence: Financial Data** | `sqflite` + `sqflite_common_ffi` + `path_provider` | `^2.3.3` | Relational SQLite storage for transactions, categories, budgets, and accounts. FFI package ensures desktop and unit tests execute SQLite queries seamlessly. |
| **Identifiers** | `uuid` | `^4.4.0` | RFC4122 v4 UUID generator for unique transaction, category, and budget IDs. |
| **Icons** | `lucide_icons` or Material Symbols | `^0.257.0` | Clean minimalist iconography for Kenyan budget categories (Matatu/Transport, Groceries, KPLC Token, Airtime, Rent, Chama). |
| **Testing** | `flutter_test` (built-in) + `mocktail` | `^1.0.4` | Full unit, repository, and widget test coverage with zero code-generation overhead. |
| **App Icons (Dev)** | `flutter_launcher_icons` | `^0.13.1` | Dev-dependency for generating Android, iOS, macOS, and Web app icons from the logo. |

### 5.2 Recommended Architecture & Layering

```
lib/
├── app/
│   ├── app.dart                   # MaterialApp.router configuration, theme
│   ├── router.dart                # GoRouter route definitions & ShellRoute
│   └── theme.dart                 # High-contrast Monochrome design system (Light & Dark)
├── core/
│   ├── constants/                 # App constants, brand asset paths
│   ├── utils/
│   │   ├── currency_formatter.dart # Kenyan Shilling (KES) formatters
│   │   └── date_formatter.dart     # Date formatting helpers
│   └── widgets/                   # Monsey-inspired UI primitives (PixelCard, StatCard, etc.)
├── features/
│   ├── accounts/                  # Account balance, M-Pesa/Bank/Cash accounts
│   ├── transactions/              # Income/Expense CRUD, category assignment
│   ├── budgets/                   # Budget limits, category progress, safe-to-spend
│   ├── reports/                   # Cash flow charts, category breakdown, export
│   ├── monetization/              # Free vs Pro tier, features gate, export/analytics
│   └── onboarding/                # App introduction with Kenyan context & logo splash
└── data/
    ├── models/                    # Immutable data models with JSON/DB serialization
    ├── repositories/              # Repository interfaces & SQLite implementations
    └── services/                  # Local storage, export services
```

---

## 6. Tooling Constraints & Mitigation Strategies

1. **Unaccepted Android Licenses**:
   - `flutter doctor` reports unaccepted Android licenses.
   - *Impact*: Only affects fresh native Android Gradle SDK license acceptance during first native build.
   - *Mitigation*: Unit and widget tests (`flutter test`) and static analysis (`flutter analyze`) do not require Android licenses. If native Android builds are required, `yes | flutter doctor --android-licenses` can be executed.
2. **Dual ADB Warning**:
   - Warning noted for `/Users/kanda/Library/Android/sdk/platform-tools/adb` and `/Users/kanda/Downloads/mi/MiUnlockTool/platform-tools/adb`.
   - *Impact*: None for tests or web/macOS development. Device `fbc7bedc` is already connected and recognized.
3. **Deprecation Notice for Intel-based Macs**:
   - Flutter noted deprecation of Intel-based Macs in a future version.
   - *Impact*: Current version (3.47.2) fully supports development and building on macOS x64.
4. **Preservation of Existing Assets**:
   - When initializing the Flutter project, do not overwrite `memobills_logo.svg`, `monsey-claude-html/`, or `.agents/`.
   - `flutter create --org com.memobill --project-name memobill .` is safe to run in-place without touching these files.

---

## 7. Next Steps for Implementation Team

1. **Project Initialization**: Run `flutter create --org com.memobill --project-name memobill --platforms=android,ios,macos,web .` in the root directory.
2. **Asset Registration**: Add `memobills_logo.svg` to `assets/images/` and register in `pubspec.yaml`.
3. **Dependency Setup**: Add recommended packages to `pubspec.yaml` and verify with `flutter pub get`.
4. **Repository Abstraction**: Implement clean in-memory/SQLite repositories so all unit tests and widget tests run deterministically in CI and local test suites.
