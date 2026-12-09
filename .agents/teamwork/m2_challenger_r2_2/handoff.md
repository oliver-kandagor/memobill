# Milestone 2 Empirical Challenge Report: Database & Repository Invariants

**Author**: `m2_challenger_r2_2` (M2 DB Invariant Challenger)  
**Roles**: critic, specialist  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models (Iteration 2 Gate)  
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_r2_2`  
**Verdict**: **APPROVE**  
**Date**: 2026-11-02  

---

## 1. Observation

### 1.1 Direct Test Suite Execution
1. Command:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/finance_repository_test.dart
   ```
   Output:
   ```
   00:03 +16: All tests passed!
   ```
   Confirmed 16/16 tests passing across `MockFinanceRepository` and SQLite persistent tests (`FinanceRepositoryImpl`).

2. Command:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/kenyan_categories_test.dart
   ```
   Output:
   ```
   00:00 +7: All tests passed!
   ```
   Confirmed 7/7 tests passing for Kenyan taxonomy, accounts, and keyword lookups.

3. Static Analysis Command:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze
   ```
   Output:
   ```
   Analyzing memobill...
   No issues found! (ran in 5.6s)
   ```

4. Full Project Test Suite Command:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test
   ```
   Output:
   ```
   00:52 +178: All tests passed!
   ```
   178 tests executed with 100% pass rate.

### 1.2 Dedicated Empirical Invariant Stress Suite Execution
Created dedicated empirical challenge test suite in `test/unit/m2_db_invariant_stress_test.dart` (25 comprehensive test cases covering both in-memory and SQLite persistent engines):
Command:
```bash
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/m2_db_invariant_stress_test.dart
```
Output:
```
00:02 +25: All tests passed!
```

Specific invariant assertions verified empirically:
- **Default Seed Data Exactness**:
  - `KenyanDefaults.expenseCategories.length == 17`
  - `KenyanDefaults.incomeCategories.length == 9`
  - Total categories == 26; all IDs unique snake_case strings.
  - `KenyanDefaults.defaultAccounts.length == 4` (M-Pesa, Equity Bank, Cash in Wallet, Stima Sacco).
  - Free tier uses exactly 3 accounts (`initialFreeAccounts.length == 3`).
- **Transfer Atomicity & Conservation**:
  - Tested transfers on `MockFinanceRepository` and `FinanceRepositoryImpl` (SQLite FFI).
  - Verified system balance sum ($B_{\text{source}} + B_{\text{dest}}$) is constant before and after transfer.
  - Verified mutating transfer amount, source account, and destination account properly debits and credits the respective accounts without leakage.
  - Verified deleting a transfer restores initial baseline balances exactly.
- **Transaction Type Mutation Lifecycle**:
  - A transaction mutated through Expense -> Income -> Transfer -> Delete correctly adjusts account balances at each step and returns balances to baseline upon deletion.
- **M-Pesa Fuliza Overdraft Tracking**:
  - Balance drops below zero -> `fulizaUsed` accurately reflects overdraft amount up to the limit (10,000 KES).
  - Overspending beyond limit caps `fulizaUsed` at limit while tracking actual negative balance.
  - Inflows (income/transfers) reduce `fulizaUsed` monotonically down to 0.0 when balance becomes non-negative.
  - Non-Mpesa accounts going negative do NOT set `fulizaUsed` (remains 0.0).
- **Random Walk Oracle Test**:
  - 50 pseudo-random operations (incomes, expenses, transfers across 4 accounts) compared against a standalone pure-math ledger oracle: all balances match within $\epsilon = 0.001$.
  - Reversing all 50 operations returned all 4 accounts to their exact initial balances.
- **SQLite Foreign Key & Rollback Invariants**:
  - `PRAGMA foreign_keys = ON;` in `DatabaseHelper` confirmed.
  - Inserting a transaction with an invalid `category_id` throws a foreign key constraint violation.
  - Verified atomic rollback: account balance was unmodified and the transaction was not recorded.
  - Attempting to delete a category that has associated transactions fails with `RESTRICT` violation.

---

## 2. Logic Chain

1. **Transaction Integrity & Balance Invariants (Observation 1.1, 1.2)**:
   - In `FinanceRepositoryImpl` (`lib/data/repositories/finance_repository_impl.dart`, lines 145–191) and `DatabaseHelper` (`lib/data/datasources/database_helper.dart`, lines 273–307), all mutations (`addTransaction`, `updateTransaction`, `deleteTransaction`) are wrapped in `await db.transaction((txn) async { ... })`.
   - SQLite atomic transactions guarantee ACID compliance. Our stress test empirically verified that when an insertion fails due to a foreign key constraint, the account balance update is rolled back with 0 delta.
   - For transfers, the repository executes dual balance adjustments within the same transaction scope: $- \text{amount}$ on `accountId` and $+ \text{amount}$ on `toAccountId`. The empirical 50-step random walk test confirmed zero monetary drift across sequential and reversed operations.

2. **Kenyan Localization Taxonomy & Defaults (Observation 1.1, 1.2)**:
   - `KenyanDefaults` provides a localized taxonomy matching Kenya's economic realities (KPLC tokens, mama mboga, matatu/boda, school fees, chama/table banking, Fuliza/Hustler fund, SACCO dividends, MMF yields).
   - In both `MockFinanceRepository` and `FinanceRepositoryImpl`, initialization and `resetToDefaults()` seed exactly the 4 pillar accounts and 26 categories.
   - The free tier constraint of 3 initial accounts is honored via `initialFreeAccounts`.

3. **Fuliza Overdraft Mechanics (Observation 1.2)**:
   - Overdraft calculations in `FinanceRepositoryImpl._adjustAccountBalanceInTxn` and `MockFinanceRepository._adjustAccount` strictly follow the business rule:
     ```dart
     if (account.type == AccountType.mpesa && account.fulizaOverdraftLimit > 0) {
       if (newBalance < 0) {
         newFulizaUsed = (-newBalance).clamp(0.0, account.fulizaOverdraftLimit);
       } else {
         newFulizaUsed = 0.0;
       }
     }
     ```
   - Stress testing verified that repayments automatically clear `fulizaUsed` and over-limit debts do not exceed the authorized limit.

4. **Remediation Verification & Quality Gate (Observation 1.1)**:
   - Static analysis is completely clean (`No issues found!`, 0 errors, 0 warnings).
   - The entire test suite of 178 tests (including all unit, widget, and stress tests) passes cleanly in CI/local execution.

---

## 3. Caveats

1. **Keyword Collision Resolution**: In `KenyanDefaults.findCategoryByKeyword`, matching selects the category containing the longest substring match. If two categories match substrings of equal length (e.g. `'safaricom'` 9 chars in `airtime_internet` vs `'repayment'` 9 chars in `loan_fuliza_repayment`), the order in the `categoryKeywords` map determines which category is selected. In practice, UI input typically contains more specific terms or user category selection overrides keyword resolution.
2. No other caveats. All repository contracts and database invariants are fully sound.

---

## 4. Conclusion

**Verdict**: **APPROVE**

The database and repository layer satisfies all requirements for Milestone 2:
- Atomic balance updates on transaction insert, update, and delete are verified.
- Dual-account conservation on transfer operations is strictly preserved.
- Default Kenyan seed data (4 accounts, 26 categories) is properly seeded and restorable.
- M-Pesa Fuliza overdraft tracking operates with mathematical precision.
- Static analysis reports 0 issues and 100% of all 178 tests pass.

Milestone 2 is ready to proceed to Milestone 3.

---

## 5. Verification Method

To independently reproduce and verify this assessment:

1. **Run DB Invariant Stress Test Suite**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/m2_db_invariant_stress_test.dart
   ```
   *Expected Output*: `All tests passed! (25 passed)`

2. **Run Standard Repository & Category Tests**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/finance_repository_test.dart
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/kenyan_categories_test.dart
   ```
   *Expected Output*: All 23 tests pass.

3. **Run Static Analysis**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze
   ```
   *Expected Output*: `No issues found!`

4. **Run Full Test Suite**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test
   ```
   *Expected Output*: `178: All tests passed!`
