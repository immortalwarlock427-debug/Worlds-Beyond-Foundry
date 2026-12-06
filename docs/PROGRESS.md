# Worlds Beyond progress

## November 24, 2026 — source workspace consolidation

The original planning folder held eight untracked Markdown records in a Git root with no commits or remote. The development checkout now lives outside cloud sync. Before fetching, all 1,216 files in the copy matched the original by SHA-256, including Git metadata. All 193 refs matched, including 95 local branches. Git verified the copied object database and counted 303 reachable commits. The original folders were preserved.

The documentation branch starts at GitHub main `5974a0ccc288afb8fdb46befc2428c7734d9d529` (PR #122). That merge and the audited commit below share tree `09ffad6103fd8cbc5918fe84f17b4c3be18d7352`. The repository README indexes the consolidated records. No game-system release or deployment accompanied this change.

## WB-001 source baseline

The read-only audit used the clean branch `codex/audit-current-combat` at `f953a20a00a641593cea95c515a75ea16244a745`. The installed package and source checkout matched byte for byte at all 315 tracked paths, with no missing or extra installed files. Compared with committed blobs, 196 matched directly and 119 differed only by CRLF conversion. This covered 113 modules, 29 templates, three stylesheets, assets, tests and documentation. The comparison describes the installation before the documentation consolidation. No running Foundry client was inspected.

| Area | Source and regression evidence | Desktop evidence still needed |
| --- | --- | --- |
| Sheet and data | `module/worlds-beyond.mjs` registers character and item models and the V2 sheet. The character adapter and migration tests cover edits, permissions and schema safeguards. | Open an existing test actor, resize and reopen, then compare owner and observer controls and saved overrides. |
| Combat | Attack actions and the strike resolver route defender prompts and apply mitigation and Health. Strike, attack-defense and reaction tests cover these paths. | Compare each defense, manual resolution, chat, AP and Health on both clients. |
| Movement | Movement, positioning and opportunity modules cover AP, ally passage, occupied endpoints, reach warnings and opportunity prompts. Tests cover all three areas. | On a square-grid scene, check movement and reach boundaries and both responses to a prompt. Hex collision checks are skipped in this revision. |
| Forms | Token transformations and form loadouts handle available space, portrait, equipment and resource maxima. Positioning and form-loadout tests cover linked and synthetic actors and rollback. | Enter, reload and revert a larger form in clear and cramped spaces. Check both token copies. |
| Resources | Resource pools and resource actions calculate limits and preserve intentional edits. Resource, recovery and character-adapter tests exercise bounds and hidden fractions. | Make a manual correction, allow turn recovery, then compare both clients after reload. |

No live gameplay defect was reproduced in the audit. A possible independent casting-range requirement is recorded in the [backlog](BACKLOG.md). Condition and defense rulings remain under WB-007. Optional visuals and Weavecasting follow core validation.

The audited revision contains 86 test files. The earlier local movement check passed seven tests. [GitHub Actions run 120](https://github.com/immortalwarlock427-debug/Worlds-Beyond-Foundry/actions/runs/42912566107) completed successfully for this revision.

## WB-002 automated regression baseline

On November 24, 2026 the full suite ran in the relocated Windows checkout, on `codex/consolidate-project-records` at `5974a0ccc288afb8fdb46befc2428c7734d9d529`, with the documentation consolidation pending. Runtime, assets, package script, CI workflow and test sources matched WB-001's `f953a20` revision.

| Command | Node | npm | Exit | Tests | Passed | Failed | Cancelled | Skipped | Todo |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `npm test` | v24.21.0 | 11.19.0 | 0 | 753 | 753 | 0 | 0 | 0 | 0 |

There were no failing files to rerun. CI also uses `npm test` with Node 24 on Ubuntu. This run used Node's test runner locally and did not open Foundry. The desktop and multiplayer evidence remains outstanding.

## Next assignment

WB-003 needs the owner to designate a disposable development world, an active GM and a player-role session. Identify disposable actors, a linked token and an unlinked copy before the [desktop audit](CHARACTER-SHEET-AUDIT.md). The sheet and combined combat play-through remain unsigned.
