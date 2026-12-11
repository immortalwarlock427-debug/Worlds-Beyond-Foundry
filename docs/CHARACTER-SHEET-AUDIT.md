# Final character-sheet audit

**Status: ready for user testing; not yet signed off.** Allow about 30 minutes for the desktop sheet pass, then a short [combined combat play-through](#combined-combat-play-through). Broader combat is already implemented; complete this audit before adding optional integrations. Deeper cases in the guides can help reproduce failures.

## Who does what

Codex reviews code, runs regressions, checks native models/templates where practical, prepares PRs and follows the [installation workflow](../AGENTS.md#installing-into-foundry) for system changes. You check the real Foundry experience and report anything confusing or broken. Codex fixes those reports before calling the character sheet complete. No need to test phone layouts.

## Prepare (3 minutes)

Restart Foundry and refresh player browsers. Record the system version and the relevant automation settings. Use two disposable characters (A and B) on a test scene, with a linked token and a deliberate unlinked copy. Use an existing test character in the designated development world for the read-only compatibility check. Have one actual player join as a player; a second GM does not test player permissions.

- [ ] Record the **Link Actor Data** setting and starting Health/AP on both the Actors sidebar sheet and each token sheet. Linked tokens share the sidebar sheet; an unlinked copy tracks its own values. Check sides in the token HUD: Ally/Friendly vs Enemy/Hostile is opposition; two tokens on the same side are teammates. See [sides](COMBAT.md#positioning).

- [ ] Open an existing character: no startup errors, missing images or lost fields.
- [ ] On the two test actors, record starting HP/AP, stats and gear. Open each tab, resize the sheet normally, close/reopen it and refresh. Values persist and controls remain reachable.

## Stats, overview and identity (4 minutes)

- [ ] Edit Class/Race, leave them blank, then fill them again. Empty entries disappear from the header. Forms appear when configured; the base name can be renamed.
- [ ] Assign base STR 21 in stat setup and an equipped +3 STR bonus: the visible stat is 24 in the modified color. Type a manual base of 22: total 25 in the combined manual+modified color. Clear the manual edit: original base 21 plus gear returns. Stow the gear: the bonus disappears. Earned stat points alone keep normal base coloring.
- [ ] Open stat setup, assign typed or rolled values, and cancel once before applying. At an award level, allocation permits the recorded total with at most 2 points to one stat per award. Milestone diamonds open the reference and reflect effective scores.
- [ ] Use all four favorites, change a selection and verify it uses the source ability. Portrait framing, medallions, hit dice, bars and bottom actions remain readable.

## Resources and recovery (5 minutes)

- [ ] Add Blood scaled by VIT, then set final max 100 and min −20. Spend from 0 to −5; an automated spend below −20 is refused. Clear overrides and confirm derived values return.
- [ ] Toggle percentage display: the percent sits beside its value; fractional balances display rounded-down whole numbers. Merely saving an unrelated field must not lose a hidden fractional balance.
- [ ] Choose one bar hex color, then two for a gradient; clear them to restore the default. Enable overflow, set 105/100 and verify the value stays 105 with a readable overflow indication.
- [ ] Try manual recovery and opt-in own-turn recovery; a new turn recovers once. Disable long-rest refill for Blood and verify a long rest leaves it alone while core pools refill.
- [ ] With some missing Health, short rest with 2 hit-die uses: each roll adds VIT once, Health caps at max, and remaining uses drop by 2. A second rest shares that remaining pool. At full Health nothing is spent. Long rest refills level uses.

## Equipment, money and consumables (5 minutes)

- [ ] Add/drop catalog gear, change quantity/equip state and reopen it. Armor/AGL/defenses and inventory slots update. Two Light weapons work; a one-handed weapon plus shield works; conflicting hand gear stows. Images and compact bonus hints are visible.
- [ ] Enter 2 pc and 37 gc: total value is 2,037 gc; denominations stay as entered.
- [ ] Outside combat, equip/stow is free. In a started encounter, set DEX modifier 0: weapon, shield and armor equip/stow each cost 2 AP. A hand swap pays once; Quickdraw weapon actions are free. With no spendable AP, the change is refused without changing gear. Try a positive DEX modifier and check the cost never falls below 1 for ordinary gear.
- [ ] Use a healing potion while injured, then at full Health: successful use restores Health; the full-health attempt says so and spends no item/AP. Check a resource potion targets Blood, and a +3 STR potion shows the bonus and duration. Applied bonuses appear in Status and end/expire correctly.
- [ ] Add a Notion resistance, a custom entry and an immunity. Save/reopen and confirm the summary follows the list. Keep one resistance and one immunity to verify in combat, then remove the test entries.

## Abilities, forms and status (7 minutes)

- [ ] Add spell twice: INT gives an Active Spell with base AP 11 and Mana; FTH selects Holy power. Enter resource costs. Use with sufficient AP/pool, then insufficient AP in combat: costs are paid once or use is refused. End does not refund a successful cast. Ordinary abilities remain editable.
- [ ] Test a self-buff and restoration ability. Bonuses apply on Use, disappear on End, and never appear in Status while inactive. Uses/cooldowns and active duration update independently; manual corrections remain usable.
- [ ] Configure a form with +3 STR, portrait, token art/2×2 size, equipment preset and resource visibility. Use, switch, then End/Base: original portrait/token/gear restore, and balances/uses do not reset. Preset checkboxes keep the editor's scroll position.
- [ ] Try the same on linked tokens and on B's unlinked copy. Linked changes affect that actor's prototype/active tokens; unlinked changes affect only that token copy. Watch the transition and restoration of position/size.
- [ ] On a test form, delete a formerly snapshotted equipment item and switch again: no repeated warning or form oscillation. Failed switches must not leave a bonus active.
- [ ] Set a resource threshold above 100. Crossing upward asks to enter; crossing back asks to end. Declining leaves the form active. An unrelated edit must not repeatedly reopen the prompt.
- [ ] Set a stored Maximum bonus, then zero it. Add an effect bonus and confirm it applies to the chosen base. At 101/100 with overflow enabled, trigger a form that sets the cap to 200 with a blank Above threshold. Confirm 101/200 without oscillation, then End and confirm 101/100. Repeat on an unlinked token.

For the final read-only spot-check, use a development-world form configured with an optimized WebP token image. Use a disposable copy to check the visible 2×2, scale 1.15, 1.25-second transformation. Keep the PNG and old macro until that check passes.

## Existing combat integration and persistence (6 minutes)

- [ ] Use +0 CHA Command from A to **B · Character**: spend 5 own AP, offer 2, and B's displayed total rises by 2 above its ordinary AP. A 6-AP ability uses the 2 Command first, then 4 ordinary AP. Repeating an old Receive card does not refill it. Test the separately labeled unlinked token recipient once and verify only that copy changes.
- [ ] Add test combatants, start combat and advance turns: incoming AP/reactions refill once. A normal stat roll shows die + modifier; advantage/disadvantage identifies the kept die. Wonder consumes once per result, allows a new reroll to use Wonder again, and refuses use at zero.
- [ ] Smoke-test an equipped attack, reload and the Block/Dodge/Parry dialogs. Buttons stay visible and scrollable. The automatic exchange updates Health when enabled; the sheet and manual attack-card controls still work for table rulings.
- [ ] Refresh and reopen: notes, favorites, resource settings, costs, form configuration and active effects persist. A real character looks unchanged apart from the intended features.
- [ ] If available, an owner player can edit/use their actor; an observer can read it without gaining edit controls. Report this as **not tested** if using GM only.

## Combined combat play-through

Use the disposable scene and a real player. Keep an active GM connected. Use opposing token sides, one player-owned linked combatant, and an unlinked combatant. Record each token's starting Health, AP and reactions separately from its sidebar actor. See the [automatic exchange](COMBAT.md#resolution) and [opportunity attacks](COMBAT.md#opportunity) for details.

- [ ] Start an encounter and advance through a full round. AP and reactions refill, and enabled resource recovery runs once on the incoming character's turn. A linked token and its sidebar sheet match. The unlinked token's changes stay on that copy.
- [ ] Have the player Alt-click a target with their own token selected, then resolve a normal weapon hit. Check the defender receives the prompt, can cancel or respond, and spends the correct reaction. Compare the result card with actual Health: Resistance → Armor Rating → Block → Overwhelming Force where applicable. Try a matching immunity and confirm no damage.
- [ ] Try a save/area attack and a targeted heal. Check the selected targets, save result and actual Health on each token. With Bleeding automation enabled, actual healing ends Bleeding. Test **Undo** on a disposable result and verify the card and Health agree.
- [ ] Use **Resolve by hand** on a fresh exchange. Confirm it exposes the manual controls without automatically applying damage. Leave the world's usual settings in place.
- [ ] Move within and out of an armed enemy's reach. Check movement AP, the warning, and that an accepted opportunity attack spends one reaction and no AP. The automatic exchange skips defenses for that hit. Check completed trails clear and previews still draw.
- [ ] On a disposable character, check 0 Health, the next Bleeding Out turn, stabilization and recovery. After combat, try treatment on a stabilized character: 1 Health, one result, and native waking/Trauma. Verify the other actor or token copy did not change.
- [ ] Confirm the player can use their own sheet and answer its prompts but cannot edit a character they only observe. Refresh both clients and verify saved values and forms persist. Record which linked, unlinked and permission cases were actually exercised.

### WB-004 weapon exchange on the test scene

Use the linked A as the player defender and unlinked B as the GM attacker. Before combat, put an ordinary one-handed melee weapon in B's hand and place the tokens in reach. Give A armor with a known positive Armor Rating and an equipped shield. For the Parry exchange, use effective DEX 21 or higher on disposable A and ensure Parry is unused this round. Avoid special weapon properties, matching Resistance or Immunity for this first comparison. Record the weapon, attack AP cost, A's Armor Rating and the current automation settings.

Start the encounter on B's turn. The GM selects B and Alt-clicks A. On an ordinary hit, the prompt should reach A's player. Use a fresh attack and available reaction for each row. Advance turns as needed and record balances after refills, immediately before each attack. If the weapon misses, record the miss and try again.

| Player response | Expected result for this setup |
| --- | --- |
| Dodge | A spends one reaction when spending is enabled. A total above B's attack total avoids all damage. A tie or lower continues the exchange. Use a non-natural-20 hit for this check. |
| Let it hit, then Block | Use a hit with damage left after armor. A spends one reaction for Block. Health loss equals rolled damage less Armor Rating and Block, with a minimum of zero. |
| Parry | With the prerequisite gear, DEX and reaction available, A can choose Parry. Beating the attack total prevents damage for this ordinary weapon. Record the actual roll and outcome. |

For each row record the attack and defense totals, raw damage, armor and Block applied, and expected versus observed Health loss. Compare the public result card and A's Health and reactions between GM and player. On the GM client record B's token AP before and after and verify its sidebar actor retained its original AP. Reload both clients after the last exchange. Make one deliberate Health correction on A, confirm both clients show it after refresh, then restore the prior value. Stop at the first mismatch and record the side, action and values.

#### Parry in two started encounters

After the ordinary WB-004 check, use the same linked A as a combatant in two disposable started encounters in **Worlds Beyond — Development Testing**. On both clients select the second encounter. Have A spend Parry in that encounter, leave the first encounter's Parry unused, and manually restore one reaction without advancing the round. The sheet should show Parry used. Have B land an ordinary hit against A and record whether the player's automatic defense prompt still offers Parry. The terminal reproduction offered it.

For the reverse check, reset A's Parry use in the second encounter using the sheet, select the first encounter and spend Parry there. Restore one reaction, select the second encounter again on both clients and repeat the hit. The sheet should show Parry available. The terminal reproduction omitted it from the prompt. Record the encounter, round, sheet state and offered buttons for each attempt.

#### Strike Undo after Death's Mercy

In **Worlds Beyond — Development Testing**, use a disposable defender at 5/100 Health with a Death Threshold of 20 (for example, level 5, effective VIT 15 and zero Trauma). Enable death automation. Use an ordinary weapon without Bleed, leave the defender with zero reactions and keep the turn fixed. With automatic damage on, resolve a hit dealing more than 15 damage after mitigation. Record that amount and compare Health on both clients. Death's Mercy should leave −10 Health, a loss of 15.

Manually change Health to −12 and use **Undo** on that strike's result card as GM. Both clients should show 3 Health after refresh. Record the actual value and card text. Repeat from the same starting state on a fresh disposable defender with automatic damage off, using **Apply** before the correction. With 30 damage after mitigation, the automated probe ended at 18 Health on both paths.

### WB-005 movement, positioning and opportunity attacks

Use the unpaused WB-003 Test Scene with the GM and player connected. Start combat on the player-owned A's turn. Use a 5-ft square grid, clear terrain, ordinary walking, equal starting elevations and a fresh turn. Equip both tokens with ordinary 5-ft melee weapons without Reach or Bulwark. Give each a reaction. For easy AP arithmetic use 5 ft/AP on disposable A, normal armor, no Surge or Command AP and no movement conditions. Leave movement AP, collision, range checks and opportunity warnings enabled.

| Check | What to try and what to record |
| --- | --- |
| Off-turn confirmation (updated build) | Give B the turn. As the player, drag A one clear square away from enemies. Choose **Cancel**, then try closing the popup. Both clients should show A in its original square with the original AP. Repeat and choose **Move anyway**. Both clients should see A move once with the same AP. On A's own turn the same move should use normal movement AP without the off-turn popup. Also check GM repositioning and moving after the encounter ends. |
| Ally passage and AP | Set B to Ally (green). Starting adjacent, try to stop on B. A should stay put and spend 0 AP. Walk two squares straight through B onto an empty square. A should spend 2 AP. |
| Enemy and reach | Switch B back to Enemy (red). Try walking through B; A should stay put with the same AP. Target B with a normal melee attack at 5 ft, then at 10 ft. At 5 ft the target is in reach. At 10 ft the attack should ask for confirmation. Cancel before rolling. |
| Stay or move | Start adjacent with B armed and ready. Move A away from B to 10 ft. Choose **Stay**; A should stay put with the same AP and B should keep its reaction. Repeat and choose **Move anyway**, then have the GM choose **Let them go** for B. A pays for the step and B keeps its reaction. |
| Take the attack | Return A to the adjacent square and repeat the departure. This time choose **Attack with**, leave **Spend a reaction** ticked and roll. B spends one reaction and zero AP. The mover gets no defense prompt. Compare position, AP, reactions and the result card on both clients, then refresh. |
| Elevation fix (updated build) | With B at ground level, plan one move with a waypoint in B's square at 0 ft and the next in a clear square at 10 ft elevation. The ground-level enemy should block the move before AP is spent. Raise only B to 10 ft and repeat the same route. A should pass underneath B and finish in the clear square. |

Record the first mismatch with the step, client, AP and reactions before/after. Use fresh turns or GM Displace between attempts when needed. Keep Parry as a separate WB-004 ordinary-attack check.

### WB-006 form placement and resource overrides

Enable **Tokens block movement** in the disposable development world. Give A a form with a distinct portrait, 2×2 token size, a visible transition (for example 1.5 seconds) and a resource maximum of 200. Start with a 1×1 token and a resource at 40/100. Note A's starting AP and form uses.

- **Cramped.** At the top-left edge of the playable scene, place two linked copies of A in squares 1 and 3 of the top row, leaving square 2 empty. Place a visible blocker of the same elevation in square 4. Keep the row below clear. Activate the form. Both 2×2 copies would need square 2. Expect a warning, two original-size tokens, the base portrait, 40/100 and the original AP and uses.
- **Clear.** Move the blocker away and retry. Both copies should grow beside each other. Check the portrait and 40/200, then manually change the current value to 35. Refresh both clients and check 35/200. Choose Base; expect the original portrait, both tokens back to 1×1 and 35/100.
- **Unlinked.** Activate the form from an unlinked copy's token sheet in open space. Check size, portrait and resource on that copy, then reload and choose Base. The sidebar actor and its linked copies should keep their previous values.
- **Linked token placed during the form.** In the development world, activate the 2×2 form on A, then drag A from the Actors sidebar into an open space on the same scene. Confirm the new token is linked and has the form art and size. Have the GM view another disposable scene and choose Base on A's sidebar sheet there. Return to the first scene and refresh both clients. Record the new token's size and art alongside the original's. Expect the new copy to use the 1×1 base prototype art. A fixture retained the 2×2 form art on this copy. Repeat with the GM staying on the first scene as a control.

## Status register

- [ ] In the development world, open Status on an owning player and GM client. On a disposable character apply Prone and Frightened, link Frightened to a source, and check the source name on both clients.
- [ ] Use Stand up in test combat and verify its AP cost, removal of Prone and updated count. End the last condition and confirm its section disappears while the other sources remain.
- [ ] Check a timed ability or consumable and an equipped bonus together. Open the equipment source and confirm the row has no End button. As an observer, verify that condition and End controls are disabled.

## Ability cards

- [ ] On a disposable character, filter to an active ability, open its Details and use it during test combat. Verify AP, any configured resource, and uses on both the GM and owning player sheets. Reload and compare balances. End a sustained ability.
- [ ] Switch to a form and back to Base. Verify form-specific abilities, the option to show abilities from other forms, visible pools, and the saved form loadout. Check an unlocked milestone and its manual uses tracker.
- [ ] As an observer, browse the card filters and rule references. Confirm that spending, creating and deleting remain disabled.

## Notes folio

- [ ] As the owning player, add two paragraphs to Backstory and Notes on a disposable character. Switch tabs, reopen the sheet and refresh. Compare the line breaks and full text on the GM sheet.
- [ ] As an observer, read the same fields and confirm the text is read-only and the DM activity log is hidden. Resize the sheet until the two panels stack.

## Equipment folio

- [ ] In the development world, equip a heavy chest and a light hood on an owned actor. Both clients should see plate shoulders and a hood. Swap the chest to light, stow the hood, then reopen both sheets. Check the vest and bare head against the slot labels.

- [ ] As an owning player in the development world, open Equipment on a disposable character at the usual window width. Equip and remove a carried armor piece. Check the labeled slot, corresponding diagram marker and Armor Rating on both the player and GM sheets.
- [ ] Equip a two-handed weapon. Check both hand labels, open and cancel Attack, then stow it. Check inventory capacity and the backpack and coin controls. Refresh both clients and confirm the resulting loadout and balances.
- [ ] With 1 platinum, 2 gold, 3 silver and 7 copper on a disposable character, expect 1,002.37 gc. Refresh the GM and owning player clients and verify all four counts. Clear copper and confirm the total drops to 1,002.3 gc.
- [ ] During a test combat, draw and stow a weapon with a known AP cost. Compare the charge with the existing equip rule. As an observer, confirm that viewing a loadout leaves editing controls disabled.

## Report and sign-off

For each failure send: actor or token copy, tab/button, values before/after, expected result and any warning/screenshot. A short report such as “0.38.24, B Character, Command: 17 stayed 17 after receiving 2” is enough. You can stop at the first repeatable defect; do not keep spending real resources to reproduce it.

- [ ] No unresolved sheet defects from this checklist.
- [ ] Untested player/linked-token cases are listed explicitly.
- [ ] The combined combat play-through is recorded; any failures or cases not tested are listed.
- [ ] User approves the sheet and combat audit before optional effects/module work.
