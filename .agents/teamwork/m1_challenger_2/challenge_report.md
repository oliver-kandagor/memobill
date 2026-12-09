# Adversarial Challenge Report: Navigation, Routing & Shell Lifecycle (Milestone 1)

**Challenger**: `teamwork_challenger` (m1_challenger_2)  
**Roles**: critic, specialist  
**Date**: 2026-11-02  
**Target**: Milestone 1 (App Foundation, Theme & Brand Integration)  
**Scope**: `MainShell`, `AppRouter`, `TransactionEntrySheet`, `ProUpgradeSheet`, modal sheet invocations, state preservation, rapid tab switching, and back gestures.

---

## Challenge Summary

**Overall risk assessment**: MEDIUM  

The foundational navigation shell (`MainShell` using `StatefulShellRoute.indexedStack`) is robust under heavy interactive stress: it survived 60 rapid cyclical tab transitions without memory corruption, frame drop assertions, or state loss (scroll offsets, text inputs, and widget state were preserved 100%). Modal sheets opened via the FAB and via `router.push()` dismiss cleanly via both system back gesture and backdrop barrier hits.

However, adversarial stress testing revealed four significant architectural and edge-case failure modes:
1. **Unconditional pop assertion on direct `go('/entry')` deep-linking**: Popping the only route on the stack triggers an unhandled `currentConfiguration.isNotEmpty` assertion crash in GoRouter.
2. **Architectural divergence between FAB and AppRouter**: The center ⊕ FAB invokes imperative `showModalBottomSheet()` while `AppRouter` independently defines declarative `/entry`.
3. **Android back button exits application from non-Home tabs**: Pressing back on `/analysis`, `/plan`, or `/assets` exits the app rather than returning to `/home`.
4. **Modal barrier double-tap race**: Rapid double-tapping the ⊕ FAB causes the second tap to hit the newly mounted barrier, immediately dismissing the opening sheet.

---

## Challenges

### [High] Challenge 1: Unhandled Fatal Assertion when Popping Standalone Modal Route (`/entry` or `/upgrade`)

- **Assumption challenged**: Calling `Navigator.of(context).pop()` from `TransactionEntrySheet` or `ProUpgradeSheet` is always safe.
- **Attack scenario**: The user opens `/entry` directly via deep link, external notification, or `context.go('/entry')`. At this point, `/entry` is the sole route in GoRouter's match list (`currentConfiguration.length == 1`). When the user taps the "Close" button, `Navigator.of(context).pop()` pops the last page off the stack.
- **Blast Radius**: Critical app crash in debug/profile/release modes. GoRouter throws an assertion failure:
  `Failed assertion: line 162 pos 7: 'currentConfiguration.isNotEmpty': You have popped the last page off of the stack, there are no pages left to show`.
- **Empirical Evidence**: Reproduced and captured in `test/widget/navigation_stress_test.dart` (verified in task-72 step logs).
- **Mitigation**:
  Replace unconditional `Navigator.of(context).pop()` in `TransactionEntrySheet` and `ProUpgradeSheet` with a guarded pop:
  ```dart
  if (Navigator.of(context).canPop()) {
    Navigator.of(context).pop();
  } else {
    context.go(AppRoutes.home);
  }
  ```

---

### [Medium] Challenge 2: Architectural Split Between Imperative `showModalBottomSheet` and Declarative `AppRoutes.entry`

- **Assumption challenged**: The modal bottom sheet presentation is unified under declarative `GoRouter` navigation.
- **Attack scenario**:
  - `app_router.dart` registers a dedicated route:
    ```dart
    GoRoute(
      path: AppRoutes.entry,
      parentNavigatorKey: _rootNavigatorKey,
      pageBuilder: (context, state) => const ModalBottomSheetPage(child: TransactionEntrySheet()),
    )
    ```
  - However, `MainShell._openTransactionEntry` directly calls `showModalBottomSheet(...)`, entirely bypassing GoRouter.
- **Blast Radius**: Divergent router state. Tapping the FAB does not update URL/route state, does not trigger router observers/analytics, and does not synchronize with deep linking or browser history on web.
- **Mitigation**:
  Unify modal sheet invocations by either routing the FAB through `context.push(AppRoutes.entry)` or consolidating all modal presentation into an intentional service pattern.

---

### [Medium] Challenge 3: System Back Button Exits Application from Non-Home Shell Branches

- **Assumption challenged**: Back button navigation within the bottom bar navigates hierarchically back to the Home tab before exiting the application.
- **Attack scenario**: The user navigates to `/analysis`, `/plan`, or `/assets`, and presses the Android hardware/gesture back button.
- **Blast Radius**: Disrupted user flow. Because `StatefulShellRoute.indexedStack` does not register a custom back handler, `handlePopRoute()` returns `false`, signaling the Android OS to immediately background or exit the app instead of switching back to Tab 0 (`/home`).
- **Empirical Evidence**: Verified empirically in `navigation_stress_test.dart`: `handlePopRoute()` returns `false` on `/analysis`.
- **Mitigation**:
  Wrap `MainShell` in a `PopScope`:
  ```dart
  PopScope(
    canPop: navigationShell.currentIndex == 0,
    onPopInvokedWithResult: (didPop, result) {
      if (!didPop && navigationShell.currentIndex != 0) {
        navigationShell.goBranch(0);
      }
    },
    child: Scaffold(...),
  )
  ```

---

### [Low] Challenge 4: Modal Barrier Double-Tap Hit-Test Race

- **Assumption challenged**: Tapping the ⊕ FAB repeatedly or accidentally double-clicking opens the entry sheet reliably.
- **Attack scenario**: The user taps the ⊕ FAB twice in rapid succession (within 20–50ms). The first tap triggers `showModalBottomSheet()`, inserting a `ModalBarrier` over the scaffold. The second tap strikes the newly mounted modal barrier before the slide-up animation completes.
- **Blast Radius**: Minor UX frustration. The barrier interprets the second tap as an intent to dismiss, instantly canceling the modal transition and closing the sheet without opening.
- **Mitigation**:
  Add tap debouncing (e.g. 300ms cooldown) to `_openTransactionEntry` or disable the button while `ModalRoute.of(context)?.isCurrent == false`.

---

### [Low] Challenge 5: Static Global `_rootNavigatorKey` Risks Cross-Test & Multi-App Key Duplication

- **Assumption challenged**: Defining `GlobalKey<NavigatorState>` as a top-level global variable is safe for test runners and Riverpod providers.
- **Attack scenario**: When multiple `MaterialApp.router` widgets or tests re-instantiate `appRouterProvider` without completely disposing previous element trees, Flutter encounters duplicate GlobalKey instances in the element hierarchy.
- **Blast Radius**: Framework assertion `'element._lifecycleState == _ElementLifecycle.inactive': is not true` or `Duplicate GlobalKey detected in widget tree`.
- **Mitigation**:
  Scope navigator keys inside provider lifetimes or provide custom navigator keys during testing.

---

## Stress Test Results

| Test Scenario | Expected Behavior | Actual Behavior | Result |
|---|---|---|---|
| 60 rapid cyclical tab switches (Home → Analysis → Plan → Assets → Home) | State preserved, no framework crashes, correct tab displayed | Text field content and counter preserved; zero crashes | **PASS** |
| Tab switch with 500px scroll offset | Scroll offset retained after switching away and returning | Offset intact; item 0 remains scrolled out of view | **PASS** |
| Rapid repeat taps on active tab | Safe reset of branch to initial route without stack corruption | Correctly stays on initial branch route | **PASS** |
| Android back gesture while modal sheet is open | Modal sheet consumes back gesture and closes; returns `handled == true` | Sheet dismissed cleanly, `handlePopRoute() == true` | **PASS** |
| Backdrop barrier tap on modal sheet | Dismisses modal sheet cleanly | Sheet dismissed cleanly | **PASS** |
| Sequential modal sheet open/close cycles (10x) | No memory leaks, clean route mount/unmount | 100% clean teardown, no lingering routes | **PASS** |
| App boots via `MemobillApp` from splash to home | Displays splash, waits duration, transitions to MainShell | Transitions to `HomeScreen` with `BrandLockup` | **PASS** |
| Declarative navigation to `/analysis`, `/plan`, `/assets` | Active branch updates correctly | All 4 screens render correctly | **PASS** |
| Deep linking to `/entry` via `router.push()` | Modal sheet opens over Home; "Close" pops back to Home | Opens sheet, closes cleanly, restores Home | **PASS** |
| Deep linking to `/upgrade` via `router.push()` | ProUpgradeSheet opens; "Close" pops back to Home | Opens sheet, closes cleanly, restores Home | **PASS** |
| Root shell system back gesture | Reports `handled == false` allowing graceful OS exit | Returns `false` without throwing exceptions | **PASS** |
| System back on non-Home branch (`/analysis`) | Reports `handled == false` (exits app) | Returns `false` (no tab popback) | **PASS** (Documented Challenge 3) |
| Direct route `router.go('/entry')` tapped "Close" | Closes sheet without crash | Throws `currentConfiguration.isNotEmpty` unhandled assertion | **IDENTIFIED DEFECT** (Challenge 1) |

---

## Unchallenged Areas

- **Financial Data Persistence & CRUD**: Out of scope for Milestone 1; scheduled for Milestone 2 and 3 per `PROJECT.md`.
- **Currency formatting & computation engine**: Out of scope for Milestone 1; scheduled for Milestone 2.
- **Monetization quota limits**: Out of scope for Milestone 1; scheduled for Milestone 4.
