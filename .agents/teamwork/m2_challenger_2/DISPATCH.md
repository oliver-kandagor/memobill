# Task Assignment: M2 Challenger 2 — Stress Testing Financial Calculator & Database Persistence

## Objective
Adversarially challenge and stress-test `FinancialCalculator`, `DatabaseHelper`, and `FinanceRepositoryImpl`:
1. Design and execute adversarial stress tests:
   - Cash flow calculation under adversarial transaction sets (all transfers, circular transfers, zero amounts, negative numbers, hundreds of transactions).
   - Safe-to-Spend pacing under extreme edge cases: 0 days remaining, negative remaining pool, spent today > monthly pool, day 1 of month vs last day of month.
   - Budget status evaluation boundary conditions: exact 79.99%, exact 80.0%, exact 100.0%, exact 100.01%.
   - Net Worth calculation with heavily overdrawn Fuliza accounts and negative balances.
   - Database concurrency & atomic rollback: inserting a transaction with an invalid account ID, ensuring rollback prevents partial balance writes.
   - Account deletion cascade or integrity handling when transactions exist.
2. Run test execution:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter test
   ```
3. Confirm empirical behavior and invariant preservation.

## Files to inspect
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_worker/handoff.md`

## Output
Write empirical findings to `.agents/teamwork/m2_challenger_2/challenge_report.md` and self-contained `handoff.md` with explicit APPROVE or REJECT verdict.

## 2026-11-02T12:05:36Z
You are teamwork_challenger adversarially verifying Milestone 2 (Core Financial Engine & Kenyan Localization Models).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_2
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_2/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Empirically stress-test FinancialCalculator and FinanceRepository:
- Test cash flow calculation under adversarial transaction sets (all transfers, circular transfers, zero amounts).
- Test Safe-to-Spend pacing under extreme edge cases (0 days remaining, negative remaining pool, overspent today).
- Test budget status boundaries (exact 79.99%, exact 80.0%, exact 100.0%, exact 100.01%).
- Test Net Worth calculation with heavily overdrawn Fuliza accounts and negative balances.
- Test DatabaseHelper & FinanceRepositoryImpl concurrency, atomic rollback on failed transactions, and account balance consistency.

Run verification:
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test

Write your report to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_2/challenge_report.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_2/handoff.md
Provide an explicit APPROVE or REJECT verdict in your handoff.

Send a completion message when finished.
