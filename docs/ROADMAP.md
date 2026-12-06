# Roadmap

## Approach

Use Notion → D&D → Game Systems as the rules authority. Consult the original Worlds Beyond website for UI behavior. Port Foundry-free rules, rebuild native sheets/chat, and use Foundry's canvas, combat tracker, Items and Active Effects. Keep the sheet editable and trust-based. Desktop is the priority; phone-specific work is deferred.

## Campaign milestones

The first 12 weeks target a complete core combat loop and a solo beta. The campaign goal is a full session without system workarounds. Use the [backlog](BACKLOG.md) for assignments and [progress](PROGRESS.md) for dated evidence.

| Milestone | Completion criteria |
| --- | --- |
| 1. Audit the existing system | Inspect the system manifest, character sheet, actor and item data, combat code and tests. Identify the supported Foundry version. Produce a prioritized backlog of bugs, unfinished features, quality-of-life improvements and later ideas. |
| 2. Finish the sheet and combat loop | A player can run a normal turn from the sheet and map, spend AP on movement and attacks, resolve Dodge, Block or Parry, apply Armor Rating and damage, and see the same result as the GM. |
| 3. Close rules gaps | Obtain rulings on bleeding, burning, unconsciousness and the exhaustion rework. Implement and test each approved rule against its recorded decision. |
| 4. Run the solo beta | Run a tower of traps and enemies at levels 1, 5 and 10 using an Augmenter, a Shinobi, an INT caster and a CHA/FTH support character. Record workarounds and defects so the encounters can be rerun after fixes. |
| 5. Integrate Weavecasting later | Once the base system is stable and the component data and calculator rules are available, build the spell builder using those sources. The final plan aligns Weavecasting with Worlds Beyond AP. Preserve its own health and mana formulas and revisit rules profiles only if a concrete need emerges. |

## Release milestones

| Stage | Evidence |
| --- | --- |
| Alpha | The core sheet and combat systems work in the development world. |
| Beta | Full mock encounters have been run and their results recorded. |
| Release candidate | Major bugs are fixed and documentation is complete. |
| 1.0 | The system is ready for regular campaign sessions. |

Source: *Master Development Plan (Revised)*, November 24, 2026, pp. 4, 8–9 and 13. The final amendments on p. 13 update the earlier AP and testing guidance.

## Current gate: final character-sheet audit

The sheet and the combat features below are implemented. The [desktop audit and combined combat play-through](CHARACTER-SHEET-AUDIT.md) are the next step. Passing tests and earlier GM spot-checks do not sign them off. Pause speculative fixes and optional integrations until the play-through identifies what needs attention.

Implemented scope:

- Stats/identity, generation and level-up points, modifiers and milestone reference, readable rolls/Wonder and editable overrides.
- Resources, bounds/overflow, points/percentage presentation, colors, recovery, short-rest hit dice and long-rest refills.
- Native equipment/catalog, currency, bonuses, consumable benefits/durations, resistance recording, hand-gear rules and combat equip/stow costs.
- Abilities/spell preset, costs/restoration, uses/cooldowns, active Status, forms/triggers, shared loadouts and token transformations.
- Infinite Archive overview and polished tabs, four favorites, optional help, bundled fonts and optimized equipment thumbnails.
- Template/context cleanup, rules regressions, automated PR tests, a no-op schema migration framework and consolidated documentation.

Latest decisions: combat equip/stow costs cover weapons, shields and armor; spells use an Active preset with 11 AP and INT/FTH choice. Equipment changes outside combat remain free. See [equipment](EQUIPMENT.md) and [abilities](ABILITIES-FORMS.md).

Roman's queued token-image optimization was completed through the live Form editor on 2026-11-03: Monstrous now uses the optimized WebP token image. Closing/reopening retained the path. The existing 2×2, scale 1.15 and current 1.25-second transition were preserved. The 105,408-byte image was opened and inspected. Activation/animation is left for the user audit; the PNG and legacy macro remain.

Day/night fade (requested 2026-11-04, outside the gate because it changes no character data): every scene darkness change fades over a world setting, **Day and night fade (seconds)**, default 10 and at most 60. This covers Calendaria time jumps (which otherwise snap for jumps of an hour or more), Foundry's Day/Night buttons and Scene settings edits. 0 hands fades back to Foundry and other modules. Code: `module/darkness-fade-core.mjs` and `module/darkness-fade.mjs`.

## Implemented combat and follow-ups

1. **Combat resolution:** in progress. Targeted attacks and abilities now ask the defender to Dodge, Parry, save or Block and apply damage through Resistance → Armor Rating → Block → Overwhelming Force ([automatic attack resolution](COMBAT.md#resolution)). Immunity (recorded with resistances) stops a hit's damage, and abilities can heal targets or everyone in an area through the same flow ([immunity and healing](COMBAT.md#resolution)).
2. **Movement and reactions:** done. Movement AP, difficult terrain, heavy armor's 10 ft squares and Surge's free movement AP (see [movement AP](COMBAT.md#movement)), and opportunity prompts when a creature leaves an armed character's reach (see [opportunity attacks](COMBAT.md#opportunity)). No standalone React button.
3. **Milestone actions:** first version in place ([milestone actions](SHEET.md#milestone-actions)). Unlocked milestones you use (Titan's Might, Indomitable, Stratagem, Absolute Comprehension, Sixth Sense, Eyes of Truth, Commanding Presence, Miracle) have a Use button and a uses tracker on the Abilities tab; Singularity is declared in the attack dialog. Rules checked against Notion on 2026-11-09. Pushes, statuses, the ally's Stratagem bonus and GM answers stay manual.
4. **Ability areas and map effects:** first version in place ([areas](COMBAT.md#areas)): single target, circle, around you, cone and line, multi-target resolution and built-in Lightning/Fire/Ice/Arcane/Holy/Shadow/Poison/Force effects. Original goal: each ability can set a shape (single target, line, cone or circle) with its size and range, plus a visual preset (lightning, fire, ice and similar) whose color can be changed. Using the ability shows the area and effect on the map and selects the targets inside it, then resolves its attack, save and damage. Cover most basic abilities; unusual ones such as Authority of Law stay manual. Animations can use Sequencer with JB2A when installed, with a plain colored area otherwise.
5. **Conditions:** in progress. Notion's statuses are in the token HUD with their rules, and Bleeding and Burning deal their turn-start damage, start from Bleed weapons and end through healing, Shake It Off and putting out the flames ([conditions](COMBAT.md#conditions)). Death and Dying is in too: Unconscious at 0 Health, Death's Mercy, Bleeding Out, stabilizing, treatment, Trauma and death at the threshold ([death and dying](COMBAT.md#dying)). Exhaustion levels 0–10 now apply attack dice penalties, AP reductions, disadvantage, movement ×2, halved Health, Prone and collapse, with Overexert, Knocked Out and long-rest recovery ([exhaustion](COMBAT.md#exhaustion)). Status-driven weapon/ability attack dice, checks, Dodges, sensory failures and close Paralyzed criticals are now included ([status roll effects](COMBAT.md#status-effects-on-rolls)). The current release is ready for the combined play-through; see [pending rulings](#pending-rulings).
   Incapacitation's AP/reaction limits are included (0.52.0); see [incapacitation](COMBAT.md#incapacitation-and-actions). Prone movement, Stand up, Grappled/Restrained immobilization and Escape checks with Wonder are included in 0.53.0; see [mobility actions](COMBAT.md#prone-standing-and-escaping-a-grapple). Prone/exhaustion default to the larger ×2 penalty, with an explicit setting for multiplication to ×4 pending a ruling. Petrified resistance and immunity to new native Actor status effects are included in 0.54.0; see [Petrified](COMBAT.md#petrified-resistance-and-status-immunity). Unconscious now releases held gear, leaves Prone and wakes positive-Health knockouts on damage (0.55.0); see [Unconscious](COMBAT.md#unconscious-held-gear-and-waking). Explicit source links for Grappled/Frightened/Charmed and linked current-STR Escape checks are included in 0.56.0; see [condition sources](COMBAT.md#condition-sources-and-linked-grapple-checks). Linked Frightened sight-wall roll defaults and square-grid movement checks are included in 0.57.0; see [linked Frightened rules](COMBAT.md#linked-frightened-rules). Linked Charmed target protection and explicit interaction-check advantage are included in 0.58.0; see [linked Charmed rules](COMBAT.md#linked-charmed-rules). Combined opportunity readiness is included in 0.59.0: warnings and delayed prompts respect linked Charmed, incapacitation, current reactions and current melee gear, with a final stale-weapon guard; see [opportunity attacks](COMBAT.md#opportunity). The inactive-encounter tracker refresh guard is included in 0.60.0; see [tracker refreshes](COMBAT.md#tracker-refreshes-across-encounters). Shake It Off condition/exhaustion dice, editable recovery dialog and Wonder/Defy Fate are included in 0.61.0; see [recovery checks](COMBAT.md#shake-it-off-checks). Turn-start damage serialization and actual Health-loss receipts are included in 0.62.0; see [turn-start damage](COMBAT.md#turn-start-damage-receipts). Healing-aware Bleeding cleanup and its opt-out are corrected in 0.63.0; see [healing cleanup](COMBAT.md#healing-and-bleeding-cleanup). Active condition-source lookup is aligned with Status in 0.64.0; see [active sources](COMBAT.md#active-condition-sources). Stabilization state/AP recovery and verified GM receipts are included in 0.65.0; see [stabilization recovery](COMBAT.md#stabilization-recovery). Stabilize’s shared check dice/dialog and Wonder/Defy Fate are included in 0.66.0; see [Stabilize checks](COMBAT.md#stabilize-check-dice-and-wonder). Per-actor death/recovery and Unconscious waking snapshots in native batches are corrected in 0.67.0; see [batch Health snapshots](COMBAT.md#health-snapshots-in-batch-updates). Post-combat treatment verifies retained Health and serializes repeated local use in 0.68.0; see [treatment recovery](COMBAT.md#verified-treatment-recovery). No distance-based grapple-release rule has been inferred. See the remaining work checkpoint below.
6. **Optional visuals/modules:** evaluate compatible effects and supporting modules once the mechanics work. No modules are installed by this sheet task.

## Remaining work checkpoint

The major sheet and combat systems above have implementations. The current sequence is review and validation, not a new feature for every PR; defects found during that review determine the remaining fix count.

1. Complete the desktop audit and combined combat play-through, including an actual player, linked/unlinked token copies and persistence. Keep real character data out of the test encounter.
2. Fix reproducible defects from that audit. The current review already covers the sheet, targeted combat, conditions and recovery through the treatment fix in 0.68.0.
3. Record the four pending rulings below. Keep the existing defaults and manual corrections until the GM decides.
4. Evaluate optional module/visual integration after core mechanics are validated. This is a separate optional phase, not a requirement to keep adding sheet features before testing.

### Pending rulings

The [decisions record](DECISIONS.md#rules-awaiting-reconciliation) holds the outstanding rulings and current defaults. Track the rule-source comparison under WB-007.

Keep manual milestone outcomes and unusual abilities manual unless further automation is requested.

## Optional maintenance requiring a later decision

- GitHub release/manifest installation: retain the current verified-copy workflow until requested.
- Delete stale remote branches only after the user approves a concrete list.
- Real data migrations require an approved schema change, a verified world backup and compatibility tests. The current schema runner does no migration or world-data rewrite.

## Topic guides

[Sheet](SHEET.md) · [Resources](RESOURCES.md) · [Equipment](EQUIPMENT.md) · [Abilities/forms](ABILITIES-FORMS.md) · [Combat](COMBAT.md)

These consolidate the earlier per-PR notes and their detailed regression cases. Version-specific counts and observations in those reference sections are historical; see [progress](PROGRESS.md) for dated results and the desktop audit for sign-off.
