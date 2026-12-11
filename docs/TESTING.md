# Testing Worlds Beyond

## Notes folio, 0.77.0

All 784 Node tests passed. The character-context regression checks membership and order in both panels, preserves literal multiline text and verifies the source actor data stays untouched during preparation.

## Equipment armor artwork, 0.76.0

The paper-doll regressions check all 15 artwork paths, drawing order, mixed weights, duplicate items in one slot, stowing and unrecognized weights. Check player and GM synchronization and persistence in the [Equipment folio audit](CHARACTER-SHEET-AUDIT.md#equipment-folio).

## Status register, 0.75.0

All 782 Node tests passed. The register test exercises live source classification, group counts and an inactive condition. The [desktop audit](CHARACTER-SHEET-AUDIT.md#status-register) covers multiplayer actions and persistence.

## Ability cards, 0.74.0

The full Node suite covers switching filters, the fallback to All when a category disappears, form visibility and legacy abilities. The GM preview used a local sample character with active, passive, reaction, form and milestone entries. At 880 and 720 px cards formed two columns. At 600 px they formed one. All three widths fit without horizontal overflow.

## Silver and copper, 0.73.1

All 779 Node tests passed. Currency coverage includes missing denominations, fractional gold totals, and preserving the original coin counts. The [Equipment folio checklist](CHARACTER-SHEET-AUDIT.md#equipment-folio) includes a two-client save and reload check.

## Equipment folio, 0.73.0

The [progress record](PROGRESS.md#equipment-folio--december-6-2026) lists the automated regression and native GM preview results. The [Equipment folio checklist](CHARACTER-SHEET-AUDIT.md#equipment-folio) covers the remaining player, persistence and combat checks.

## Supported environment

Foundry VTT v14 build 365 (`14.365`) is the target. The WB-001 source and installed manifests declared system version `0.69.0`, minimum `14` and verified `14.365`. Use Node 24 or later with npm for the dependency-free regression suite. There is no build step.

## Automated regressions

From the source root record the revision, branch and working-tree status, followed by `node --version` and `npm --version`. Run `npm test` and capture the exit code immediately (`$LASTEXITCODE` in PowerShell). The [package script](../package.json) invokes `node --test`. The [CI workflow](../.github/workflows/tests.yml) runs the same suite on Ubuntu with Node 24 for pull requests and pushes to main.

Report tests, passes, failures, skips, cancellations, todos and the names and diagnostics of failures. Rerun each failing file with `node --test tests/<filename>.test.mjs` and retain the original suite result. Check Git status afterward. Record results and environment limits in [progress](PROGRESS.md).

## Desktop and multiplayer

On December 11, 2026 at `579efe7`, the strike tests passed 13/13 and the full suite passed 784/784 on Node v24.21.0. A separate four-case [retry probe](PROGRESS.md#retry-after-a-strike-card-fails-to-save) exercised a failed card save after the Actor saved. Both failure cases duplicated the change on retry. Both successful-save controls passed. Live multiplayer verification remains pending.

Follow the [desktop sheet and combat audit](CHARACTER-SHEET-AUDIT.md) in the owner-designated disposable development world. Record the world, Foundry build, system version, enabled modules and automation settings. Use distinct GM and player sessions with a player-owned actor, a linked token and an unlinked copy. Compare the approved expected result, starting and ending values, permissions and persistence after reload. Record console errors and the first reproducible failure. Keep manual evidence and untested cases distinct from automated results. Record defects in the [backlog](BACKLOG.md) and reserve beta sign-off for the [tower encounters](ROADMAP.md#campaign-milestones).

On December 9, 2026 at `741a5bf`, `node --test tests/strike.test.mjs tests/death-core.test.mjs tests/death-health-snapshots.test.mjs tests/turn-damage.test.mjs` passed 41/41. The full `node --test` passed 784/784 on Windows with Node v24.21.0, with zero failures, cancellations, skips or todos. A separate [WB-004 strike Undo probe](PROGRESS.md#wb-004-strike-undo-after-deaths-mercy) reproduced two capped-damage discrepancies outside that suite.
