# Worlds Beyond decisions

These project decisions come from the owner’s supplied [instructions](../AGENTS.md) and the November 24, 2026 *Master Development Plan (Revised)*, especially pp. 3, 8–10 and 13. A repository default is evidence of current behavior. A gameplay ruling needs an approved source.

| Settled decision | Consequence for this project |
| --- | --- |
| December 7, 2026. The owner chose Notes layout A with extra writing space. | Use a compact left column for Particulars and give about three quarters of desktop space to Backstory and Notes. |
| December 7, 2026. The owner approved the supplied armor cutouts for the Equipment figure. | The chest artwork includes shoulders and upper sleeves. Arm guards cover the forearms. Each piece follows its own equipped weight. |
| December 6, 2026. The owner selected Equipment layout A. | Use the supplied v9 figure between ten worn slots, followed by both hands and full-width inventory. |
| Track all four v9 denominations on Equipment. | One platinum equals 1,000 gold, one gold equals 10 silver, and one silver equals 10 copper. [Economy & Pricing](https://app.notion.com/p/41ac72092efb81a1adbbcc76f879a2d6) |
| The owner selected layout C for Abilities on December 6, 2026. | Place costs, uses and actions on filterable cards, with pools visible above the grid. |
| The owner selected Status layout A on December 7, 2026. | Group active effects in a register with the timer and available actions on each row. |
| Foundry is the VTT. The former website is frozen. | Extend Foundry’s sheets, tokens, combat tracker and chat. Rely on native accounts, permissions, saves and synchronization. |
| Automate approved calculations by default and preserve manual control. | Record whether a value is derived or deliberately overridden when investigating discrepancies. |
| Pin the supported build and separate development and campaign worlds. | Use the version in AGENTS.md and two clients with distinct GM and player roles for custom combat, movement, transformations and resources. |
| Worlds Beyond is the base framework. Weavecasting is moving onto its AP framework. | The final amendment resolves the earlier AP-mapping dependency. Integration follows core stability. Reuse component definitions, allow project-specific values, and defer rules profiles until a concrete difference warrants one. |
| Development is scoped and reviewable. | The plan caps concurrent implementation tasks at two and the owner review queue at three. Bounded batches may contain up to three related ready tasks. |

## Character sheet look — December 6, 2026

The owner chose the purple of the v9 Archive character sheet over the website's navy and brass. Each page is mocked up before it is built. For the Character page the owner chose the Night Folio mockup: four archetype panels (Tank, Elusive, Tactician, Leader) around the arched portrait. The Turn Ledger mockup is the fallback if the page holds too much.

Score colors: untouched scores are cream (`#F3EBDD`), gear or effect adjustments teal (`#5FD0C0`), direct edits apricot (`#F2B583`), and edited scores that gear also adjusts rose (`#F08FB6`). Lit 21 and 28 milestone markers are purple (`#8F6FD0`).

Fonts: the owner approved switching to the v9 fonts, Lora and Source Sans 3, downloaded from Google Fonts. They replace Marcellus SC and Alegreya Sans, whose numerals read as letters (10 looked like IO).

## Player movement outside a combatant's turn

On November 25, 2026 the owner requested a confirmation when players move out of turn. Cancel is the default. Move anyway permits exceptional movement under the existing off-turn AP rule.

## Long-rest conditions

On November 25, 2026 the owner approved clearing active conditions on a long rest, explicitly retaining death and the established two-level Exhaustion recovery. The rule applies to the resting character. The world setting **Clear conditions on long rest** defaults on.

## Workspace decision

On November 24, 2026 the owner approved the source repository as the primary development workspace and the consolidation of the planning records here. The original folders remain historical copies. Documentation-only changes are exempt from Foundry installation. The existing verified backup and tested-commit workflow applies to system changes.

## Rules awaiting reconciliation

The plan requests owner decisions on bleeding, burning, unconsciousness and the exhaustion rework. The source already contains condition and exhaustion code. Check each behavior against the latest approved rule before classifying it as missing or proposing a change.

- **Advantage and disadvantage:** how should they combine when both apply? The current default cancels them to Normal; dice remain editable.
- **Prone and exhaustion:** should the movement penalties stack to ×4 (400%)? The default uses the larger penalty, ×2 (200%), with an explicit setting to multiply.
- **Half Health:** at exhaustion level 8, should a halved maximum round up or down? Keep the documented current calculation and the maximum override until decided.
- **Opportunity interception:** can an ally within reach Parry or Block an opportunity attack aimed at someone else? The target cannot use those defenses, and automatic resolution currently offers no ally interception.

### WB-007 source comparison, November 26, 2026

The following examples describe Foundry 0.69.0 at `411312a`. Each row still needs an owner ruling. The tests establish what players see under the current defaults.

| Case | What the tabletop source specifies | Current Foundry result and decision |
| --- | --- | --- |
| Mixed attack dice | Invisibility grants advantage to the attacker, Poisoned gives it disadvantage, and a Stunned target grants advantage. The status entries specify each effect individually. [Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38) | An invisible, poisoned attacker attacking a stunned target gets Normal despite two sources of advantage. The dice selector allows correction. Decide how opposing sources combine. |
| Prone at Exhaustion 4 | Prone and Exhaustion 4 each double movement cost. The exhaustion progression explains how its own levels accumulate. [Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38) · [Exhaustion Effects Explained](https://www.notion.so/351c72092efb81179300c9b271b8960f) | A clear step normally costing 1 AP costs 2 AP with both penalties, assuming no free or banked movement. Enabling **Multiply Prone and exhaustion movement penalties** makes it 4 AP. Decide which value should be the default. |
| Odd Health maximum at Exhaustion 8 | Level 8 halves maximum Health and caps current Health at that maximum. The entry gives no rounding direction. [Exhaustion Effects Explained](https://www.notion.so/351c72092efb81179300c9b271b8960f) | At level 5 with VIT 21, a full 105 Health becomes 52/52. Rounding up would give 53/53. A final maximum override still takes precedence. Decide the rounding direction. |
| Ally protecting the target of an opportunity attack | The rule expressly bars the target from Dodge, Parry and Block. The Parry and shield Block rules ordinarily allow protection within 1 AP of movement. The opportunity clause does not address that ally. [Defenses](https://www.notion.so/406c72092efb81088e3be6e9d3b2c44d) | A mover leaves reach beside a shield-bearing ally with an available reaction. Foundry skips the mover's defenses and offers the ally no interception. Decide whether an otherwise eligible ally can Block or Parry this attack. |

The broader condition items in the master plan already have rules and implementations. A level-5 source inflicts 2d4 Bleeding or 2d6 fire damage from Burning at turn start, bypassing Armor Rating. Healing ends Bleeding, and putting out flames costs 5 AP in combat. Entering water ends Burning through manual removal. A damage knockout at 0 Health persists through further damage while the creature is alive and wakes on healing to 1. At Exhaustion 6 the total AP reduction becomes 4. These examples can be used in the desktop audit. [Status Effects Explained](https://www.notion.so/351c72092efb812098ded266c9753a38) · [Death and Dying](https://www.notion.so/707a548ff2354d0ba02e7979ca9bda1c) · [Exhaustion Effects Explained](https://www.notion.so/351c72092efb81179300c9b271b8960f) · [Foundry combat guide](COMBAT.md#conditions)

Record the date, rule source and owner ruling here when resolved. [WB-007](BACKLOG.md#wb-007--resolve-condition-and-defense-rule-discrepancies) tracks the decisions.
