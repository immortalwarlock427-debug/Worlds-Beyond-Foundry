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

## WB-003 development world — November 25, 2026

The active world is **Worlds Beyond — Development Testing** (`worlds-beyond-development-testing`). Its manifest and live GM settings agree on Foundry v14 build 365 and Worlds Beyond 0.69.0. The GM settings showed zero active modules. During the initial setup, User Management listed one account, Gamemaster, with the Gamemaster role.

The GM opened the new square-grid **WB-003 Test Scene**. It contains two disposable characters. **WB-003 A** has a friendly, actor-linked token. **WB-003 B** has a hostile, unlinked token. The GM client returned both link flags and displayed both tokens. Opening A from the map showed 12/12 Health, 15/15 AP and 1/1 reactions. The scene remained paused. No combat was run.

The owner subsequently reported joining from a player session, controlling the assigned character, and having no control of the other character. After granting Observer on the other character, the player could read its sheet and could not edit it. This completes the WB-003 permissions check. The test account name and player-side resource totals were not recorded.

## WB-004 combat exchange — November 25, 2026

### WB-004 strike Undo after Death's Mercy

On December 9, 2026 at `741a5bf`, a terminal probe connected the strike fixture's Actor update to the registered Death's Mercy `preUpdateActor` hook. The defender started at 5/100 Health, level 5, effective VIT 15, zero Trauma, zero reactions and AR 6. A two-handed weapon applied 3 effective armor. Each case used a fresh actor. After applying the hit, the probe lowered current Health by 2 as a sheet correction, then used the GM result card's Undo. The expected final Health was 3 in every case.

| Application | Rolled damage | After armor | Health after hit | Health after correction | Health after Undo |
| --- | ---: | ---: | ---: | ---: | ---: |
| Automatic | 13 | 10 | −5 | −7 | 3 |
| GM Apply from card | 13 | 10 | −5 | −7 | 3 |
| Automatic | 33 | 30 | −10 | −12 | 18 |
| GM Apply from card | 33 | 30 | −10 | −12 | 18 |

In both capped cases only 15 Health was lost. The strike card stored 30 as its amount and Undo restored 30. The automatic result text already calculates how much reached Health. The GM Apply path also needs to capture the retained change when it applies the hit. Existing cards may lack that information.

The [desktop check](CHARACTER-SHEET-AUDIT.md#strike-undo-after-deaths-mercy) remains open. This probe covered Health arithmetic with Foundry stand-ins. It did not exercise status transitions, reload or player synchronization.

#### Retry after a strike card fails to save

On December 11 at `579efe7`, an in-memory Node fixture called the production `changeResultHealth` handler twice on the same GM card for a 10-damage hit. The Actor update succeeded each time. The fixture made the first `ChatMessage.setFlag` call reject and allowed the retry to save. Both operations changed Health twice.

| Operation | Starting damage | Damage after first click | Damage after retry | Expected after retry |
| --- | ---: | ---: | ---: | ---: |
| Apply | 20 | 30 | 40 | 30 |
| Undo | 30 | 20 | 10 | 20 |

With both saves succeeding, the second click correctly left damage at 30 and 20 respectively. This case also affects ordinary uncapped hits. The live frequency of card-write failures is unknown. If a GM sees an error after Apply or Undo, compare the defender's Health with the starting value before attempting the action again.

#### Earlier weapon exchange

On Windows with Node v24.21.0, 110 focused tests passed at `bb46b6e` (exit 0, zero failures, skips, cancellations or todos). Coverage included AP, weapon attacks, target selection, defender routing, Dodge, Block, Parry, mitigation and result application. Foundry adapters used test doubles. One test rolled 16 damage against AR 6 with a two-handed weapon. The exchange applied 3 effective armor and Block 10, leaving 3 damage.

```powershell
node --test tests/ap.test.mjs tests/attack-defense.test.mjs tests/attacks.test.mjs tests/dodge-actions.test.mjs tests/parry-actions.test.mjs tests/reaction-actions.test.mjs tests/strike-core.test.mjs tests/strike.test.mjs tests/token-attacks.test.mjs
```

The owner reported that most of the live exchange appeared to work. Individual Dodge, Block, AP, Health, manual-correction and reload results remain unscored.

On December 6, 2026 the owner reported that Parry works in the development world. The chat log holds one live Parry from November 25 at 12:39 PM: WB-003 B's Battleaxe attack totaled 18, WB-003 A parried with 19 (1d20 + 4), and no damage was applied. A failed Parry, the reload comparison and the [two-encounter case](#wb-004-parry-across-encounters--november-27-2026) remain unscored.

## Long-rest conditions — November 25, 2026

The sheet's Long Rest action clears active conditions stored on the resting actor, including an unlinked token's actor. Dead remains and the existing Exhaustion rule still recovers two levels when enabled. Effects granted by equipment follow the equipment's own rules. The GM can turn off **Clear conditions on long rest** in world settings.

The full Windows regression suite passed all 757 tests with `npm test` (exit 0, zero failures, skips, cancellations or todos). The new tests cover combined status sources, owner permission, the GM setting and recovery after a failed rest. The change is local to `codex/long-rest-conditions`.

Desktop sign-off is pending. Once the change is installed for testing, give a disposable unlinked token Prone, Burning and Exhaustion 5. With Exhaustion automation on, long rest from its sheet and reopen it on both clients. Expect both conditions to clear, Exhaustion to read 3 and the base actor to retain its original state. Check Dead separately on a disposable actor.

## WB-005 movement and positioning — November 25, 2026

Three new adapter regressions failed on the long-rest revision `a9e9c9d`. Collision checked the whole route at its final elevation. A ground-level enemy could be crossed before climbing, an elevated enemy could block a ground-level crossing, and a landing could ignore an occupied square after an omitted waypoint elevation. Collision now compares each waypoint and occupant at the same elevation and carries the last specified height forward.

On the corrected branch `codex/wb-005-movement-collision`, 105 focused tests passed (movement, condition movement, positioning, opportunity rules/readiness, token attacks and action handlers). The full `npm test` suite passed 760/760 with zero failures, skips, cancellations or todos. Tests used Node and Foundry test doubles. A read-only comparison found the installed 0.69.0 movement and opportunity modules matched their checkout counterparts; the positioning and long-rest fixes are local. Desktop and two-client results are pending.

## Player off-turn movement — November 25, 2026

The owner reported that the checks they tried worked and flagged player movement outside the token's turn. The specific cases and before/after values were not recorded. The requested confirmation now runs before opportunity prompts and movement payment. Four new movement-preflight tests cover cancellation, dismissal, deliberate movement, split drags, turn and scene identity, exemptions and the world setting. The full Windows suite passed all 764 tests with no failures, skips, cancellations or todos.

With owner approval, commit `d5ef5e5` was installed for review on November 25, 2026 (manifest 0.69.0). The pre-install backup `Foundry-backups/worlds-beyond-pre-d5ef5e5-20261125-225348-488842` matched all 315 original files. All 321 installed files matched the tested commit byte for byte. The four off-turn regressions also passed directly from the installed package. The owner subsequently confirmed that the off-turn popup works in Foundry. The backlog records action sounds as later polish.

## WB-006 animated form placement

A regression test reproduced two linked copies of one actor claiming the same squares when the first token was still animating. Form placement now uses the neighboring token's committed size and position. With only three columns available for two 2×2 copies, the form is refused and both copies, the prototype, portrait, AP and uses return to their prior state. With four columns the retry succeeds and Base restores the original size. An unlinked copy keeps its size.

The five form, resource and positioning test files passed all 69 tests. The full Windows suite passed 765/765 with no failures, skips, cancellations or todos. With owner approval, commit `d932e38` was installed for review (system 0.69.0). All 321 original files matched the backup `Foundry-backups/worlds-beyond-pre-d932e38-20261125-231138-179603`. Six package files changed and all 321 installed files matched the tested commit byte for byte. All 69 focused tests also passed from the installed package. The two-client form check is pending.

## WB-007 rules comparison — November 26, 2026

Compared the Notion condition, exhaustion, death and defense entries with the current implementation at `411312a`. The [decision record](DECISIONS.md#wb-007-source-comparison-november-26-2026) gives one playable example per open ruling. All four remain open.

Windows, Node v24.21.0, npm 11.19.0. The following focused run passed 92/92. The full `npm test` run passed 765/765. Both exited 0 with zero failures, cancellations, skips or todos. The tests exercised rules and Foundry adapters using test doubles. Desktop and multiplayer sign-off remains pending.

```powershell
node --test tests/conditions-core.test.mjs tests/turn-damage.test.mjs tests/bleeding-healing.test.mjs tests/unconscious.test.mjs tests/death-core.test.mjs tests/exhaustion-core.test.mjs tests/condition-rolls-core.test.mjs tests/condition-movement.test.mjs tests/strike-core.test.mjs
```

## WB-004 Parry across encounters — November 27, 2026

At `24153ad`, a terminal probe used the GM/player fixture in `tests/strike.test.mjs`. An armed defender with effective DEX 21 and two reactions belonged to two started encounters, the first at round 1 and the viewed one at round 3. For each fresh fixture the GM began an ordinary hit with `beginStrike`, then the owning player opened `showDefensePrompt` with the emitted snapshot. The comparison used the actual dialog buttons and the sheet's `parryState`.

| Parry already spent this round in | Sheet allows paid Parry | Automatic prompt offers Parry |
| --- | --- | --- |
| Neither encounter | Yes | Yes |
| First encounter only | Yes | No |
| Viewed encounter only | No | Yes |
| Both encounters | No | No |

In `module/strike.mjs`, `parrySituation` reads the first matching started encounter. In `module/reaction-actions.mjs`, the sheet and paid roll prefer the viewed encounter containing the actor. The extra button can therefore offer a roll the spending check will reject. The probe inspected the offered buttons without spending a reaction.

On Windows with Node v24.21.0 and npm 11.19.0, the existing `npm test` suite passed 765/765 (exit 0, zero failed, skipped, cancelled or todo). The four diagnostic cases above ran separately with Foundry test doubles. The [desktop reproduction](CHARACTER-SHEET-AUDIT.md#parry-in-two-started-encounters) awaits owner verification. No rules decision or release change was made.

## WB-006 inherited tokens across scenes — December 6, 2026

At `0840ffd`, a Node probe used `fixture()` and `tokenFixture()` from `tests/form-loadouts.test.mjs`. It exercised `useAbility` followed by `returnToBase`. After entry, a new linked token took an exact copy of the transformed prototype. In both runs the actor retained its form receipt and the dependent-token lookup included the original and new linked copies. Only the current canvas differed at Base.

| Scene viewed at Base | Original linked token | New linked token | Prototype |
| --- | --- | --- | --- |
| Scene containing both copies | 1×1, original art | 1×1, base prototype art | 1×1 |
| Different scene, with neither copy visible | 1×1, original art | **2×2, form art** | 1×1 |

Both runs restored the base portrait, left the unlinked control at 1×1 and produced no fixture errors. The form entry cost 3 AP and one use in each run. In `module/form-tokens.mjs`, the off-scene lookup includes only tokens already in the saved receipt. A linked copy placed after entry has no entry there, so Base skips it before checking whether it inherited the transformed prototype. Foundry scopes the active-token lookup to the current canvas. [Foundry v14 Actor API](https://foundryvtt.com/api/v14/classes/foundry.documents.Actor.html#getactivetokens)

Windows, Node v24.21.0. The full `npm test` suite passed 765/765, exit 0, with zero failures, skips, cancellations or todos. The two-case probe ran separately with test doubles. Live persistence and GM/player agreement await the [WB-006 desktop check](CHARACTER-SHEET-AUDIT.md#wb-006-form-placement-and-resource-overrides).

## December 6, 2026 — installed package audit and version 0.70.0

Claude audited the installed package at `%LOCALAPPDATA%\FoundryVTT\Data\systems\worlds-beyond` and the development world from a second GM session (Player4). The code was only inspected. The changes were the world cleanup and version bump below.

- **Installed files:** the installed modules, templates, styles and tests match `411312a` (`codex/wb-006-form-placement`) after line-ending normalization.
- **Automated:** all 765 tests passed (Node 22 in Claude's workspace; CI uses Node 24). Every module passed a syntax check, every relative import resolves to an existing export, and every template the code renders exists.
- **Live (Foundry 14.365, GM session):** no invalid actors, items, scenes, journals, messages or combats. Both characters' sheets rendered every tab, and all 70 world items plus the embedded items opened without console errors. Turn-start automation (turn refills, condition ticks, bleeding out, recovery) runs only on the active GM, so a second GM session does not repeat it.
- **Server log:** each login writes `Failed to parse URL from undefined` immediately before "No system update for Worlds Beyond is currently available." `system.json` has no `manifest` URL for Foundry's update check. The warning is harmless.
- **Development world reset:** the owner ended the November 25 combat, restored WB-003 A to full Health and AP with Exhaustion 0, and set permissions: WB Test Player 2 owns WB-003 A (assigned character) and WB Test Player owns WB-003 B. Claude removed A's disabled Dead effect and its stale movement ledger from the deleted combat.
- **Version:** with the owner's approval, `system.json` moved from 0.69.0 to 0.70.0 to cover the changes installed since 0.69.0. The installed copy was updated first; its previous `system.json`, `CHANGELOG.md`, `PROGRESS.md` and `BACKLOG.md` were backed up to `Data\worlds-beyond-backups\0.69.0-before-0.70.0`.
- **Foundry:** stable build 14.371 is available. The project still targets and has only been tested on 14.365.

## Archive Folio character page — December 6, 2026

The owner chose the v9 Archive purple and the Night Folio mockup for the Character page. Branch `claude/character-page-v9` rebuilds that page and recolors the shared sheet styles. The data model is unchanged. Every existing control keeps its action and field.

- **New:** `module/archive-folio.mjs` builds the archetype groups, the AP track (pips to 23 with Lv 5/10/15/20 marks, Command AP shown above the maximum) and the Exhaustion track. Eight tests in `tests/archive-folio.test.mjs` cover it. Artwork from the v9 sheet (frame, logo, archetype and stat icons) is recolored for the dark background and stored as WebP under `icons/`.
- **Fonts:** the sheet keeps Marcellus SC and Alegreya Sans. The Lora and Source Sans 3 files inside the v9 HTML are Latin-1 subsets without the em dash or minus sign. Source Sans also carries a Reserved Font Name, so a subset can't ship under that name.
- **Automated:** `node --test` passed 773/773 on Node 22 in Claude's workspace.
- **Installed for review:** the changed files were installed into the development world on December 6. The originals are backed up to `Data\worlds-beyond-backups\0.70.0-before-character-folio`. In a GM session at 900 px and 640 px wide, every character tab rendered without console errors. The Health, AP, Exhaustion, Reactions and defense controls still open the matching Details field. The player view and a reload on a second client were not checked. The new version shows after Foundry restarts.

## Character page polish — December 6, 2026

On owner request: the v9-style frame overlap, class resources beside Health with Exhaustion moved to the small cards, and short hover reminders (stat modifier formulas; AP "Max AP: 15, +2 every 5 levels"; Wonder "Equal to your FTH mod"; Reactions "1, +1 at AGL 21 and +1 at AGL 28"). `node --test` passed 774/774. Installed for review with the originals backed up to `Data\worlds-beyond-backups\0.71.0-before-character-polish`. In the development world the page rendered without console errors at 900 px. The resource card was previewed with an unsaved local Ki pool. Font replacement awaits the owner's choice.

## v9 fonts — December 6, 2026

With the owner's approval, Claude downloaded Lora (v37) and Source Sans 3 (v20) from Google Fonts in the development world's browser and copied them into `fonts/`. Each family ships as its unmodified `latin` and `latin-ext` WOFF2 files, normal and italic, with their OFL license texts from the google/fonts repository. The `@font-face` rules declare Google's `unicode-range` for each file. Marcellus SC, Alegreya Sans and Alegreya Sans SC were removed along with their licenses, and `.wb-eyebrow` labels are uppercase to keep their small-caps look.

## Wider portrait frame — December 6, 2026

The owner generated a new frame on a flat green background. Claude removed the green, recolored the lines lavender for the dark sheet and saved an 800 px WebP as `icons/archive-frame.webp`. The portrait window now sits at 23.1% / 10.1% with a 52.2% × 71.2% opening. The archetype panels' inner corners are cut 30 × 70 px where each column's panels meet, and stat rows keep 22 px clear on that side. Below 760 px wide the cuts are off because the portrait stacks above the panels. `node --test` passed 774/774. The build was installed for review with backups in `Data\worlds-beyond-backups\0.71.0-before-wide-frame`.

## Indexed Details ledger — December 6, 2026

The v9 Details design groups edits into eight sections. Each sheet remembers its section during actor updates. The four archetype cards keep one editable score per stat and identify its source. Block, Dodge and Parry use the existing actions on Character. The wider portrait frame and the other 17 Archive WebPs in the installed 0.71.0 package have identical decoded pixels to the corresponding source images.

On Windows with Node 24, all 776 tests passed. Headless Chrome rendered all eight sections with editable and observer fixture data at 880, 680 and 480 px. In a separate GM session in **Worlds Beyond — Development Testing**, a browser-local preview loaded the candidate modules, templates and CSS. On disposable WB-003 A, the GM opened every section, followed the Armor Rating shortcut to its input, retained the selected section across a sheet render, and resized from 880 to 680 px without horizontal overflow. A bar-color edit persisted across a browser reload and was restored to the original value. The preview reported zero page errors. Live player-role checks and owner visual sign-off remain open.

## Equipment folio — December 6, 2026

The owner chose layout A, with the supplied figure between the worn slots and inventory below. The sheet uses the same 900 px WebP as the approved preview. Slot keys, embedded Items, actor fields, action handlers and equip costs carry forward from 0.72.0. No migration is required.

All 778 regressions passed. Headless Chrome opened a browser-local candidate in Foundry 14.365, in Worlds Beyond — Development Testing. On WB-003 A the ten markers, slots, hands and inventory stayed in order at sheet widths of 880, 680 and 500 px without horizontal overflow. The GM opened and dismissed the Head, Strapped, Main hand and Off hand pickers and saw all six Add item actions. The session reported zero page errors. Player equipment changes, persistence, combat AP and owner visual sign-off are queued in the [desktop audit](CHARACTER-SHEET-AUDIT.md#equipment-folio).

## Silver and copper — December 6, 2026

The owner requested the two remaining v9 coin balances. Equipment now reads and writes silver and copper on the actor. The gold total combines all four denominations using the rates in Economy & Pricing. All 779 Node tests passed, including legacy balances, a single copper, mixed denominations, and coin counts above an exchange threshold. Cross-client sign-off is in the [Equipment folio audit](CHARACTER-SHEET-AUDIT.md#equipment-folio).

## Equipment coin display — December 6, 2026

Platinum and gold occupy the first row, with silver and copper below. The gold total and platinum exchange rate use grouped thousands. The full Node suite passed 780 tests, including the displayed 1,000.37 gc and 0.05 gc examples. Existing inventory tests cover positive and negative STR modifiers, the six-slot backpack bonus and a manual capacity override.

## Ability cards — December 6, 2026

The owner selected layout C for the Abilities tab. Category filters and the resource strip reflect each character’s visible abilities and pools. The full suite covers filter fallback, saved effects, form visibility and milestone actions. In a Foundry 14.365 GM session in the development world, a local unsaved sample character showed seven cards with six filters, including a legacy form. The selected filter survived a rerender. Descriptions, costs and the milestone tracker rendered at desktop and narrow widths. The [desktop audit](CHARACTER-SHEET-AUDIT.md#ability-cards) lists remaining player and GM checks.

## Status register — December 7, 2026

The owner selected Status design A. The sheet groups existing active sources and keeps the source link, condition actions, manual End, and equipment editor on their original handlers. The full Node suite passed 782 tests. The register regression covers mixed sources, coalesced equipment bonuses, disappearing sections, and the empty state. Player and GM checks are in the [Status register audit](CHARACTER-SHEET-AUDIT.md#status-register).

## Notes folio — December 7, 2026

The Archive entry reuses all six character detail fields and the native document form. Backstory starts at eight lines and Notes at ten. The [Notes folio audit](CHARACTER-SHEET-AUDIT.md#notes-folio) covers cross-client visibility and persistence.

## Next assignment

The owner approved five independently layered armor slots for Equipment. The figure uses the same worn item as each slot label. Ordinary item updates, form loadouts and manual corrections all feed this view. See the [mixed-loadout review](CHARACTER-SHEET-AUDIT.md#equipment-folio).

Run the [WB-006 form and resource checks](CHARACTER-SHEET-AUDIT.md#wb-006-form-placement-and-resource-overrides) after restarting Foundry and refreshing both clients. The remaining [WB-005 movement checks](CHARACTER-SHEET-AUDIT.md#wb-005-movement-positioning-and-opportunity-attacks) can be run in the development world. The installed review build includes the elevation and long-rest changes. Parry has an owner-reported live success under the [WB-004 weapon exchange](CHARACTER-SHEET-AUDIT.md#wb-004-weapon-exchange-on-the-test-scene); Dodge, Block and the two-encounter Parry case remain. The owner-reported permission check is complete. Live combat chat, AP, reactions, Health, a manual correction and reload persistence remain unsigned.
