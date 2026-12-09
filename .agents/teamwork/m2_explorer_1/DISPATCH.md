# Task Assignment: M2 Explorer 1 — Domain Models & SQLite Database Architecture

## Objective
Analyze and specify the Domain Models and SQLite Database Architecture for Milestone 2:
1. Data Models (`lib/data/models/`):
   - `Account`: `id`, `name`, `type` (`AccountType`: mpesa, bank, cash, sacco, chama, mmf), `balance`, `currency` (default "KES"), `institution`, `accountNumberMask`, `fulizaOverdraftLimit`, `fulizaUsed`, `colorHex`, `iconName`.
   - `Transaction`: `id`, `accountId`, `toAccountId` (for transfers), `type` (`TransactionType`: income, expense, transfer), `amount`, `categoryId`, `date`, `note`, `receiptPath`, `tags`.
   - `Category`: `id`, `name`, `type` (`CategoryType`: income, expense), `iconName`, `colorHex`, `isKenyanDefault`.
   - `Budget`: `id`, `categoryId`, `monthlyLimit`, `periodMonthYear`, `notes`.
   - `Goal`: `id`, `name`, `targetAmount`, `currentAmount`, `deadline`, `accountId`.
   - `MonetizationState`: `isPro`, `proExpiresAt`, `billingCycle`, `simulationModeEnabled`.
2. JSON & Map Serialization:
   - Provide `toMap()` and `fromMap()` for all models for clean SQLite persistence and serialization.
3. Database Architecture (`lib/data/datasources/database_helper.dart`):
   - SQLite tables: `accounts`, `transactions`, `categories`, `budgets`, `goals`, `settings`.
   - Ensure clean database initialization using `sqflite` on mobile/web and `sqflite_common_ffi` during unit tests (`databaseFactoryFfi` initialization in tests).
4. Unit Test Specifications:
   - Define test cases for model serialization, balance updates, and database CRUD.

## Files to inspect
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_kenya/kenya_monetization_spec.md`

## Output
Write detailed design to `.agents/teamwork/m2_explorer_1/analysis.md` and self-contained `handoff.md`.


## 2026-11-02T11:37:15Z
From: f3f6cebb-8ec6-4789-bfd7-42d7bbcccc7e
Priority: MESSAGE_PRIORITY_HIGH
Content:
You are teamwork_explorer investigating Milestone 2 (Core Financial Engine & Kenyan Localization Models).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_1
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_1/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Analyze and design the Domain Models (Account, Transaction, Category, Budget, Goal, MonetizationState) with toMap/fromMap serialization and DatabaseHelper for SQLite persistence (including sqflite_common_ffi initialization for tests).
Write your analysis to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_1/analysis.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_1/handoff.md

Send a completion message when finished.
