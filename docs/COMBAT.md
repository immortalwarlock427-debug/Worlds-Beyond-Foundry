# Combat

The sheet already supports weapon attack cards, damage previews, Block/Dodge/Parry, Command, reload, potion AP and turn refills. Command spends 5 own AP and offers 2 + CHA modifier (maximum 5); the recipient's AP total includes the grant. Sidebar actors and unlinked token copies are distinct recipients.

Attacks, abilities and areas resolve automatically (below), token movement spends AP in combat, and leaving an enemy's reach offers an opportunity attack. Further milestone automation and modules are still to come. See [roadmap](ROADMAP.md).

For current targeted attacks and healing, start with [automatic attack resolution](#resolution). The standalone sheet reactions and manual attack-card sections describe the fallback for table rulings, untargeted rolls or disabled automation. Historical validation notes are labeled by release; use the [desktop audit and combat play-through](CHARACTER-SHEET-AUDIT.md) for the current release.


## Verified treatment recovery

Version 0.68.0 runs post-combat treatment on the character's local action queue and rechecks that they are still down, stabilized and outside a started encounter. Repeated local clicks cannot heal/post twice or treat a character who recovered while waiting. The native Health update must succeed and retain 1 Health before the treatment card announces recovery; cancelled, ignored or differently adjusted writes report a correction message instead.

Treatment retains its existing meaning: confirm that 10 minutes of post-combat care happened, then restore 1 Health. It does not advance world time, start a real-time timer, cost AP or replace normal healing. Native Trauma, waking and other Health hooks still run. If Health succeeds but the card cannot post, the error explicitly says recovery was retained; Health is not rolled back independently of its status consequences. This is local serialization, not a cross-client transaction or universal consequence rollback. Rules: [Notion: Death and Dying](https://www.notion.so/707a548ff2354d0ba02e7979ca9bda1c). Regression: `tests/treatment.test.mjs`. Native checks and limits are recorded in the PR.

## Health snapshots in batch updates

Version 0.67.0 keeps death/recovery and Unconscious waking snapshots separate by actor UUID in native batch updates. Previously, the last character's pre-update Health and sleeper effects could be reused for another character: a real recovery could miss Trauma or waking, an already-down character could receive another knockout's exhaustion, or an AP-only edit could count as someone else's recovery. Each character now uses its own pre-update Health, damage and Unconscious source IDs. Unlinked token copies stay distinct even when they share a base actor ID. Reused options clear only the edited character's stale entries; unrelated/invalid Health edits do not run the recovery pipeline.

No character fields, rules, costs or interface change. Death's Mercy, correction flags, explicit Trauma edits and the independent death/exhaustion/waking opt-outs retain their existing behavior. This does not serialize all Health updates across clients, add a global transaction lock, change maximum-only Health behavior or provide rollback for every death/status consequence. Rules: [Notion: Death and Dying](https://www.notion.so/707a548ff2354d0ba02e7979ca9bda1c). Regression: `tests/death-health-snapshots.test.mjs` exercises the registered hooks, both batch orders, duplicate effect IDs, serialized options, opt-outs, corrections and cancelled updates. Native validation and limits are recorded in the PR.

## Stabilize check dice and Wonder

Version 0.66.0 makes Stabilize an ordinary INT check with the shared readable roll card. The Overview and Bleeding Out card open a compact Normal/Advantage/Disadvantage dialog. Defaults reflect the helper’s Poisoned, linked Frightened sight and exhaustion; fear visibility and dice remain editable, with the existing independent world opt-outs. Cancel is free. DC 12 and the fixed 5-AP combat cost are unchanged; initial success/failure and compensation retain 0.65.0 behavior.

Stabilize cards now support Wonder: each result can spend Wonder once and its new reroll can spend again. It retains the original dice, INT modifier, patient UUID and chat audience; AP is not charged again. FTH 21 Defy Fate declares success without another die roll. A successful Wonder result publishes the existing pending stabilization receipt and the active GM applies/acknowledges it, including when the helper owns the patient. Without an active GM it remains pending for later GM/manual application. Missing or currently recovered targets are not falsely acknowledged. This does not reverse a stabilization already applied by a prior successful result.

The GM receipt hook runs independently of the helper’s Wonder action queue, preserving the established target/helper lock order. A failed Wonder post refunds Wonder and does not post a stabilization result; the original attempt’s AP stays spent. No schema change, new sensory requirement, automatic interaction advantage, Indomitable or treatment change. Rules checked against [Notion: Death and Dying](https://www.notion.so/707a548ff2354d0ba02e7979ca9bda1c) and [Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38). Regressions are in `tests/stabilization-recovery.test.mjs`; native checks and limits are recorded in the PR.

## Stabilization recovery

Version 0.65.0 makes Stabilize’s target flag part of its existing compensated action. If the owned target update is cancelled/not retained, or the result card cannot post, stabilization and the helper’s own/Command AP return to their previous state. A target that was already stabilized keeps that state. The target must still be at 0 Health or below when the queued check starts and after rolling, before payment. Successful and failed attempts retain the existing d20 + INT, DC 12 and fixed 5-AP combat cost; outside-combat use remains free.

For an unowned target, the published result reports check success without claiming the target was already updated. The active GM acknowledges the receipt only after the native target update and receipt save succeed. A failed receipt save restores a newly changed target, leaving the receipt pending for a retry/manual correction; already-applied receipts and duplicate local deliveries are ignored. Missing/recovered targets report an error rather than a false acknowledgement. A separate per-target stabilization queue serializes attempts; helper AP uses its existing actor queue. These are local queues, not a cross-client transaction lock.

No schema or gameplay-rule change. Failed compensation is reported for manual correction; remote results remain legitimate spent attempts while GM delivery is pending. This step does not add Wonder or condition dice to Stabilize, change Indomitable/treatment, resurrect dead targets or rewrite old receipts. Regression: `tests/stabilization-recovery.test.mjs`. Rules checked against [Notion: Death and Dying](https://www.notion.so/707a548ff2354d0ba02e7979ca9bda1c). Native checks and limits are recorded in the PR.

## Active condition sources

Version 0.64.0 aligns the condition-action/source lookup with Status: disabled, suppressed, expired and explicitly inactive native Actor effects are excluded. An inactive earlier Bleeding/Burning record can no longer supply its old source level instead of a later active source. Stand up, Escape, recovery/Wonder outcomes and active condition removal leave inactive records intact, preserving unrelated composite statuses. Manual effect editing/deletion remains available through Foundry; no inactive records are automatically deleted or migrated.

This uses v14 ActiveEffect activity/suppression and expiration state, matching the existing Status projection. It does not change timing, source-level fallback, dice, costs, the non-stacking rule or the choice among multiple genuinely active sources. If no active source supplies a recorded level, the existing own-level fallback remains. Regression: `tests/active-conditions.test.mjs`, including pre-fix failures for lookup, source level and removal. Native validation and limits are recorded in the PR.

## Healing and Bleeding cleanup

Version 0.63.0 makes healing’s Bleeding cleanup honor **Automate Bleeding and Burning**, both when the update begins and when queued cleanup runs. It requires an explicit reduction in damage taken **and an actual increase in prepared Health**. Reducing damage taken while lowering the maximum enough to keep Health unchanged (or lower) no longer counts as healing. Increasing the maximum alone, ordinary damage, unrelated edits and correction/Undo updates remain outside this automation.

The native pre-update hook records each character’s prior Health and active Bleeding effect IDs separately, including in shared batch options. Only the initiating client queues cleanup on that actor. The queued removal targets those recorded IDs, so Bleeding added after the healing began survives. Composite effects keep their other statuses; disabled/suppressed sources remain intact. Manual End and all existing healing actions remain available. No stored data/schema migration or gameplay-rule change. Existing failed native effect removals still report an error for manual correction.

Rules: [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38), “Any healing … ends it.” Regression: `tests/bleeding-healing.test.mjs` exercises the actual registered pre/post hooks, including opt-outs, shared options, corrected/non-healing updates, replacement effects and error reporting. Native checks and limits are recorded in the PR.

## Turn-start damage receipts

Version 0.62.0 serializes Bleeding/Burning, Bleeding Out and their Undo operations on the affected actor’s local action queue. Their simultaneous turn hooks no longer overwrite one another’s Health changes. Separate actors keep separate queues; unlinked token actors use their own UUID. Bleeding Out rechecks its eligibility when the queued operation starts, so completed stabilization/healing/death is respected.

New condition cards record the **actual retained Health loss**, including Death’s Mercy, rather than the damage requested before native hooks. The dice still show the roll, resistance/immunity still apply first, and an adjustment note explains a reduced Health loss. Undo reverses the recorded amount once. A cancelled native Health update posts no false damage card; a failed Undo receipt save restores the pre-Undo Health so the operation can be retried safely. Existing manual Health corrections and automation settings remain available.

This fixes bookkeeping without changing damage dice, Mercy rounding, thresholds, resistance, AP or the turn’s eligibility rules. It does not rewrite old chat receipts, add a global transaction lock across clients, deduplicate all possible turn deliveries or serialize unrelated strike/healing modules. A failed damage-card post after a successful Health change still needs manual correction; automatic compensation of death/status side effects is outside this change. Regression: `tests/turn-damage.test.mjs`, including reproductions of the previous lost-update and Mercy receipt defects. Rules checked against [Notion: Death and Dying](https://www.notion.so/707a548ff2354d0ba02e7979ca9bda1c) and [Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38). Native checks and limits are recorded in the PR.

## Shake It Off checks

Version 0.61.0 brings **Shake it off** (Status and Bleeding tick cards) into the shared VIT check flow: DC 12, 5 AP lowered by VIT in combat, free outside combat. The compact dialog defaults from Poisoned, linked Frightened sight and exhaustion, with editable Normal/Advantage/Disadvantage and fear visibility. Existing world automation opt-outs remain independent. Incapacitation prevents this deliberate recovery action even outside combat; End remains a manual correction.

The readable check card supports Wonder and FTH 21 Defy Fate without paying AP again. Rerolls retain the original dice/modifier, audience and selected Bleeding effect IDs, so an old card cannot remove newly applied Bleeding. The result labels the check outcome rather than promising that a later replacement condition was removed. A failed attempt still pays its original AP. Put out remains a fixed 5-AP action without a check; this step does not infer DCs for other lingering effects.

Condition removal shares the existing Stand up/Escape compensation helper: composite effects retain their other statuses, partial deletions restore snapshots, and failed initial card posts restore removed conditions and AP. A Wonder card is committed before applying its outcome; if status removal then fails it warns for manual correction, preserving the posted result and its single-use receipt.

Rules checked against [Notion: Vitality](https://www.notion.so/351c72092efb813e9ab9c1193bdcbb47) and [Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38); the website’s current status UI remains a descriptive reference. Regression: `tests/condition-recovery.test.mjs` plus existing movement/Wonder tests. Native checks and limitations are recorded in the PR.

## Tracker refreshes across encounters

Version 0.60.0 guards a Foundry 14.365 post-render edge case: an `updateCombat` batch for another encounter can omit the tracker’s viewed encounter, causing the native turn-scroll branch to test `turn` in `undefined`. The existing Worlds Beyond tracker subclass passes that post-render call as an ordinary refresh. The tracker still renders through Foundry; displayed-encounter turn updates and mixed batches containing it retain native scrolling. Original render options/data remain intact for other hooks. Empty update arrays and no viewed encounter are covered, and unrelated rendering errors still propagate.

This changes no turns, resources, encounter selection, portraits, gameplay rules, schemas or stored documents. It does not patch Foundry binaries or install a module. Source/API checked against installed 14.365 and the [v14 CombatTracker documentation](https://foundryvtt.com/api/v14/classes/foundry.applications.sidebar.tabs.CombatTracker.html). Implementation: `module/character-combatant.mjs`; regression: `tests/combat-tracker-render.test.mjs`. Live checks and limits are recorded in the PR.

## Contents

- [Automatic attack resolution](#resolution)
- [Ability areas, multiple targets and map effects](#areas)
- [Status conditions, Bleeding and Burning](#conditions)
- [Death and dying](#dying)
- [Exhaustion](#exhaustion)
- [Movement AP](#movement)
- [Opportunity attacks](#opportunity)
- [Sides, collision and attack range](#positioning)
- [Weapon attacks and damage](#attacks)
- [Block reaction](#block)
- [Dodge reaction](#dodge)
- [Parry reaction](#parry)
- [Defend from weapon attack cards](#linked-defenses)
- [Token attacks and hand equipment](#token-attacks)
- [Command recipients and AP](#command-delivery)
- [Start-of-turn resources](#turn-refills)
- [Review of the inventory, catalog and attack additions](#action-review)


<a id="resolution"></a>
## Automatic attack resolution

Requested by the user on 2026-11-06. Follows Notion Defenses → Order of a Hit.

### Flow

1. With your character's token selected, Alt-click the target. Choose a weapon in hand or an ability whose **Targeting** is set, then the dice (normal, advantage, disadvantage). Weapon attacks keep their existing dialog and AP cost; abilities pay their costs through Use.
2. A hit (or a save ability) opens a popup for whoever answers for the target: the player assigned to that character, another owning player, or the GM. Weapon and attack-roll hits offer **Dodge**, **Parry** (DEX 21, armed, unused this round) and **Let it hit**. Save abilities offer the ability's save, or a save with the defender's choice of stat. A failed Dodge reopens the popup with what's left.
3. The GM's client rolls damage, applies a half-damage save, Resistance and Armor Rating, then asks the defender whether to **Block** what gets through.
4. Block is subtracted, Overwhelming Force raises the result back to half the rolled damage (weapons only, never through a Dodge), and the target's Health drops. A result card reports the outcome; the GM can **Undo** or **Apply** it from that card.

After a failed Dodge, Parry or save, the popup offers **Wonder** while uses remain: a reroll, or at FTH 21 **Defy Fate** to succeed. Each new result may use Wonder again; this reuses the sheet's Wonder action and its once-per-result rule.

Options with nothing to choose (no reactions in combat, no damage past Armor Rating) are skipped. Outside combat reactions aren't spent, so every defense stays available. The attack card shows who is being waited on; its owner can reopen the popup with **Respond**, and the GM can **Let it hit**, **Skip Block** or **Resolve by hand**, which brings back the manual damage and defense buttons.

### Immunity

Record immunities with **Resistances & immunities → Edit** on the Details tab (the same editor as resistances). A hit of a type the target is immune to deals no damage, Overwhelming Force included (Notion Defenses). A weapon hit on an immune target skips the defense popup and posts "X is immune to Y". Ability hits still ask, since the ability may do more than damage; the result card then shows the rolled damage and "immune".

### Healing

Set an ability's **Targeting** to **Heal the target**. **Healing** takes a formula like Damage (`2d8 + fth`) and the Area settings work the same way, so a circle can heal everyone ticked inside it. Using it pays the ability's costs, rolls once and posts a card. The active GM's client heals every target by that amount, up to full Health and up from below 0. The card then lists who healed how much. The GM gets **Undo healing** (puts the amount back on top of any damage taken since) and **Apply healing**. With **Automatic attack resolution** or **Apply damage automatically** off, the card waits for the GM's **Apply healing**. With Bleeding automation enabled, actual healing [ends Bleeding](#healing-and-bleeding-cleanup). Recovery from 0 Health or below follows the [death and dying](#dying) rules.

### Settings and opt-outs

- **Automatic attack resolution** (world setting, on): off restores the manual attack card buttons.
- **Apply damage automatically** (world setting, on): off leaves Health alone and puts an **Apply** button on the result card.
- Automation needs a connected GM, because only the GM's client can change every combatant's Health. Without one, attacks use the manual buttons.

### Ability targeting

The ability editor's **Targeting** section sets: attack roll vs Natural Evasion or a target save; the stat used (blank uses the AP discount stat); the save stat or the target's choice; the DC (blank is 12 + the stat's modifier, per Notion Stats); no damage or half damage on a successful save; a damage formula where a stat's short or full name adds its modifier (`2d8 + str`, `1d10 + Intelligence`) and `mod` means the chosen stat; and a damage type. Ability attacks crit on a natural 20 and add the dice maximum, like weapons.

### Rule choices to confirm

- Weapon attacks don't offer a stat save. Notion defends against them with Natural Evasion and reactions; a free save would make Dodge pointless.
- Resistance to a multi-type weapon (Mace: Bludgeoning, Piercing) needs every listed type resisted.
- Immunity to a multi-type weapon needs every listed type, like Resistance.
- Areas, multiple targets and map effects are implemented; see [area abilities](#areas).

### Code

`module/strike-core.mjs` holds the rules (tested in `tests/strike-core.test.mjs`). `module/strike.mjs` runs exchanges on the active GM's client, stores progress on the attack card's `flags.worlds-beyond.strike`, and talks to the defender's client over the system socket (tested in `tests/strike.test.mjs`). `module/ability-strikes.mjs` uses a targeted ability; `module/strike-settings.mjs` registers the two settings.

<a id="conditions"></a>
## Status conditions, Bleeding and Burning

Roadmap step 5, first part (2026-11-09). Follows Notion Status Effects Explained and Vitality (Shake It Off).

- **Token HUD:** Notion's 16 statuses use Notion's names and rules (the HUD sorts every status alphabetically): Bleeding, Blinded, Burning, Charmed, Deafened, Frightened, Grappled, Incapacitated, Invisible, Paralyzed, Petrified, Poisoned, Prone, Restrained, Stunned and Unconscious. They reuse Foundry's ids where Foundry has the status (`fear` is Frightened, `restrain` Restrained, `stun` Stunned, `paralysis` Paralyzed), so statuses already on tokens carry over. Foundry's other statuses (Dead, Degenerating and the rest) stay available.
- **Status tab:** a status shows its Notion rule. **End** removes it, like clicking it off in the token HUD.
- **Bleeding and Burning at the start of the turn:** when a creature's turn starts, the active GM's client rolls 1d4 (Bleeding) or 1d6 fire (Burning), plus a die at each of levels 5, 10, 15 and 20 of the creature that caused it. Armor Rating doesn't reduce it. Burning counts as Fire, so Fire resistance halves it and Fire immunity stops it. Health drops and a card shows the roll; the GM can **Undo** it from the card.
- **Source level:** a Bleed weapon records its wielder's level. A status added from the token HUD has no source, so it uses the creature's own level and the card says so.
- **Bleed signature:** with automatic resolution, a weapon with Bleed starts Bleeding when its hit deals damage. A fully blocked hit doesn't cut in, so it doesn't. Bleeding doesn't stack.
- **Ending them:** any healing ends Bleeding (healing abilities, potions, rests, raising Health by hand). **Shake it off** (Status tab or the tick card) rolls d20 + VIT modifier against DC 12 and costs 5 AP lowered by VIT in combat. **Put out** ends Burning for 5 AP in combat. Entering water ends Burning too; remove it by hand.
- **Opt-out:** world setting **Automate Bleeding and Burning** (on). Off: no turn-start damage, Bleed weapons don't start Bleeding and healing doesn't end it.
- Undoing a damage result or a tick doesn't count as healing.

Status roll effects are now applied to weapon and single-target ability attacks, ability checks and Dodges (0.51.0). See below. Death/dying and exhaustion have their own sections. Code: `module/conditions-core.mjs` (tests in `tests/conditions-core.test.mjs`) and `module/conditions.mjs`.

### Status effects on rolls

Checked against [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38) on 2026-11-09. Statuses select dice by default and list their reasons in the dialog and resulting card. Select Normal/Advantage/Disadvantage for a correction, or disable **Automate status roll effects** in world settings. This setting is independent of Bleeding/Burning and exhaustion.

- Blinded, Poisoned, Restrained and Prone attackers have disadvantage. Unconscious includes Prone for these roll rules. Invisible attackers have advantage.
- Attacks against Blinded, Restrained, Paralyzed, Stunned and Unconscious targets have advantage; Invisible targets impose disadvantage. A Prone target gives melee advantage and ranged/thrown disadvantage. These rules also apply to attack abilities; their dialog has an explicit **Attack delivery** choice (Ranged by default, or Melee). Areas and save abilities have no attack roll.
- Paralyzed targets within a measured 5 ft turn a hit into a critical, including ranged/ability attacks. The dialog's checked option can be switched off. Misses remain misses. Unknown distance does not invent a close critical; hex-grid distance remains manual.
- Poisoned affects ability checks, not ordinary saves. Frightened affects attacks/checks while its source is in sight: **Fear source in sight** defaults from linked sources and native sight-wall checks when possible, and stays editable for a ruling. Unknown sources retain the checked manual default; see [linked Frightened rules](#linked-frightened-rules).
- Blinded/Restrained affect Dodges, including automatic-resolution Dodge rolls. They do not impose an invented Parry or ordinary-save penalty. Existing exhaustion and heavy-armor rules still apply.
- A Blinded character's check only auto-fails when **This check requires sight** is checked; likewise Deafened and hearing. These boxes default off. A marked failure posts a card without rolling dice or spending resources. They do not affect saves. Untick for a correction; automatic failures have no Wonder roll to reroll.

**Provisional combination rule:** one or more advantage sources and one or more disadvantage sources default to Normal, regardless of counts. Both sets of reasons remain visible. The fetched Notion pages do not specify cancellation, so this needs a GM ruling. This means ranged attacks against an Unconscious target currently combine its advantage with its inherited Prone disadvantage. No source count adds extra d20s.

Not automated in this roll pass: charm-source targeting/social advantage and source-aware fear movement/visibility. These remain separate steps; the token HUD's extra Foundry statuses are preserved. Incapacitation, mobility actions, Petrified and Unconscious are covered below.

Rules: `module/condition-rolls-core.mjs`. Foundry adapter, default-on setting and situational controls: `module/condition-rolls.mjs`. No actor/item schema change or migration.

### Incapacitation and actions

Version 0.52.0 follows [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38): **Incapacitated** can't spend AP or take reactions. **Paralyzed, Petrified, Stunned and Unconscious** include that restriction, even when only their own status icon is present. It does not empty the character's AP/reaction pools or change their maxima.

- Paid attacks, ability/form use, consumables, reloads, equipment changes, Command, treatment and other actions using the shared AP payment stop before spending. A rejected paid attack does not roll or consume ammunition. Rejected abilities do not activate bonuses, uses or cooldowns.
- Block, Dodge, Parry, Reaction abilities in combat and paid opportunity attacks cannot spend a reaction. Automatic attack resolution omits defensive reactions, including outside combat; ordinary saves remain available. Incapacitated creatures do not generate opportunity prompts or provoking warnings. An already-open action rechecks before spending.
- On the character's own combat turn, movement cannot buy more feet with ordinary, Command or Surge AP. Already-paid movement feet remain available because they spend no new AP. Off-turn/free movement, GM Displace, form transformations and undo/refunds retain their existing correction behavior. This is an AP rule, not the separate Grappled/Restrained movement rule.
- For a ruling, disable **Automate incapacitation** in world settings (default on). This is independent of status roll effects, Bleeding/Burning and exhaustion. Manual sheet corrections, ending an active ability/form and explicit unspent practice rolls remain available. Outside combat, the existing free sheet actions remain free; a Reaction ability used as an out-of-combat practice use retains its existing behavior.

This applies the written AP/reaction restriction; it does not invent a ban on all zero-cost abilities, saves, healing received or automatic resource recovery. Rules: `module/condition-actions-core.mjs`; adapter and setting: `module/condition-actions.mjs`. No actor/item schema changes or migration.

### Condition sources and linked grapple checks

Version 0.56.0 adds **Source** on native Actor Grappled, Frightened and Charmed entries in Status. Choose an accessible character or a specific visible token on the current scene; choosing a token retains its exact synthetic actor instead of guessing among copies. Composite effects can link each relevant condition separately. Clearing a link returns it to manual tracking without ending the condition, changing its bonuses or editing its origin. Saved UUID/name metadata does not rewrite existing actors or infer a source from the current target.

**Escape** defaults to the linked grappler's current STR modifier when its actor is observable. The resulting DC is 12 + that modifier. Uncheck the source option to use a manual modifier for a ruling. A missing/unreadable token or unknown STR requires manual input, and a source changed while the dialog was open must be reselected before spending AP. Exact-token links never fall back to a different token or its world actor. Existing five-AP combat cost, failure payment, STR/DEX selection and Wonder behavior remain.

The DC and source identity are recorded on each check. Wonder uses that rolled DC and cannot remove a replacement source on the same effect record. Escape and End affect the selected source, preserving other grapples and composite statuses. Legacy cards without source snapshots retain their existing behavior. Source labels store the chosen name; the UUID determines identity. Only native Actor effects are editable here, not transferred Item definitions.

Source links support the Frightened and Charmed rules below. Distance-based grapple release remains manual. Explicit per-check STR overrides remain available. Rules checked against [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38), 2026-11-10. No actor/item schema changes or migration. Metadata/projection: `module/condition-sources-core.mjs`; editor/resolution: `module/condition-sources.mjs`.

### Linked Charmed rules

Version 0.58.0 follows [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38), checked 2026-11-10. **Automate linked Charmed rules** defaults on. Native Charmed effects use their explicit source links; an unassigned, unavailable or deleted source remains manual. Multiple active sources protect each linked charmer. Disabled, suppressed and expired effects do not count. Token links resolve the exact synthetic actor and never fall back to a world actor when the token is gone. Linked copies share one actor/creature; unrelated unlinked copies do not.

- **Harmful targets:** weapon/opportunity attacks and targeted attack/save abilities reject the linked charmer before rolls, AP, reactions, shots or ability Use costs. Area confirmation leaves that charmer unticked with a compact explanation. Re-ticking it without a ruling rejects the entire action before Use, rather than silently paying for a different target set. Other targets and targeted healing remain allowed. Existing attack/save targeting modes are treated as harmful; **Ignore Charmed targeting (GM ruling)** permits exceptions and is recorded on the card. The independent world setting disables these checks for manual play. Clearing a source link does not end Charmed.
- **Interaction checks:** open a stat roll's optional **Interaction check** disclosure, tick the intent checkbox and choose the creature. The current map target is preselected when accessible. Any stat may be used; neither Charisma nor having something targeted alone implies an interaction roll. If the chosen creature has a live Charmed link to the roller, advantage is selected with a reason. This is a check-only interpretation of interaction rolls; saves, attacks, defenses and unrelated checks gain no blanket advantage. Dice remain editable, and existing advantage/disadvantage cancellation still applies. Turning off either linked Charmed automation or status-roll automation removes this default.
- The check card records the interaction target and reason. Wonder keeps the original dice, target context and audience if the charm later ends. It does not re-evaluate an earlier roll using a changed relationship.

Scope: these are the system's native targeted action paths. Narrative harmful effects, arbitrary macros, custom abilities with **No target**, ground hazards and already-issued damage cards remain manual; this does not invent an intent detector or retroactively cancel an attack after its costs were paid. There is no schema change, migration or source backfill. Adapter: `module/charmed.mjs`; check advantage projection: `module/condition-rolls-core.mjs`. Regression coverage includes exact-token/deleted-source identity, active-source lifecycle, whole-target-set preflight, resource preservation, healing, overrides, interaction intent, UI defaults and Wonder. Live checks and limits are recorded in the PR.

### Linked Frightened rules

Version 0.57.0 uses explicit Frightened source links. Notion distinguishes disadvantage while the source is in line of sight from the unconditional restriction against willingly moving closer. **Automate linked Frightened rules** defaults on; disable it for manual rulings. It does not disable the separate status-roll setting or erase links.

- **Attack/check default:** the actor's exact synthetic token, one controlled linked copy, or its only linked copy on the viewed scene checks each source's native visibility test points through `Token#checkCollision` with `type: "sight"`, `mode: "any"`. Any clear point counts as line of sight. All active sources must be known and occluded to turn the fear checkbox off. Missing/deleted/off-scene/ambiguous sources keep the existing checked manual default. Multiple copies are not guessed.
- This is geometric sight-wall line of sight, **not** a lighting/detection/senses simulation. Darkness, vision cones and unusual senses remain per-roll rulings; Blinded observers, Invisible sources, hidden tokens, different levels/elevations or unavailable collision geometry remain manual. The editable **Fear source in sight** checkbox wins over the default. Saves do not gain fear disadvantage. The same default reaches stat checks, grapple Escape, weapon attacks and ability attacks.
- **Movement:** on a square grid at the same level/elevation, movement toward each known source is checked before opportunity prompts or AP/Command AP spending. The distance uses the existing square-grid footprint/reach metric; each segment, including any closer point between waypoints, is checked. Moving away or at equal distance remains allowed. A voluntary teleport checks its destination only. The restriction applies outside combat and behind sight-blocking walls too.
- GM **Displace**, undo, paste, form transformations and explicit correction operations bypass the fear movement restriction. The world setting is the opt-out for other rulings. Hex/gridless movement, elevation changes and unresolved source tokens stay manual. The ruler can still show an AP quote before a forbidden route is rejected; no movement payment is made on rejection.

No inferred names/origins, source-flag rewrites, schema changes or migration. Rules: `module/frightened-core.mjs`; Foundry adapter: `module/frightened.mjs`. Native API checked against the installed v14.365 source and [v14 collision documentation](https://foundryvtt.com/api/v14/classes/foundry.canvas.geometry.PointSourcePolygon.html). Automated tests cover path interiors, multiple sources, unresolved geometry, dice defaults/overrides and rejection before resource writes. Live checks and their limitations are recorded in the PR.

### Unconscious: held gear and waking

Version 0.55.0 follows [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38), checked 2026-11-10. New native Actor Unconscious applications, including HUD statuses and zero-Health knockouts, release held weapons and shields without AP and add Prone. Strapped weapons, worn armor/accessories and stowed gear remain. Changing a name or adding another source while already Unconscious does not repeatedly drop gear; manually restoring equipment stays possible. Reactivating a disabled/expired source is a fresh application.

Dropped gear is marked unequipped and its bonuses stop normally. The Item records, quantities and ownership remain on the sheet. Ground placement, retrieval and deciding when to re-equip are manual; the inventory is not a ground-loot simulation. Waking never automatically re-equips items or stands the character up. Use Stand up or End Prone as appropriate.

The native effect records whether it began while Health was positive (`other`) or at zero/below (`health`). Actual automated damage wakes positive-Health non-damage knockouts. Fully prevented/zero damage and manual damage corrections do not. Healing wakes Unconscious at positive Health, including a sleeper who was already above zero. If a hit takes a sleeper to zero, its source becomes Health-dependent and stays Unconscious; the existing knockout/Trauma rules still apply once. Existing unmarked effects conservatively use Health at the event, without a migration. Effects newly applied after the hit's snapshot are not erased by that hit. Ending a condition removes only that status from composite effects, preserving their other conditions/bonuses.

**Automate Unconscious gear and waking** defaults on, independent of the death/exhaustion settings. Turn it off for manual rulings; existing death automation still manages zero-Health Unconscious/recovery. Explicit status-effect rollback corrections do not drop gear; Health corrections do not count as waking hits. The death module still enforces its separate zero-Health invariant. This does not backfill Prone or drop equipment merely on world load, and Item-transferred status definitions are outside the Actor-status hooks. Rules: `module/unconscious-core.mjs`; adapter: `module/unconscious.mjs`. No actor/item schema changes or migration.

### Petrified resistance and status immunity

Version 0.54.0 follows [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38), checked 2026-11-10. While Petrified is active:

- Automated strikes and existing Bleeding/Burning ticks halve damage once, rounded down, including custom or untyped damage. This is the normal Resistance step before Armor Rating and Block; a recorded resistance does not halve it a second time. Damage immunity and Overwhelming Force keep their existing rules. Recorded resistance lists are not changed. Fixed Bleeding Out Health loss and manual Health edits remain unchanged.
- New native Actor status effects are rejected, including HUD applications, Bleed and reactivating disabled/expired effects. Existing active conditions continue and can be edited or removed. Adding a new status to an existing composite effect rejects the whole update; its definition is not stripped. Disabled definitions, Item effect definitions and bonus-only effects remain editable. Automatic activation of Item-granted status effects is not implemented by this pass.
- Stone does not prevent death. Health bookkeeping and the native Dead/defeated marker continue. If Petrified prevented a new Unconscious marker at 0 Health, ending the last Petrified source restores it without another knockout, Exhaustion level or Trauma gain.

**Automate Petrified** defaults on and can be disabled in world settings for rulings. It is independent of incapacitation, mobility and roll automation. Explicit transactional rollback corrections may restore pre-existing statuses. The written transformation of worn non-magical objects is descriptive: this step does not replace their art or delete/change equipment. Rules: `module/petrified-core.mjs`; hooks and damage projection: `module/petrified.mjs`. No actor/item schema changes or migration.

### Prone, standing and escaping a grapple

Version 0.53.0 follows [Notion: Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38). The Status tab keeps **End** as a free manual correction and adds compact **Stand up** and **Escape** actions alongside the relevant conditions.

- **Prone:** own-turn movement costs twice the AP, including when using Surge/Command and banked movement feet. Heavy armor and difficult terrain still contribute their normal costs. Unconscious includes Prone, while the separate incapacitation rule usually prevents spending any movement AP.
- **Combination awaiting a ruling:** Notion doesn't specify whether Prone ×2 and exhaustion ×2 multiply. The new world setting **Multiply Prone and exhaustion movement penalties** defaults off: use the larger penalty, ×2. Turn it on for ×4. Heavy armor/terrain are applied before this multiplier. This is an explicit provisional choice, not a newly asserted Notion rule.
- **Grappled/Restrained:** ordinary token translations stop, including outside combat or when movement AP charging is off. Already-bought movement feet cannot bypass them. GM Displace, teleport segments, undo, paste and form transformations remain available. Rotation/size-only changes don't count as translation. A mixed route still cannot walk an ordinary segment while immobilized just because another segment teleports.
- **Stand up:** ends Prone and spends a fixed 5 AP in combat, using eligible Command AP first; Surge cannot pay for standing. Outside combat AP isn't charged. Exhaustion 9+ asks you to confirm assistance before standing. Incapacitation prevents this deliberate action; use End or the relevant world opt-out for a ruling.
- **Escape:** choose STR or DEX, then enter the grappler's STR **modifier**. The field is required and intentionally blank: a HUD-applied grapple doesn't identify a source, so the system does not guess an enemy or reveal hidden stats. Meet or beat DC **12 + that modifier**. Each attempt costs a fixed 5 AP in combat, even on failure; outside combat AP isn't charged. Poisoned/Frightened/exhaustion check defaults apply and dice remain editable. Restrained has no universal escape check in the supplied rules and is not removed by Escape grapple.
- **Multiple grapples:** use the Escape button on the specific Status row. It ends that native effect's Grappled status, leaving other grapples and other statuses in a composite effect active. A direct call without a selected effect refuses to guess between multiple grapples.
- **Wonder:** a failed Escape is a normal non-attack check. Its reroll or Defy Fate can end the same original grapple without paying AP again. A new/different grapple is not removed by an old card. If a successful Wonder result cannot remove its condition, it warns to correct Status manually; the valid posted roll/Wonder spend remains.
- **Rollback:** failed posting restores AP and ended native condition effects; partial deletion restores missing snapshots. Composite native effects retain their other statuses. Changes from item-provided conditions should be ended at their source; the buttons do not remove item definitions.

**Automate condition movement** defaults on, independent of movement AP charging, incapacitation, exhaustion and roll-effect settings. Turn it off to handle Prone/immobilization manually. Explicit Stand up/Escape buttons still perform their named actions; End remains the manual alternative. Rules and adapters: `module/condition-movement-core.mjs`, `module/condition-movement.mjs`. No actor/item schema changes or migration. Source-aware grapples/fear/charm and automatic distance-based grapple release are deferred.

<a id="dying"></a>
## Death and dying

Roadmap step 5, second part (2026-11-09). Follows Notion Death and Dying.

- **Death Threshold:** level + current VIT, 5 lower for each Trauma. A character dies at the negative of it (level 5, VIT 21: dies at −26). With a threshold of 0 or less, any Health below 0 kills. Details → **Death & dying** shows it, with **Trauma** and **Stabilized** fields to correct.
- **Death's Mercy:** a hit that takes a character from 0 or above into the negative can't take them further below 0 than half their Death Threshold. Once below 0, damage hits in full. It applies to damage the system deals (attack results, Apply, Bleeding/Burning and Bleeding Out ticks). Health typed on the sheet stays as typed. The attack result card says when Mercy stopped part of a hit.
- **Unconscious:** at 0 Health or below the character gets the Unconscious status. It comes off when Health rises to 1 or more.
- **Bleeding Out:** at the start of their turn, a character at 0 or below who isn't stabilized loses 4 Health, with no Armor Rating or resistance. A card shows it with **Stabilize** and the GM's **Undo**.
- **Stabilize:** another creature spends 5 AP in combat and rolls d20 + its INT modifier against DC 12. Select that creature's token, then press **Stabilize** on the card or on the dying character's Overview. On a success they stop bleeding out and stay unconscious until healed. The GM's client applies it when a player stabilizes someone else's character. Indomitable's **Stabilize** roll (VIT 21) stabilizes yourself on a success.
- **Treat:** out of combat, a stabilized character can be treated for 10 minutes and brought back to 1 Health (Overview button).
- **Trauma:** each time a character at 0 or below recovers to 1 or more, Trauma goes up by 1. Undoing a damage result doesn't count. A long rest sets it back to 0 and clears Stabilized.
- **Death:** at the threshold the character gets the Dead status, and their combatants are marked defeated.
- **Opt-out:** world setting **Automate death and dying** (on).

Not automated yet: "taking damage wakes a creature knocked out by something else". Code: `module/death-core.mjs` (tests in `tests/death-core.test.mjs`) and `module/death.mjs`.

<a id="exhaustion"></a>
## Exhaustion

Roadmap step 5, third part, version 0.50.0. Checked against [Notion: Exhaustion Effects Explained](https://www.notion.so/351c72092efb81179300c9b271b8960f) on 2026-11-09. The Overview strip links to the editable 0–10 level in Details; hover the strip for current effects. Changes are included in the existing DM activity log.

| Level | Added effect |
| --- | --- |
| 1 | Subtract 1d4 from weapon and ability attack rolls. |
| 2 | 2 fewer AP per turn (reduces computed maximum and refill). |
| 3 | Ability checks default to Disadvantage. |
| 4 | Movement costs ×2, including banked movement and Surge accounting. |
| 5 | Subtract 1d8 from attacks, replacing 1d4. |
| 6 | 4 fewer AP per turn, replacing 2. |
| 7 | Dodge, save and requested Parry dialogs/resolution default to Disadvantage. |
| 8 | Halve computed maximum Health, rounding down. Current Health is capped to the new maximum; lower Health is preserved. |
| 9 | Apply Prone. Cannot stand unaided until exhaustion drops; moving/standing remains GM-correctable through the status controls. |
| 10 | Drop Health to 0, clear Stabilized, and let death/dying apply Unconscious and Bleeding Out. Healing to at least 1 lowers exhaustion to 9. |

Effects accumulate, except the two explicit replacements. Final manual Health/AP maximum overrides win. Attack dialogs have an **Exhaustion** checkbox; uncheck to omit the penalty die. All dice choices remain editable, including Normal in the automatic defense prompt. Area attacks that require saves have no attack roll, so no attack penalty die. Prone and exhaustion both affect movement; the default uses the larger penalty (×2), with a setting to multiply them (×4) pending a ruling. Heavy armor/difficult terrain still contribute their existing movement costs.

**Overexert** grants 5 AP and 1 exhaustion once per own turn in a started encounter. Its receipt includes encounter ID, round and turn; it works again next turn. AP may go above the normal maximum. A failed chat post refunds the grant and receipt. **Knocked Out** adds 1 exhaustion, capped at 10, when Health falls from positive to 0 or below; updates flagged as corrections or death sync do not trigger it. **Long rest** removes 2 levels, minimum 0. Other removals/gains use the editable tracker.

World setting **Automate exhaustion** defaults on. Off leaves the level as a manual tracker: no penalties, automatic gains/removals, Overexert, collapse or forced Prone. Restart clients after changing it. **Automate death and dying** remains independent; if disabled, track the dying conditions manually even at exhaustion 10.

Rule questions: does Prone's ×2 movement cost stack with exhaustion 4? Should half maximum Health round down? Parry is included with level-7 defense defaults as requested; Notion explicitly names only Dodges and saves at that level.

Code: `module/exhaustion-core.mjs` (Foundry-free projection), `module/exhaustion.mjs` (setting, hooks, Overexert) and the existing roll, movement, death and sheet adapters. New schema field `system.exhaustion` defaults to 0; no migration.

<a id="areas"></a>
## Ability areas, multiple targets and map effects

Requested by the user on 2026-11-06 (roadmap step 4).

### Using an area ability

Set **Area** in the ability's Targeting section: Single target, Circle (placed), Around you, Cone from you, or Line from you, with its size in feet (cone angle and line width where they apply; blanks use 10 ft circles, a 15 ft 60° cone and a 30 ft × 5 ft line). Press **Use** on the sheet or a favorite, or Alt-click a token and choose the ability. The shape follows the mouse (circles snap to the grid; cones and lines aim from your token); tokens inside are ringed. Click to place it, right-click or Esc to cancel. A dialog lists everyone caught, all ticked; untick anyone it shouldn't hit, then **Use** pays the costs once and posts one card with a line per target.

A token counts when its center, or a point a quarter of the way in from any corner, is inside, so clipping a corner doesn't count. You're left out of your own area unless **Can include you** is ticked.

### How targets defend

- **Area attack** (Targeting set to attack roll with an area): no attack roll. Each target may **Dodge** against the DC, using a reaction, for half damage (Notion Defenses: against an area attack your Dodge is the save).
- **Area save**: each target makes the ability's save (or one of their choice) against the DC, with no or half damage on a success.
- Every target is asked at the same time. Damage is rolled once for the whole area; each target then applies its own Resistance, Armor Rating and Block. Only the first result card carries the dice.
- Single-target abilities are unchanged: Alt-click a token, or target one token and press Use.

Placement listens for the map's own pointer events in the window capture phase: on 14.365 Foundry claims mouse-down on the map before PixiJS delivers it to canvas objects, so a PixiJS click catcher never saw the click (verified live 2026-11-06, with placement, right-click cancel and token capture rechecked afterwards). Changing scenes cancels a placement.

### Map effects

**Map effect** offers None, Lightning, Fire, Ice, Arcane, Holy, Shadow, Poison and Force, each with a default color and an optional hex color override. Single targets get a streak from the caster to the target and an impact; areas fill their shape. Effects are drawn with the canvas itself (no modules or image assets), play for every connected client viewing that scene, and leave nothing behind. `module/draw.mjs` draws with whichever PixiJS API is present; the user's 14.365 build runs PixiJS 7.4.3 (checked live), and the v8 path is kept in case a later build switches.

### Code

Shapes and hit-testing: `module/area-core.mjs` (tests in `tests/area-core.test.mjs`). Placement and target confirmation: `module/area-targeting.mjs`. Effects: `module/vfx.mjs` (smoke-tested against fake PixiJS v7 and v8 in `tests/vfx.test.mjs`). Multi-target cards and area attacks: `module/ability-strikes.mjs` and `module/strike.mjs`.

### Not yet

- Lasting areas (a wall of fire that stays), and effects for weapon attacks.
- Range limits on placed circles aren't enforced; the GM rules on reach.
- Areas don't check walls or cover.

<a id="movement"></a>
## Movement AP

Requested by the user on 2026-11-06 (roadmap step 2). Follows Notion Stats → Agility and Armor Types Information.

### Rules applied

- In a started combat, moving a character's token on its own turn spends AP at its **Movement / AP** rate (5 ft + 5 ft per AGL modifier, minimum 5, plus gear and the sheet's corrections).
- AP is spent in whole points. Feet bought but not walked carry over for the rest of that turn: at 15 ft/AP, moving 10 ft costs 1 AP and the next 5 ft is free. Unused feet are lost when the turn ends.
- Heavy armor makes each 5 ft square cost 10 ft of movement. Difficult terrain is a Foundry Region with the core **Modify Movement Cost** behavior set to 2×, so a square there costs 10 ft, or 20 ft in heavy armor.
- **Surge** (AGL 21, from gear too) gives 2 AP each turn that only pay for movement, spent before the character's own AP. Command AP is spent next, then own AP, as for every other action.
- A move that costs more AP than the character has is stopped with a message saying what it needs. Nothing is spent.
- The ruler shows the cost while dragging, for example `30 ft · 1 AP + 1 Surge`, or `60 ft · 12 AP (8 left)` when it can't be afforded.
- Undoing a move (Ctrl+Z or Foundry's movement undo) refunds what that move spent, including Surge and Command AP.
- When a player moves a participating token on another combatant's turn, **It's not your turn** offers **Cancel** (the default) and **Move anyway**. Closing the popup cancels. Confirming permits that move and still checks collision, conditions and opportunities. Off-turn movement costs no movement AP. GM movement, movement outside combat and moving on the token's own turn bypass this prompt.

### Opt-outs

- World settings, all on by default: **Movement costs AP**, **Heavy armor slows movement**, **Surge gives free movement AP** and **Warn players before off-turn movement**. The warning can be toggled independently of AP charging.
- The sheet's **Movement / AP** override sets the rate; **Square cost (ft)** under Adjust values replaces the automatic 5 or 10 ft per square for one character.
- The GM's **Displace** movement action (token HUD) is free, for a one-off move that shouldn't cost anything.

### Rule choices to confirm

- Feet left over after paying AP carry over within the turn. Without this, two 5 ft steps at 15 ft/AP would cost 2 AP while one 10 ft step costs 1.
- Blink (teleport) movement is charged like walking. A teleport ability pays its own AP through the ability instead, so its move can use Displace.

### Code

`module/movement-core.mjs` holds the rules (tested in `tests/movement-core.test.mjs`). `module/movement.mjs` registers the settings, charges AP before a token moves and refunds undone moves (`TokenDocument#_preUpdateMovement` / `_onUpdateMovement`), applies the square cost to Foundry's movement measurement and adds the AP cost to the ruler label. Each turn's payments are stored on the actor as `flags.worlds-beyond.movement`, keyed by combat, round and turn; a new turn starts empty.

It finds the current combatant by searching the combats, not through `TokenDocument#combatant`: that reads the combat tracker, which is briefly empty while it re-renders after an actor change (seen live on 14.365, where Foundry then also skipped recording the move).

### Not yet

- Moves while it isn't anyone's turn in the combat are free.

<a id="opportunity"></a>
## Opportunity attacks

Requested by the user on 2026-11-07 (roadmap step 2). Follows Notion Defenses (opportunity attacks use a reaction and no AP) and Weapons Explained (Reach, Bulwark).

### When you're asked

- In a started combat, when a token leaves the reach of an enemy combatant holding a melee weapon, that enemy's owner gets a popup: **Attack with** a weapon, or **Let them go**. The player assigned to the character answers, otherwise another owner, otherwise the GM.
- Reach is 5 ft, or 10 ft with a Reach weapon; any diagonal neighbor counts as 5 ft. Your reach is your longest held melee weapon's, so stepping from 5 ft to 10 ft of a glaive wielder doesn't provoke even if they also hold a dagger. Only weapons that reach the mover's last square inside your reach are offered.
- **Bulwark** weapons (Spear, Pike) also offer an attack when a creature moves *into* their reach.
- Enemies are friendly vs hostile (or secret) token dispositions: green vs red. Neutral tokens never provoke or attack. Use the token HUD's Ally/Enemy button (below) to switch sides.
- No prompt when: the attacker has no reactions left, is hidden or defeated; the mover is hidden or has **Flicker** (AGL 28); the move is a teleport (Blink), Displace or an undo; the scene uses a hex grid.
- Version 0.59.0 unifies current readiness for the movement warning and delivered chooser. Incapacitation and a live Charmed link to the mover suppress the opportunity, using their existing world opt-outs. Only equipped melee weapons in a usable hand loadout, with any required ammunition available, are offered. Prone, Frightened, Poisoned, Grappled and Restrained do not invent a reaction ban; their other roll/movement effects still apply.
- A delayed prompt needs the same attacker/mover identities, an undefeated attacker entry in a started encounter, reactions, permitted conditions and an eligible offered weapon when it opens and when answered. If the encounter ends, a reaction is spent, gear is stowed/dropped/deleted/changed, Bulwark is removed or a new condition prevents the attack, choosing it cancels with **Nothing was spent** before opening the attack dialog. Newly equipped weapons are not substituted into an old offer. The final roll handler also rejects a weapon that became ranged or lost the required Bulwark signature while the attack dialog was open.
- Readiness does not remeasure current distance: the mover has already departed when the offer arrives. Triggering path/reach rules remain unchanged. This is local revalidation, not a server transaction or a new senses/line-of-sight rule. Unknown charm sources remain manual. Existing automation settings and ordinary manual attack/practice controls remain available for rulings; disabling linked Charmed automation also allows automatic offers against that source.

### The attack

**Attack with** opens the normal attack dialog as an opportunity attack: one weapon, melee only, no AP cost shown. **Spend a reaction** is ticked in combat; untick it to roll without spending one. The card says "Opportunity attack · 1 reaction spent". The mover has already finished moving when the attack resolves.

**The target can't Dodge, Parry or Block an opportunity attack** (user ruling, 2026-11-07). If it hits, Resistance and Armor Rating still reduce the damage, which is applied without a popup. Normal attacks keep every defense.

Reactions come back at the start of each creature's own turn. A character who spends their only reaction on an opportunity attack has none left to Dodge or Block until their next turn.

### Opt-outs

- World setting **Offer opportunity attacks** (on).
- **Let them go** on each popup, and the **Spend a reaction** checkbox.
- Before moving, the mover is asked to confirm a move that would provoke (see below). The warning opens beside the mover, its path and the enemies, so it doesn't cover them.

### Rule choices to confirm

- Notion doesn't say what provokes an opportunity attack. This uses D&D's rule: leaving an enemy's reach, which includes walking through it.
- Bulwark attacks count as opportunity attacks, so they use a reaction and Flicker avoids them.
- The attack happens after the move, not before the mover steps out. A hit doesn't stop the move (confirmed 2026-11-07).
- The target can't Dodge, Parry or Block an opportunity attack (decided 2026-11-07); Resistance and Armor Rating still apply. Whether a nearby ally can intercept with Parry or Block is unresolved. The automatic exchange currently offers no interception for opportunity attacks; keep exceptions as table rulings.

### Code

`module/opportunity-core.mjs` holds the rules (tested in `tests/opportunity-core.test.mjs`). `module/opportunity.mjs` checks each finished move on the active GM's client (`moveToken` hook) and sends the popup to the attacker's owner over the system socket. `promptAttack`/`rollAttack` in `module/attack-actions.mjs` take an `opportunity` option that spends a reaction instead of AP (tested in `tests/action-handlers.test.mjs`).

<a id="positioning"></a>
## Sides, collision and attack range

Requested by the user on 2026-11-07, after opportunity attacks never fired: every token in their test combat was Hostile, so all of them were on the same side.

### Ally or enemy

Right-click a token: the left column of the token HUD has a **handshake** (Ally, green) or **skull** (Enemy, red) button. Clicking it switches the token between Foundry's Friendly and Hostile dispositions. Green and red tokens are enemies; tokens of the same color are teammates; Neutral (yellow, set in Token settings) is nobody's enemy. Owners of the token can use it.

### Collision

- Enemies block movement: a move through an enemy's space is stopped with "Orc is an enemy in the way. Go around it."
- Allies, neutral tokens and downed creatures (0 Health or less) can be moved through, but no token can end its move in another token's space.
- Applies in and out of combat. Hidden tokens never block, so they aren't revealed. Tokens at a different elevation don't block. The whole move is refused; nothing is spent.
- **Transforming into a bigger form** (for example Roman's 2×2 Monstrous form) looks for room: the new size is placed over the token's current space, nearest its usual growth spot, without overlapping any token or leaving the map. If no placement fits, the form doesn't activate: "There isn't enough space for Roman to transform here. Move somewhere with more room." Nothing is spent. Ending the form shrinks back inside the big space, so it always fits. Turning off **Tokens block movement** turns this off too.

### Warning before provoking

In combat, a move that would leave the reach of a visible enemy who has a reaction and a melee weapon asks first: "This move leaves Orc's reach. They can spend a reaction to attack... Move anyway?" **Stay** cancels the move; **Move anyway** goes ahead and is asked only once per move.

### Weapon reach and attack range

- Weapons have a **Melee reach (ft)** field (Range & loading on the weapon sheet). Blank means 5 ft, or 10 ft with the Reach property. It sets both melee attack reach and opportunity-attack reach.
- With a target token on the map, the attack dialog shows the distance and reach or range: "Orc is 15 ft away · reach 5 ft. Out of reach: move closer." Thrown and ranged attacks use the weapon's normal/long range: past normal range ticks **Past normal range** (disadvantage); past long range is out of range.
- The **Grip** choice for a Versatile weapon shows the dice rolled at the attacker's level, such as 2d8 / 2d10 for a Longsword at level 5.
- Attacking out of reach or range asks **Attack anyway?** first. Opportunity attacks skip the check, because the target has already moved away. Weapons with no listed range aren't checked.

### Opt-outs

World settings, all on: **Tokens block movement**, **Warn before provoking opportunity attacks**, **Check attack range**. The GM's **Displace** movement ignores collision and doesn't provoke. **Attack anyway** overrides a range check.

### Rule choices to confirm

- Distance and reach count any diagonal step as 5 ft, the same as movement on this world's grid.
- Neutral tokens can be moved through.
- Collision ignores creature size (a Tiny creature can't slip through a Huge enemy's space).

### Code

`module/positioning-core.mjs` (collision, attack range; tests in `tests/positioning-core.test.mjs`) and `module/positioning.mjs` (settings, token HUD button, footprints, attack distance). Collision and the provoke warning run in `TokenDocument#_preUpdateMovement` in `module/movement.mjs`, before movement AP is paid. `provokers` and `confirmProvoking` in `module/opportunity.mjs` share one check with the GM's prompts.

<a id="attacks"></a>
## Weapon attacks and damage

Roadmap step 4; reviewed action handling in version 0.9.2. Rules checked against Notion [Weapons Explained](https://www.notion.so/351c72092efb81608515cad619890c48), [Defenses](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d) and [Action Points](https://www.notion.so/406c72092efb81a491b3e7dc50e9ba73) on 2026-10-31, and the website's `combat-core.js` (`attackApCost`, `attackHits`, `criticalTotal`).

<a id="attacks-flow"></a>
### Flow

1. **Attack** appears on equipped weapons. The dialog offers only the choices the weapon allows: melee or thrown, STR or DEX (with each option's AP cost), one- or two-handed grip for Versatile, long range, and Mounted with feet charged for Mount weapons.
2. The attack card shows d20 + modifier, and Hit/Miss against the **targeted token's** Natural Evasion. With no target, it shows the total to compare by hand.
3. An eligible targeted hit enters [automatic resolution](#resolution). On a manual card, **Roll damage** rolls on the card and a crit offers **Roll critical damage**. An untargeted natural 18–19 with Finesse/Paragon offers both choices. Each manual attack can roll damage once.

<a id="attacks-rules-applied"></a>
### Rules applied

- Stats: Balanced STR or DEX. Heavy STR. Finesse DEX. Paragon STR or DEX, melee or ranged. Ordinary ranged and every thrown attack DEX.
- AP: 10 − the attack modifier. The user confirmed on 2026-11-01 that a negative modifier raises the cost and that the change is capped at half the base either way, rounded down: attacks cost 5–15, 11 AP spells 6–16, 5 AP reloads 3–7 (`actionApCost`). Notion's Action Points page only states the lower limit. The website's `attackApCost` has no upper cap.
- Spend AP starts ticked only when the character is in a started combat; outside combat actions are free. With too little AP the attack is refused and nothing is spent; untick Spend AP to roll anyway.
- Two weapons: with a Light weapon equipped in each hand, the dialog offers **Both**. Each weapon rolls to hit for one attack's AP (the main weapon's cost). The off-hand hit deals full rolled dice damage with no modifier or charge bonus. Each hand has its own damage button. Off-hand uses the same stat when its weapon allows it, otherwise its own.
- Loading: weapons with Loading track shots (blank = full). Each attack fires one; an empty weapon refuses to attack. **Reload** refills it for 5 AP minus DEX (3–7) in combat, free outside. Ammunition isn't spent, because Notion doesn't say attacks use it up.
- Automatic disadvantage: Heavy without 21 STR, Finesse without 21 DEX, Paragon without both, Mount while not mounted, past normal range, heavy armor without 21 STR. The dialog lists the reasons and pre-selects disadvantage, updating as Past normal range, Mounted or the attack mode change (0.9.1, after the user found the range box seemed to do nothing). The player can still change the dice, and the card says if a listed disadvantage wasn't used.
- Hit: total meets or beats Natural Evasion. A natural 20 always hits and crits. Finesse and Paragon also crit on a natural 18 or 19 that hits.
- Damage: the listed dice are rolled 1×/2×/3×/4×/5× at levels 1/5/10/15/20, with the modifier added once. Heavy and Paragon add double. Versatile in two hands uses the bracket damage and counts as Two-handed. Mount adds +1 per 10 ft charged, up to the attack modifier.
- Critical: maximum of the scaled dice + modifier, plus the dice rolled again (Notion: 2d10 + 6 → 26 + 2d10).
- Armor: with a target, the card shows how much of its Armor Rating counts. Two-handed hits ignore half, rounded down, so the half that counts rounds up. Puncture ignores 2 more afterward. Automatic resolution reads the defender's recorded resistance and immunity and applies Health changes according to the world settings. [Linked defense controls](#linked-defenses) remain available on manual cards.
- Signature properties print their Notion text on the damage card as reminders.

<a id="attacks-not-yet"></a>
### Not yet

- Automating the remaining signature properties. Their text prints as a reminder on the damage card.
- Fast Roll. Foundry rolls every die anyway.
- Unarmed attacks.

Visibility, resource recovery and retry handling were reviewed and corrected in [ACTION-REVIEW.md](COMBAT.md#action-review).

<a id="attacks-order-of-a-hit"></a>
### Order of a hit

Rechecked Notion [Defenses → Order of a Hit](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d) and [Weapons Explained](https://www.notion.so/351c72092efb81608515cad619890c48) on 2026-11-02 for base-sheet review item 1. The website's current `combat-core.js` was also consulted; Notion governs the order.

`hitDamage` in `module/attacks.mjs` owns the Foundry-free calculation: Resistance halves damage (round down), effective Armor Rating is subtracted, Block is subtracted, then Overwhelming Force raises the result to half the original damage (round down) if needed. It returns each intermediate amount and the final total. Off-hand/critical adjustments have already determined the incoming damage. Dodge/Parry remain separate defense interactions.

Examples: 16 damage with Resistance becomes 8, then AR 6 leaves 2. A Block of 1 leaves 1; Overwhelming Force would raise it back to 8 afterward. Against AR 7, a Two-handed Puncture hit counts 4 AR minus 2, or 2 AR total. The combined property hint now states that rounding correctly; the existing effective-armor math is preserved.

Manual damage cards show pre-Block previews for both resistance cases. Use the applicable preview when resolving by hand. The automatic exchange reads the target's recorded defenses and applies the resulting Health change when enabled. Block's dialog/card and the automatic exchange use the same order.

<a id="attacks-validation"></a>
### Validation

`node --test` (92) covers stat choices, modes, AP costs, every disadvantage reason, crit thresholds and outcomes, the scaling table, double modifiers, versatile grips, Notion's crit example, Mount caps and Armor Rating halving/Puncture, using the real catalog items. The dialog and sheet templates were rendered with Foundry's Handlebars build.

The damage-order fix passes the full 375-test suite, including Resistance before AR, odd/even Two-handed/Puncture armor, Block, Overwhelming Force's final floor and zero/off-hand cases. Handler regressions verify conditional card numbers/order, escaping and unchanged Health. Offline v14.365 models/strict Handlebars render four damage-card cases plus Block dialog/card with dice/chat adapters. Thirty-six isolated browser states cover collapsed/expanded cards at 760/390/340 px using Foundry CSS; screenshots were inspected. Native live dice, sockets and multi-client interaction remain for user review.

Not yet checked in a running world:

- [ ] Equip a Longsword. Attack: STR/DEX choice with AP costs, Grip choice. AP drops by the cost.
- [ ] Target a token and attack: Hit/Miss against its Natural Evasion. Roll damage: one card, the button disables afterward.
- [ ] Greatsword at STR 20: disadvantage pre-selected with the reason. At level 5: 4d6 + 2× STR mod.
- [ ] Rapier: a natural 18–19 that hits is a crit. Critical damage formula shows max + dice.
- [ ] Handaxe: Thrown option rolls with DEX. Longbow: long-range checkbox adds a reason.
- [ ] Untick Spend AP with 0 AP: still rolls. Ticked: refused with a message.
- [ ] Player client: only the owner sees the damage buttons.
- [ ] Equip a Dagger and a Scimitar. Attack with the Dagger, Hands → Both: two to-hit rolls, one AP cost, two damage buttons. Off-hand damage is full dice damage with no modifier.
- [ ] Revolver: attack 6 times, the row shows shots falling to 0 and the 7th attack is refused. Reload in combat costs 5 − DEX mod AP, outside combat nothing.
- [ ] Start a combat with the character in it: Spend AP starts ticked. Outside combat it starts unticked.
- [ ] DEX 6 (−3): attacks cost 13 AP. Very low modifiers stop at 15.

<a id="block"></a>
## Block reaction

This is the first defense interaction in roadmap step 5. The user confirmed start-of-turn refills work before authorizing it.

<a id="block-sources"></a>
### Sources

- Notion [Defenses](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d), read 2026-11-01: Block dice + STR, shield dice, equipment requirements, reaction cost, ally protection, damage order and Overwhelming Force.
- The website's current [Block controls in js/app.js](https://github.com/immortalwarlock427-debug/Worlds-Beyond/blob/main/js/app.js), read 2026-11-01, informed the Block action and equipment reminders. Notion remains the rules authority. Foundry uses its own dialog/chat APIs and keeps manual corrections available.

<a id="block-behavior"></a>
### Behavior

- Click **Block** under **Worn armor and corrections**. The default formula uses the existing Foundry-free `blockDice` calculation and the character's prepared STR modifier, including automatic effects.
- Base dice are 1d4, adding one die at levels 5/10/15/20. The largest equipped shield's Block die replaces d4 for every die. Without a shield the roll uses d4; arm guards or a held weapon still allow Block.
- The formula is editable. `@mod` is the current STR modifier. Rare-metal multipliers and other special adjustments are manual; for example `(2d8 * 2) + @mod` multiplies the dice before adding STR. Fast Roll is also manual: replace two dice with `(1d8 * 2) + @mod` when applicable.
- **Spend 1 reaction** defaults on when this actor is in a started combat, including an unlinked token's own actor. Otherwise it defaults off. Checked spending requires one available reaction; players can correct the pool or untick it to roll without spending. Block spends no AP.
- The chat card contains a native Foundry roll and whether a reaction was spent. It respects public, GM, blind and self visibility. Blind rolls disable interactive dice.
- Dice and rendering failures do not spend reactions. A failed chat post refunds a spent reaction. A failed refund explicitly asks for manual correction. Actions share the existing local actor queue with attacks, reloads and consumables.
- In a standalone or manual linked defense, compare equipment/ally reach at the table, apply Resistance and Armor Rating, then subtract Block and update Health by hand. The automatic exchange handles the target's Block and resulting Health through its own prompt. Fully blocking the remainder stops effects that require damage to get through; account for Overwhelming Force's half-damage floor where applicable.
- Base-sheet review item 1 rechecked the order against Notion on 2026-11-02. The Block dialog/card and manual damage cards use the same order as the automatic exchange. See [damage-order examples and tests](#attacks-order-of-a-hit).
- No actor/item schema fields changed. Chat messages record the actor, reaction kind and spending choice in a system flag; linked messages also retain incoming context. Linked spending uses the additive actor flag documented above.

<a id="block-validation"></a>
### Validation

Automated adapter tests cover default dice and prepared STR, dialog defaults/cancellation, all four chat modes, blind interaction, optional spending, invalid formulas, failures and refunds, final-reaction double clicks, unchanged Health/AP/Wonder and owner permissions. Existing pure Block tests cover level scaling and equipped shield selection.

Templates were compiled locally with Foundry's bundled Handlebars. Foundry was not used to open a live sheet, roll dice, exercise sockets across clients or inspect phone layout. Local queues do not coordinate simultaneous actions from separate clients.

Test the installed branch before merging:

1. Restart Foundry and refresh player browsers. Open a character and find **Block** below the armor corrections.
2. At level 1 without a shield, check `1d4 + @mod`; equip a shield and check its die replaces d4. At level 5 check two dice. Change STR and confirm the new modifier appears in the result.
3. Cancel the dialog and confirm no roll or resource change. Outside combat, roll with spending unticked; reactions should stay unchanged. In combat, spending should default on and consume exactly one reaction, leaving AP/Health/Wonder unchanged.
4. With zero reactions, checked spending should report the empty pool. Correct the pool or untick spending to roll. Check an edited formula, including a negative STR modifier if appropriate.
5. Try public, GM, blind and self modes from a player and GM browser. Confirm only the intended audience sees the result. Check a narrow sheet and dialog.
6. Apply blocked damage manually, then advance the turn and verify reactions refill as before. For unlinked tokens, verify the token actor's own reaction pool changes.

<a id="dodge"></a>
## Dodge reaction

Version 0.12.0 added standalone Dodge. Version 0.18.0 also opens it from [linked attack cards](COMBAT.md#linked-defenses).

<a id="dodge-sources"></a>
### Sources

Read on 2026-11-01:

- Notion [Defenses](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d): d20 + AGL, direct-attack and area-save comparisons, natural 20 exclusion and reaction use.
- Notion [Armor Types Information](https://www.notion.so/351c72092efb81c9b6c9ece66059f1de): heavy armor without 21 STR gives disadvantage on Dodges and AGL saves.
- Website [defense controls in js/app.js](https://github.com/immortalwarlock427-debug/Worlds-Beyond/blob/main/js/app.js) and [defenseResult in js/combat-core.js](https://github.com/immortalwarlock427-debug/Worlds-Beyond/blob/main/js/combat-core.js): incoming attack/save target, dice + modifier, result wording and forced success. Foundry reuses its existing check/Wonder cards instead of porting DOM code. Notion remains the rules authority.

<a id="dodge-behavior"></a>
### Behavior

- Click **Dodge** beside Block under **Worn armor and corrections**. It uses the prepared AGL modifier, including armor penalties and automatic adjustments.
- Choose a direct attack or area attack save. Enter the attack total/save DC, or leave it blank for manual comparison. An explicit zero is a valid target. Direct Dodge must **beat** the attack total; a tie fails. Area Dodge must **meet or beat** the save DC and halves damage on success, before Resistance and Armor Rating. A failed roll leaves full damage for subsequent defenses.
- A direct attack that rolled a natural 20 cannot be Dodged. Marking that checkbox reports the rule and spends nothing. That direct-attack flag does not apply to an area save. Non-attack area effects, such as mind control, cannot be Dodged; eligibility remains the player's decision. The defender's own natural 20/1 does not automatically succeed/fail.
- Normal, advantage and disadvantage use the same readable cards as checks/saves. Heavy armor disadvantage is preselected when the prepared equipment data says it applies; players may choose different dice for other effects/corrections. The card notes when a different mode was selected despite that condition.
- **Spend 1 reaction** defaults on for an actor in a started combat, otherwise off. It spends one current reaction and no AP. With no reactions available, correct the pool or explicitly untick spending. Health and Wonder remain unchanged by the initial Dodge. The shared local action queue prevents Dodge and Block from spending the same final reaction on one client.
- Dice/template failures do not spend. A failed chat post refunds the spent reaction; failed recovery reports manual correction. Chat visibility uses Foundry's public/GM/blind/self modes, and blind dice disable interaction.
- Dodge is a non-attack d20 check, or a save for an area attack, so its card supports **Wonder**. A reroll retains its original modifier, dice mode, target, direct/area choice and private audience, then recomputes the result. It spends Wonder without another reaction. At FTH 21, Defy Fate declares success, giving full avoidance for direct Dodge or half damage for an area save. A result uses Wonder once; its new reroll may use it again as before.
- Standalone and manual linked Dodge rolls leave Health application to the table. Sheet-based Dodge accepts a manual total/DC; manual linked cards prefill the total and track spent use per incoming hand. The automatic exchange uses its defender popup and applies the outcome. A failed Dodge can be followed by another defense with another reaction. Overwhelming Force does not stop a successful direct Dodge, but may raise damage back to its floor after an area save and other mitigation.
- No actor/item data fields changed. New Dodge chat messages store their comparison context in the existing system check flag, allowing Wonder to retain it. Old check/save/initiative/Block cards retain their behavior.

<a id="dodge-validation"></a>
### Validation

`node --test` covers direct/area ties, blank and zero targets, natural 20 exclusion, forced success, invalid input, prepared modifiers, heavy-armor defaults/corrections, all dice and chat modes, dialog cancellation, reaction refunds, competing Block/Dodge spending, permissions, readable cards and Wonder/Defy Fate integration. Existing tests cover per-result Wonder limits and failed posting recovery.

Local smoke checks use Foundry 14.365's real data model and bundled Handlebars to compile the editable/read-only sheet, all spending/armor dialog combinations, direct/area outcomes, manual comparison, zero targets, Wonder/Defy Fate and ordinary roll cards. No live Foundry world, sockets, actual dice UI or phone layout was exercised. Local queues do not coordinate separate clients.

Test the installed branch before merging:

1. Restart Foundry and refresh player browsers. Find **Dodge** under armor corrections and check its AGL modifier against the sheet.
2. Try direct and area rolls with a target, including a tie. Direct ties fail; area ties halve damage. Leave the target blank and confirm the card gives a manual comparison reminder. Try zero explicitly.
3. In combat, roll with reaction spending checked: exactly one reaction should be spent, with no AP/Health/Wonder change. Outside combat it should default off. Cancel and confirm no changes. At zero reactions, unticking spending should still allow a practice roll.
4. Mark an incoming direct natural 20 and confirm it reports that Dodge is unavailable without spending. Area attacks use the save DC; non-attack effects remain ineligible.
5. Wear heavy armor below 21 STR and check disadvantage is preselected; change the dice to verify manual corrections remain available. Check both dice and the kept result appear clearly.
6. Use Wonder on a failed Dodge, then on its new result. Confirm the target/modifier persist and only Wonder is spent. At FTH 21, check direct Dodge declares no damage while an area save declares half damage.
7. Check public/GM/blind/self visibility from GM and player browsers, an unlinked token's reaction pool, narrow sheet/dialog layout, and turn-start refills. Apply Health changes manually.

<a id="parry"></a>
## Parry reaction

Parry can be rolled from the sheet or [manual linked attack cards](#linked-defenses), where the table applies the outcome. In an [automatic exchange](#resolution), eligible defenders can choose Parry in the prompt and the system applies the outcome. Long roll dialogs scroll above visible action buttons.

<a id="parry-sources-and-rule-choices"></a>
### Sources and rule choices

Read on 2026-11-01:

- Notion [Defenses](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d): reaction use, DEX 21 and held equipment, visible physical attacks, ally protection, natural 20 eligibility and Overwhelming Force.
- Notion [Dexterity](https://www.notion.so/351c72092efb8132b174eb48b029c4ab): once each round, d20 + DEX, strictly beat the attack to negate damage and non-magical effects.
- Website [defense controls in js/app.js](https://github.com/immortalwarlock427-debug/Worlds-Beyond/blob/main/js/app.js): the Parry action, readiness reminders, ally choice and use tracking informed this dialog. Foundry uses its existing readable check/Wonder cards.

Notion is the rules authority. Availability follows the combat's **round number**. The website currently describes refreshing at the start of the character's turn and also adds DEX-modifier uses per long rest outside combat; those details are absent from the fetched Notion Parry rules. This implementation uses once per combat round, with unspent practice rolls outside combat. No additional out-of-combat use limit was inferred.

<a id="parry-behavior"></a>
### Behavior

- Click **Parry** below Block/Dodge under **Worn armor and corrections**. The roll uses the current prepared DEX modifier. Enter an attack total, or leave it blank for manual comparison. A tie fails. Incoming natural 20s can be parried; the defender's own natural 20 does not automatically win.
- DEX 21 and a held weapon or shield are requirements. The dialog warns when the effective score is too low or no weapon/shield is marked equipped. Requirements stay reminders for this trust-based sheet; players may correct equipment or account for another ability. Spending defaults off when either requirement is missing, while deliberate spending remains available.
- Select normal, advantage or disadvantage. Heavy armor alone does not impose Parry disadvantage under the fetched rules. The usual readable d20 + modifier card, kept-die explanation and Wonder control apply.
- **Spend 1 reaction** defaults on for an eligible character in a started combat when Parry is unused. It spends one current reaction and records this combat round's Parry use in the same actor update. No AP is spent. Another spent Parry in that round reports the used state. Changing turns does not renew it; the next round number does.
- When several started combats contain the actor, the viewed combat is preferred, then the first matching combat. Uses are tracked separately by combat. Linked actors share their use; unlinked token actors keep their own flags and reaction pool.
- When opening Parry after a spent use, the dialog offers **Reset Parry use** for a correction. It clears only the current combat's current-round use, closes the dialog, and rolls nothing. It does not refund a reaction. Reopen Parry to use it again; correct the reaction pool separately when needed. Unticking spending makes a practice roll and preserves both the reaction pool and round-use record.
- **Protect an ally** changes the card's label. The ally must be reachable with 1 AP of movement and the defender moves in front of the attack. Eligibility, visibility, distance and token movement remain manual. Linked cards track spent Parry use per incoming hand in addition to the round limit; standalone sheet rolls retain manual association.
- **Overwhelming Force** preserves a successful Parry's half-damage floor in the result explanation; non-magical effects are still negated. Otherwise a successful Parry negates the damage. Apply Health changes and any effect removal manually.
- Wonder retains the original target, ally choice, DEX modifier, dice mode, combat/round and private audience. It spends no additional reaction or Parry use. FTH 21 Defy Fate declares success but preserves Overwhelming Force's floor. A new Wonder result can use Wonder again as before; its parent result cannot.
- Dice/render failures spend nothing. Failed chat posting restores both the reaction and previous use record. Failed compensation reports that reactions and Parry use need manual correction. Public/GM/blind/self visibility is preserved; blind dice disable interaction.

<a id="parry-data-and-validation"></a>
### Data and validation

No actor/item schema fields were renamed, removed or added. New actor flag `flags.worlds-beyond.parryUses.<combatId>` stores the last spent round for each encounter. New Parry chat messages store defense context in the existing check flag for Wonder. Availability compares stored/current round values, so advancing a round needs no actor rewrite. The dialog reads availability when opened; a roll rechecks it in the shared local actor action queue.

Automated tests cover eligibility reminders, strict comparisons, manual/zero targets, Overwhelming Force, all dice/chat modes, round-versus-turn tracking, separate combats, reset without refund, failures and compensation, competing reaction spending, practice, permissions and Wonder/Defy Fate. Local smoke checks use Foundry 14.365's real data model and bundled Handlebars for editable/read-only controls, warnings, outcomes and ordinary Block/Dodge/check regressions.

Live Foundry verification reproduced the clipped action footer in 0.13.0, then confirmed 0.13.1 keeps Roll Parry visible while scrolling to the final instructions. No roll was submitted or resource changed during that layout check. The reset button, token movement, sockets and phone layout remain untested live. The local action queue does not coordinate separate clients. A Parry already being rolled keeps the round it started in if the tracker advances while dice are pending.

Test before merging:

1. Restart Foundry and refresh player browsers. Open Parry and check Roll Parry remains visible while the instructions scroll, including in a shorter window. At DEX 21, equip a weapon or shield and check the DEX modifier and spending default. Below DEX 21 or without held gear, check warnings and unspent practice defaults.
2. Enter an attack total; Parry must beat it, including when that attack rolled a natural 20. Try a tie, a blank target and normal/advantage/disadvantage.
3. In combat, spend one reaction. Confirm AP/Health/Wonder stay unchanged. A second spent Parry in that round should report it was used. Advancing only a turn keeps it used; advancing the round makes it available, provided reactions remain.
4. Open a used Parry dialog and select Reset Parry use. Confirm it rolls nothing and does not refund a reaction; reopen and check availability. Try practice rolls without spending.
5. Protect an ally and check its label. Use Overwhelming Force and verify successful results retain the half-damage reminder. Move tokens, change Health and remove effects manually.
6. Use Wonder on a failed Parry and check target/modifier/use records persist. At FTH 21, verify Defy Fate succeeds while Overwhelming Force still applies.
7. Check private chat modes with player/GM browsers, an unlinked token's own reaction/use state, narrow layouts, and existing Block/Dodge/turn-start refill behavior.

<a id="linked-defenses"></a>
## Defend from weapon attack cards

This section describes **manual weapon attack cards**. Version 0.18.0 introduced their linked Block, Dodge and Parry buttons. For current automated hits and Health changes, see [automatic attack resolution](#resolution); use **Resolve by hand** to return to the manual cards.

<a id="linked-defenses-sources"></a>
### Sources

Checked 2026-11-01: Notion [Defenses](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d), last edited 2026-10-31. A defense kind can be used once against an attack, while another defense may follow a failed Dodge. Natural 20 attacks cannot be Dodged but can be Blocked or Parried. Parry remains once per round, and Overwhelming Force preserves its half-damage floor. Existing [Block](COMBAT.md#block), [Dodge](COMBAT.md#dodge) and [Parry](COMBAT.md#parry) comparisons, spending and corrections are reused.

The current website's `js/app.js` incoming-attack and `useDefense` controls were consulted. Foundry keeps its compact navy/brass buttons and collapsible help. The previously documented website/Notion difference in Parry refresh timing remains unchanged: Notion's once-per-round rule is used.

<a id="linked-defenses-behavior"></a>
### Behavior

- Visible hit or manually compared weapon-attack cards offer **Block · Dodge · Parry** below each hand. Known misses do not. Damage buttons still belong to the attacker; defense buttons belong to anyone with an owned character available. Opening or cancelling spends nothing.
- When multiple owned characters are available, choose the defender first. The attack's exact target actor, including its synthetic token actor, comes first, followed by controlled tokens, assigned character and owned world characters. Distinct unlinked tokens remain distinct choices. Dodge protects the original target; use Block/Parry for an ally or the sheet for a targeting correction.
- The existing dialog shows the incoming weapon/target and prepopulates the total. Natural 20 status prepopulates Dodge and disables its card shortcut; expanded Finesse/Paragon crits on 18–19 do not disable Dodge. Parry prepopulates Overwhelming Force and ally protection; Block preselects ally protection when appropriate. These form values stay editable for corrections. Equipment, shield/ally reach and physical visibility remain reminders.
- New attacks snapshot both hands' totals/natural dice, the attacker's STR 28 status and target actor/token UUIDs. Later stat, selection or equipment changes do not change those incoming facts. Older cards can use their saved evaluated rolls; without target/STR snapshots those details stay manual. Cards without usable totals/d20s retain sheet-based manual defenses.
- Spending marks that defense kind against the particular message and hand on the defender. The other hand, another character and another defense kind have separate use state. Unspent practice rolls do not create or clear marks. Refilling reactions, advancing combat or deleting a defense-result message does not unlock the same incoming attack.
- Reopening a used linked defense defaults to practice and offers **Reset linked [defense] use**. Reset clears only that mark, rolls nothing and refunds nothing. Parry's separate once-per-round mark retains its existing reset. Correcting both limits can require both resets; correct reactions separately if needed.
- Results show their incoming weapon/attacker/target and store the source message/hand. Dodge/Parry Wonder rerolls retain this context and the audience, spend no additional reaction and do not create another linked use. Defy Fate retains existing defense outcomes.
- Linked replies inherit public/GM/blind/self visibility from the incoming attack, even if the current roll mode has changed. A non-blind whisper's original author is retained as a recipient when necessary. Blind replies keep blind status and non-interactive dice. Invisible/deleted source attacks cannot start a linked spend. Standalone sheet defenses still use the current chat mode and manual comparison.
- Dice/render failures spend nothing; failed use marking or chat posting compensates reactions and linked/Parry marks. Failed compensation reports manual correction. Existing local queues serialize actions for one actor on one client; simultaneous actions on separate clients are not coordinated.

<a id="linked-defenses-data-scope"></a>
### Data scope

No actor/item data model changes or migrations. New actor flag `flags.worlds-beyond.defenseUses.<messageId>_<handIndex>.<kind>` records spent linked uses. New message fields are additive. Saved worlds, actor values, item data and old messages are not rewritten on load. Flags persist like Wonder history; no automatic pruning or deletion is introduced.

Manual cards record the linked rolls and reaction use. Resolve the order of defenses, damage mitigation and Health by hand on this path. The automatic exchange has its own ordered defense and damage flow. Sheet-based manual defenses remain available for external rolls, area saves and corrections.

<a id="linked-defenses-validation"></a>
### Validation

`node --test` covers new attack snapshots, separate hands, natural 20 versus expanded crit, zero/legacy/missing rolls, defender selection and cancellation, unlinked identity, owner filtering, duplicate spending/races, resets, compensation, private audiences, Wonder and non-attacker controls. Real Foundry schema and strict Handlebars smoke checks cover unchanged standalone forms and linked variants. The PR records live checks and limits.

Before merging:

1. Restart Foundry and refresh player browsers. Make a targeted weapon attack and use its defense buttons from the defender's account. Confirm the correct character/token and total. Cancel and confirm resources stay unchanged.
2. Try a natural 20 (Dodge unavailable), an expanded 18–19 critical (Dodge available), a miss and a two-weapon attack with independent defense controls.
3. Spend Dodge, then Block against the same hand. Retry that Dodge and confirm it is used; reopen/reset for a correction without a refund. Check practice rolls and that the other hand/another defender remain independent.
4. Parry with STR 28 on the attacker; check the force flag and half-damage reminder. Check the separate round-use reset, shield/ally protection reminders and manual movement/Health handling.
5. Use Wonder and check source context, target and privacy persist with no second reaction. Try public/GM/blind/self modes, GM/player accounts, an unlinked target and a narrow window. Cross-client races, real transport failures and player/phone layouts require in-world testing.

<a id="token-attacks"></a>
## Token attacks and hand equipment

Version 0.19.0 introduced the token attack shortcut and hand loadouts. Current targeted attacks can enter [automatic resolution](#resolution), while [movement AP](#movement) handles map movement separately.

<a id="token-attacks-rules-checked"></a>
### Rules checked

Read 2026-11-01: Notion [Weapons Explained](https://www.notion.so/351c72092efb81608515cad619890c48), [Equipment Rules](https://www.notion.so/40ac72092efb81588f50ea19ac0ab5e4) and [Action Points](https://www.notion.so/406c72092efb81a491b3e7dc50e9ba73). Two Light weapons can fight together; Two-handed occupies both hands; Versatile can use either grip; Strapped occupies no hand. The user's explicit rule allows only one ordinary held weapon and permits a one-handed weapon plus a shield, including a non-Light weapon. The website's `equip`, `fits` and `attackWith` controls were consulted; Foundry retains its own dialogs and canvas.

Titan's Might audit: searched Game Systems for Titan/Might/push and fetched matching stat references. [Strength](https://www.notion.so/351c72092efb81bc9c1dc28707e48241) already says **15 ft**. Stats Explained only names the milestone; the other Titan search match is unrelated Titanium. No remaining 5 ft Titan's Might push wording was found, so no Notion edit was made. Foundry currently stores only its milestone name and does not automate the push. Weapon Hook and Reach keep their separate 5 ft rules.

<a id="token-attacks-how-to-attack"></a>
### How to attack

1. In Foundry's normal token selection tool, select exactly one character token you own.
2. **Alt-click** another visible token. It becomes your target and your attacker remains selected. Choose an available equipped weapon or targeted ability as offered.
3. Confirm dice, grip, AP spending and other options, then attack. The clicked target's exact actor/token identity and defenses are used even if another token was previously targeted. With automation enabled, eligible hits open the defender's prompt; manual cards remain available.

Select your attacker, then Alt-click the target to open the attack dialog. Double-click a token to open its sheet with normal Foundry permissions. Target/ruler tools keep their original behavior. Multi-selection does not guess an attacker. Invisible targets, placement/ruler/drag workflows and unowned attackers do not open this shortcut. This does not grant permission to control, move or edit another player's token. A pending attack dialog suppresses duplicate clicks for that attacker.

No weapon equipped gives an instruction to equip one. Legacy invalid loadouts give an instruction to re-equip the intended weapon. Cancelling a chooser or attack dialog spends nothing. Attack-time checks catch weapons that were stowed/deleted or an incompatible two-hand grip before AP/shots are spent. Range, line of sight, ally/enemy intent and reach are still table decisions.

<a id="token-attacks-equipment-behavior"></a>
### Equipment behavior

- Two hand slots: a shield uses one; an ordinary weapon uses one; Two-handed uses both. Two held weapons must both be Light and one-handed. A non-Light one-handed weapon can still share with a shield.
- Strapped weapons do not consume a hand and can remain equipped alongside held gear, including a two-handed weapon. No additional Strapped count/forearm cap was invented. Strapped does not grant a combined two-weapon attack: that still needs a Light weapon in each hand.
- Equipping preserves the deliberately changed item first, keeps compatible gear and stows conflicts in the same Item update operation. For example, a Greatsword stows a sword/shield while keeping a Strapped crossbow; equipping a one-handed sword preserves a shield. A third Light weapon replaces one of the two already held. The user is told which items were stowed after a successful update.
- Item-sheet Equipped checkboxes and changes to Light/Two-handed/Strapped on equipped items use the same batch preflight. Armor, quantities, damage, artwork and unrelated fields remain intact. New embedded weapon/shield copies start stowed, including drops of already equipped source items; world-directory/compendium records are not changed by this rule.
- Existing actors are not rewritten when loading the world. Old invalid hand combinations stay saved until an intentional equipment edit; attacks require correcting them. Armor remains independently equippable. Inventory and defenses recompute from the resulting equipped gear as before.
- Versatile weapons are equipped as one-handed. Choosing two hands for an attack requires that second hand to be free. Stow the shield/other held weapon first; Strapped remains compatible. See [combat equip and stow](EQUIPMENT.md) for current AP and Quickdraw handling.

No actor/item schema fields were renamed, removed or added. Compatibility uses existing equipment flags/properties; there is no migration or automatic world-data cleanup. Batched updates are one client request, not a cross-client locking system.

<a id="token-attacks-validation"></a>
### Validation

Automated tests cover ordinary/Light/Strapped/shield/two-hand combinations, deterministic conflict stowing, item-operation cancellation/creation and property changes, unchanged unrelated data, stale weapons, explicit target selection, equipped-only choosers, cancellation, ownership, token permission boundaries, modifier clicks and duplicate dialogs. Existing attacks, defenses, rolls and model tests run with `node --test`.

For current testing, use the [desktop audit](CHARACTER-SHEET-AUDIT.md). Check hand loadouts, Alt-click targeting, double-click sheet access, cancellations, unlinked tokens and player permissions. Verify the automated Health result separately from the manual fallback.

<a id="command-delivery"></a>
## Command recipients and AP

**Character → Command** now lists sidebar characters first, labeled **Aldrich · Character**. Unlinked encounter actors remain separately selectable as **Aldrich · Token copy · Scene · token ID**. Linked combatants do not duplicate their sidebar actor. Selection carries the exact recipient UUID; the card, success notice and Receive tooltip identify which character/copy receives the offer.

Previously, encounter actors came first and every option showed only the name. That allowed a Command meant for the sidebar sheet to reach a separate same-name token copy. Foundry's ActorDelta can preserve the token's separate Command balance while continuing to inherit ordinary AP changes from the sidebar actor. This reproduces the user's screenshots: the token reports 17 + 5 = 22 while the sidebar shows 17; after spending 6 ordinary AP on the sidebar, the token reports 11 + 5 = 16 while the sidebar shows 11. Offline native v14.365 ActorDelta merge checks reproduce this behavior. The user's exact live token data was not inspected or changed.

<a id="command-delivery-amount-and-spending"></a>
### Amount and spending

Notion's [Charisma](https://app.notion.com/p/351c72092efb81e78d5ae82a2cf5cd8c) specifies a fixed 5-own-AP cost and a grant of 2 + CHA modifier, capped at 5. With +0 CHA, the new offer is **2**. Repeated grants keep the highest remaining amount instead of adding. If a recipient already has 5, the notice now says **offered 2 Command AP; kept existing 5**, distinguishing the new offer from that older balance. There is no new 5-AP grant from +0 CHA.

For the chosen character at 17 ordinary AP, a fresh 2-AP grant displays **19 / 17**, with **Includes 2 Command AP**. A 6-AP ability payment uses 2 Command + 4 ordinary AP, leaving **13 / 17**. The normal maximum stays 17. Outside combat the grant is usable immediately; during combat it is usable on the recipient's own turn. The website's AP payment code was rechecked for spending the separate grant first; no payment formula changed here.

Owned-recipient delivery verifies the saved balance and receipt. The active GM handles cross-owner delivery; the recipient can retry from chat. Invalid/cancelled offers report errors, and Receive buttons update only after actual receipt. Previously received cards do not refill spent grants. Old cards retain their original recipient; this update never transfers old grants or rewrites saved balances.

<a id="command-delivery-validation-and-user-check"></a>
### Validation and user check

`node --test`: **342 passed**. New regressions cover same-name sidebar/token choices with an existing 5-point token grant, exact UUID selection, +0 CHA offering 2, explicit token selection, linked-actor deduplication, retained-higher notices and spending 2 Command before 4 ordinary AP outside combat/on the recipient's turn.

Offline actual v14.365 schemas, native ActorDelta merge and strict templates reproduce the mismatch, then verify 19/17 → 13/17 on the chosen sidebar character while the token remains independent. Document updates/network use adapters. Isolated browser checks at 760/390/340 px confirm the sidebar option is selected by default, token labels differ, and the 44 px picker has no horizontal overflow. No live actor data was modified.

Not yet confirmed in the running world: the corrected picker, socket delivery, cross-owner permissions and live spending. Restart Foundry and refresh player browsers. Make a new offer and select **Aldrich · Character** for the Actors sidebar sheet. Confirm the card names Character, the notice says received 2, the sheet shows 19/17, and a 6-AP ability leaves 13/17. If testing the map copy instead, select its Token copy entry and open that exact token's sheet. An older 5-point grant remains until spent, expired or manually corrected using the existing controls; it is not erased on load.

<a id="turn-refills"></a>
## Start-of-turn resources

First small part of roadmap step 5, version 0.10.1. Checked on 2026-11-01 against Notion [Action Points](https://www.notion.so/406c72092efb81a491b3e7dc50e9ba73) and [Defenses](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d). AP is available each turn, and reactions explicitly return at the start of your turn. The website's `js/encounter-actions.js` `startTurn` also restores the current actor's AP; Foundry supplies the encounter lifecycle here.

<a id="turn-refills-behavior"></a>
### Behavior

- Starting combat refills the first character's AP and reactions. Advancing to another character, wrapping a round or advancing a one-character encounter refills the incoming character to its current prepared maxima, including manual maxima and effective-AGL reaction milestones.
- Already-full pools are left alone, without a write or warning. If a refill is needed, only `system.ap.value` and `system.reactions.value` are updated, together. Written refill values are numbers captured at that time. An already-full pool retains its existing stored value (including the full-pool `null` sentinel). Health, Wonder, mana/custom pools, loaded shots, quantities, overrides and stats are untouched.
- The handler uses native `combatTurnChange`, which the installed Foundry 14.365 source emits after the active GM finishes turn-start effects. Only `game.user.isActiveGM` writes the update, preventing each connected client from refilling separately. One GM must be connected for automatic refills; otherwise correct pools manually.
- A round/turn must move forward, and the event's combatant/round/turn must still match the current combat. Setup, ordinary page load, initiative-only edits/reordering, rewind and ended combat do not refill. If turns/rounds are jumped over, only the final current actor refills. A rewind itself does nothing; advancing forward again is a new turn start and refills again. The tracker remains editable.
- Native `combat.combatant.actor` resolves linked and unlinked token actors. The handler updates that actor directly, so an unlinked token does not refill its world actor or other tokens. Multiple combatants sharing a linked actor share that actor's resources as Foundry normally does.
- Refills share the actor action queue used for attacks/reloads/consumables. Concurrent duplicate start events on one client coalesce; queued work rechecks the turn and skips stale work if the tracker has already moved on. Current maxima are read when the update runs. This is not a server transaction with manual edits or other clients.
- Foundry can return no updated document when a diff is empty. That is accepted when the requested AP/reaction values are already satisfied; it is not automatically treated as cancellation.
- Failed or cancelled updates show a GM-facing error asking for manual correction. No success message or false refill is reported, and the native turn lifecycle is not rejected by the handler.

No data fields, Combat subclasses, UI layout, catalog contents, automatic damage or restrictions are added. Reaction spending/Block/Dodge/Parry, opportunity attacks, Command, potion AP costs and free Surge movement remain later parts of combat flow/movement. This refill does not add Surge's movement-only AP to the normal AP pool.

<a id="turn-refills-validation"></a>
### Validation

`node --test` covers first turn, next turn, round wrap, a one-character encounter, current/zero maxima, active-GM gating, setup/rewind/reorder/stale events, unlinked actor resolution, duplicate concurrent events, action-queue ordering, stale queued work and failed/cancelled updates, repeated already-full rounds, empty update responses and a single depleted pool. The source of Foundry 14.365 `Combat#_manageTurnEvents` and `#_onStartTurn` was inspected to verify that the GM hook follows effect refresh.

Not tested by Codex in a running world: actual combat tracker event dispatch and timing, expiring Active Effects, cross-client propagation, GM reconnection, and native linked/unlinked token synchronization. Adapter tests use simulated events/documents and do not prove those live behaviors.

<a id="turn-refills-in-world-checklist"></a>
### In-world checklist

- [ ] Restart Foundry and refresh browsers; confirm version 0.10.1. Have one GM connected.
- [ ] Put two characters with spent AP/reactions in combat, plus a depleted Health/Wonder pool. Start combat: only the first character's AP/reactions refill. Advance: only the incoming character refills. Health/Wonder stay spent.
- [ ] Advance through a round and a one-character encounter. Check level-based AP, AGL 21/28 reaction maxima and overrides including zero. Spent current values should match the maximum at turn start.
- [ ] Rewind, edit initiative, switch viewed combat, and refresh the browser: no extra refill. Advancing forward starts a turn and refills again. A multi-round jump refills only the final current actor.
- [ ] Check an unlinked token: its pools refill while its base world actor and another token keep their current values. Repeat with linked tokens.
- [ ] Connect another GM and a player. Each turn must cause one refill, with updates visible to owners. Spend AP immediately after the turn change: it must remain spent.
- [ ] Test a temporary effect affecting a resource maximum that expires at turn start; the refill should use the resulting maximum. Test manual corrections after the refill.

Wait for this turn-start behavior to be tested before adding reaction actions or Command.

When testing, open the sheet belonging to the actor in the tracker. A different actor (for example Orion open while aldrich takes the turn) will not be refilled.

<a id="action-review"></a>
## Review of the inventory, catalog and attack additions

Reviewed merged main through PR #13 (`c3804fe`) on 2026-11-01. Claude added inventory/consumables, catalog import, single/dual weapon attacks, loading/reload and live disadvantage controls. The baseline suite had 94 passing tests. Review included the new models, preparation/registration, catalog import, rule helpers and attack/consumable action handlers. This was a source/test review, not a running-world or exhaustive security audit.

<a id="action-review-findings-fixed-in-092"></a>
### Findings fixed in 0.9.2

1. Attack/reload/consumable handlers called ChatMessage.create without `messageMode`, so the selected GM/blind/self mode was not applied. They now capture the selected mode before asynchronous work and pass Foundry v14's creation option. Blind rolls disable interactive evaluation. Damage replies continue to copy the source audience instead of using today's chat setting. Hidden damage/healing content exposes no controls and cannot be acted on through these handlers.
2. Damage and consumable-healing cards marked themselves used before successful dice/Health updates, without recovery. Damage now prepares the roll and content before marking the card, and restores its previous flag if posting fails. Healing restores eligibility if its Health update fails. Flag snapshots are cloned to survive in-place document updates.
3. AP, shots or consumable quantity could remain spent after a failed chat post or intervening update. Successful resource changes now register compensating updates, run in reverse on failure. A cancelled update stops the action. If recovery also fails, an explicit warning asks for manual correction instead of reporting a successful refund.
4. Paragon stat choice took precedence over Thrown, offering STR for a custom thrown Paragon weapon. The user's clarified rule and Notion's Thrown rule require DEX for thrown attacks. Thrown now takes precedence; ranged Paragon still offers STR or DEX.

Local queues serialize attacks/reloads/consumable actions by actor and damage by source message, preventing rapid local clicks from spending the same resources twice or posting duplicate damage. These are not server transactions: concurrent actions from separate clients, manual edits during recovery and disconnects can still require correction. Wonder retains its existing separate queue. No schema migration, catalog refresh, new gameplay restriction or existing field change is introduced.

<a id="action-review-validation-and-next-work"></a>
### Validation and next work

Tests now exercise the action handlers: all four visibility modes, blind evaluation, source-audience damage replies, attack/reload/item refunds, cancelled spending, damage roll/render/post failures, healing retry, rapid duplicate clicks, insufficient AP after a queued action and failed recovery. The original rule/catalog/inventory tests remain in place. API options were verified in the installed Foundry 14.365 ChatMessage source.

Not tested by Codex in a running world: actual private/blind rendering, GM/player permissions, native dice interactions, chat rerender during recovery, cross-client updates and combat tracker behavior.

Before adding combat flow, test:

- [ ] Restart Foundry and refresh browsers; confirm version 0.9.2.
- [ ] Attack, reload and use a healing consumable with public/GM/blind/self chat modes from GM/player clients. Confirm audience and hidden totals/actions. Follow-up damage keeps its source audience after changing the chat setting.
- [ ] Verify ordinary attacks still spend AP/shots exactly once; two-Light-weapon attacks retain one AP cost and separate damage buttons.
- [ ] Use a consumable and apply healing once. Confirm quantity and Health changes are correct and the second click does nothing.
- [ ] Try repeated fast damage/action clicks. Reload and confirm used flags and resources remain correct.

The user merged and approved these review fixes. Start-of-turn AP/reaction refill is now implemented in [TURN-REFILLS.md](COMBAT.md#turn-refills), awaiting testing before reaction actions and Command. Drinking-potion AP integration also remains future combat-flow work; this review preserves the current consumable gameplay costs.

### Updated weapon damage rules

Off-hand hits deal full rolled dice damage without a stat modifier or mount bonus. A Versatile weapon held in two hands uses its larger die. Only the Two-handed property halves Armor Rating, and Versatile Puncture still applies its flat reduction of 2. Overwhelming Force retains its floor of half the original roll through Resistance, Armor Rating, Block and Parry. Dodge and immunity still apply.
