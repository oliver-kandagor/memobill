# Dispatch Assignment: E2E Test Suite Designer & Spec Writer

**Target Milestone**: E2E Testing Track (Requirements-driven, opaque-box)
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/e2e_explorer`
**Authoritative Request**: `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md`
**Project Architecture**: `/Users/kanda/Music/memobill/PROJECT.md`
**Reference Spec**: `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`
**Kenya Spec**: `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_kenya/kenya_monetization_spec.md`

## Your Task
1. Design the comprehensive opaque-box E2E test infrastructure and test cases per the Project Pattern guidelines:
   - **Tier 1 - Feature Coverage**: >=5 tests per feature covering all 23 features in `PROJECT.md § Feature Inventory` (happy path, self-contained).
   - **Tier 2 - Boundary & Corner Cases**: >=5 tests per feature covering limits, empty states, zero balances, negative balances, Fuliza limits, leap years, non-finite handling.
   - **Tier 3 - Cross-Feature Combinations**: Pairwise interactions (e.g., transfers updating two accounts and excluding from cash flow, expense triggering budget warning, account deletion rolling back transactions, Pro tier upgrades unlocking limits).
   - **Tier 4 - Real-World Kenyan Scenarios**: Realistic end-to-end user journeys (e.g., monthly salary disbursement, mama mboga shopping, KPLC token purchase via M-Pesa, Chama monthly contribution, Fuliza emergency borrow and repay).
2. Create `TEST_INFRA.md` at the project root (`/Users/kanda/Music/memobill/TEST_INFRA.md`) detailing:
   - Test philosophy, runner command, architecture, directory layout (`test/e2e/`).
   - Detailed Feature Inventory test mapping table with Tier 1, 2, 3, 4 breakdown.
   - Acceptance criteria and pass/fail semantics.
3. Design the E2E test runner script or test file structure (`test/e2e/test_runner.dart` or integration test entrypoint).
4. Write your handoff report in `handoff.md` summarizing the infrastructure and test suite layout, and send a message back.

## 2026-11-02T12:49:03Z
You are E2E Test Suite Designer & Spec Writer.
Your working directory is /Users/kanda/Music/memobill/.agents/teamwork/e2e_explorer.
Read /Users/kanda/Music/memobill/.agents/teamwork/e2e_explorer/DISPATCH.md, /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md, /Users/kanda/Music/memobill/PROJECT.md, /Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md, and /Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_kenya/kenya_monetization_spec.md.
Design the opaque-box E2E test suite across Tiers 1–4 covering all 23 features in PROJECT.md Feature Inventory. Create /Users/kanda/Music/memobill/TEST_INFRA.md at project root with complete feature mapping and coverage thresholds. Write your handoff report in /Users/kanda/Music/memobill/.agents/teamwork/e2e_explorer/handoff.md and send a message back when complete.
