# Worlds Beyond project changelog

## Archive entry (0.77.0)

Notes groups Particulars beside a wider Chronicle. Backstory and Notes have tall, vertically resizable writing areas. Narrow sheets stack the panels.

## Worn armor artwork (0.76.0)

The Equipment mannequin wears the selected light, medium or heavy artwork independently for each of its five armor slots.

## Strike result audit (0.77.0)

The WB-004 audit reproduced a second case on ordinary hits. Retrying a GM card after its flag fails to save can repeat an already saved Health change. [Fixture results](PROGRESS.md#retry-after-a-strike-card-fails-to-save).

Recorded a result-card Undo discrepancy after Death's Mercy caps weapon damage. The desktop audit now covers both automatic damage and GM Apply with a later manual Health correction.

## Status register (0.75.0)

Status lists active conditions, abilities and consumables, and equipment in compact groups. Additional effects have their own section. Each row shows its source and summary, with available timers and actions alongside it.

## Ability cards (0.74.0)

Abilities uses the owner-selected two-column card layout, with category filters and a resource strip. Costs, timers, uses, form actions, saved abilities and milestone corrections use the existing records and controls. Narrow sheets show one card per row.

## Equipment coin display (0.73.2)

The currency grid reads platinum, gold, silver, copper. The exchange rate and gold total use thousands separators, with copper visible to the hundredth of a gold coin.

## Silver and copper (0.73.1)

Equipment tracks silver and copper separately and includes both in the gold total. Existing characters retain their gold and platinum.

## Equipment folio (0.73.0)

The Equipment tab uses the v9 figure with ten labeled worn slots, an Armor Rating summary, and side-by-side hand controls. The inventory groups carrying capacity, backpack, currency and native item actions beneath the diagram.

## Indexed Details ledger (0.72.0)

- Roll hit dice from the Character card or Details → Vitals & rest. Choose the number of uses and add the VIT modifier to each die. Attribute roll buttons have larger circles and smaller modifier text.
- Details groups character edits into eight indexed sections, with source lines on archetype cards and overrides beside the values they replace. Character shortcuts open the corresponding editor. Block, Dodge and Parry are available on Character.
- The existing character-tab stylesheet loads the ledger layout when a running Foundry server still has the previous manifest in memory. The section rail stays beside the cards down to a sheet width of 741 px.

## December 6, 2026 — wider portrait frame

- New portrait frame from the owner. Its arched window is 52% of the frame's width (45% before), and its ribbons cross below the window instead of over the portrait.
- The inner corners where each column's two archetype panels meet are cut diagonally so the ring shows through, as on the v9 sheet.

## December 6, 2026 — v9 fonts

- The sheet uses Lora for headings, names and numbers, and Source Sans 3 for text and labels, matching the v9 Archive sheet. Marcellus SC and Alegreya Sans are removed. Small labels are now uppercase.

## December 6, 2026 — Character page polish

- The portrait frame is wider than its column and runs behind the archetype panels, as on the v9 sheet. The portrait is larger.
- Class resources sit beside Health. Exhaustion moved to a compact card beside Reactions and Wonder.
- Short hover reminders: each stat shows how its modifier is worked out, and the AP, Reactions, Wonder and Health tooltips are reworded.

## December 6, 2026 — Archive Folio character page (0.71.0)

- The sheet uses the v9 Archive purple. The Character page groups the eight stats into Tank, Elusive, Tactician and Leader panels around an arched portrait frame. It adds an AP track with level markers and cost chips, an Exhaustion track and formula hints on the defenses.
- Score colors: teal for gear, apricot for direct edits, rose for both. Lit 21 and 28 milestone markers are purple.

## December 6, 2026 — version 0.70.0

- The system now reports 0.70.0. This covers the long-rest condition clearing, waypoint-elevation collision, off-turn confirmation and animated form placement changes, which were installed for review under 0.69.0.
- Claude audited the installed package and the development world. All 765 automated tests passed, every character tab and all 70 world items opened without console errors, and no invalid documents were found. Details are in [progress](PROGRESS.md#december-6-2026--installed-package-audit-and-version-0700).

## December 6, 2026 — form audit

- Recorded a [cross-scene Base restoration defect](PROGRESS.md#wb-006-inherited-tokens-across-scenes--december-6-2026) for linked tokens placed during a form and added a two-client reproduction to WB-006.

## November 27, 2026 — combat audit

- Recorded a [Parry prompt defect across two started encounters](PROGRESS.md#wb-004-parry-across-encounters--november-27-2026) and added a two-client check to WB-004.

## November 26, 2026 — rules review

- Documented the source and current Foundry result for each of the [four pending combat rulings](DECISIONS.md#wb-007-source-comparison-november-26-2026).

## Animated form placement

- When linked copies transform together, each checks the space the others already occupy, even while their size change is animating.

## November 25, 2026 — off-turn confirmation

- Players moving a combatant out of turn can cancel or confirm the move. The GM can disable the warning in world settings.

## November 25, 2026 — movement

- Routes that change height now check token collisions at each waypoint's elevation. A climb later in the route no longer lets a token pass through a ground-level enemy or makes an elevated enemy block that crossing.

## November 25, 2026 — long rests

- Long rest clears active conditions on the resting actor. The GM can opt out in world settings. Dead and the numeric Exhaustion tracker retain their existing rules.

## November 24, 2026 — workspace consolidation

- Consolidated the planning records into the existing source repository and retained its Git history. The existing roadmap and desktop audit remain the release references.
- Completed WB-002 in the relocated checkout. All 753 automated tests passed. Desktop sign-off remains pending.
- Recorded the source baseline and installed-file parity in [progress](PROGRESS.md). The contributor instructions now include the former parent-folder backup workflow and the documentation-only installation exemption.

## November 24, 2026 — initial project setup

- Created the planning records from the owner instructions and revised master development plan.
- Located the source checkout, technical roadmap, desktop audit and installed package. Pinned the supported Foundry build and recorded test procedures, scoped assignments and pending rulings.
- The installed system identified itself as 0.69.0. This entry records documentation work.
