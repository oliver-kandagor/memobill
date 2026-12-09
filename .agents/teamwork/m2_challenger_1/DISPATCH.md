# Task Assignment: M2 Challenger 1 — Stress Testing Currency Formatter & Kenyan Defaults

## Objective
Adversarially challenge and stress-test `CurrencyFormatter` and `KenyanDefaults`:
1. Design and execute adversarial stress tests:
   - Extreme double values (0.0, -0.0, 0.001, 0.99, 999.99, 1000.0, 1e12, -1e12, NaN, infinity).
   - Malformed / adversarial strings for `parseKES` (empty strings, whitespace, weird Unicode currencies, negative parentheses, trailing letters, garbage input).
   - Unicode minus character verification (`\u2212` vs ASCII hyphen `-`).
   - Compact switch thresholds (K, M, B boundaries).
   - Privacy masking consistency.
   - Category and account ID uniqueness and keyword collision resistance.
2. Run test execution:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter test
   ```
3. Confirm whether components degrade gracefully or crash.

## Files to inspect
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_worker/handoff.md`

## Output
Write empirical findings to `.agents/teamwork/m2_challenger_1/challenge_report.md` and self-contained `handoff.md` with explicit APPROVE or REJECT verdict.

## 2026-11-02T12:05:27Z
You are teamwork_challenger adversarially verifying Milestone 2 (Core Financial Engine & Kenyan Localization Models).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_1
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_1/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Empirically stress-test CurrencyFormatter and KenyanDefaults:
- Test extreme doubles (0.0, -0.0, 0.99, 1000.0, 1e12, NaN, infinity).
- Test adversarial strings for parseKES (whitespace, currencies, parentheses, negative signs, malformed characters).
- Test Unicode minus character correctness (\u2212 vs -).
- Test compact switch thresholds and privacy masking.
- Test category and account configurations.

Run verification:
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test

Write your report to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_1/challenge_report.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_1/handoff.md
Provide an explicit APPROVE or REJECT verdict in your handoff.

Send a completion message when finished.

## 2026-11-02T12:15:27Z
**Context**: Milestone 2 Verification
**Content**: Checking in on status of Formatter & Defaults stress testing. Please provide an update on current progress and when handoff is expected.
**Action**: Update progress.md and continue testing.
