# Worlds Beyond decisions

These project decisions come from the owner’s supplied [instructions](../AGENTS.md) and the November 24, 2026 *Master Development Plan (Revised)*, especially pp. 3, 8–10 and 13. A repository default is evidence of current behavior. A gameplay ruling needs an approved source.

| Settled decision | Consequence for this project |
| --- | --- |
| Foundry is the VTT. The former website is frozen. | Extend Foundry’s sheets, tokens, combat tracker and chat. Rely on native accounts, permissions, saves and synchronization. |
| Automate approved calculations by default and preserve manual control. | Record whether a value is derived or deliberately overridden when investigating discrepancies. |
| Pin the supported build and separate development and campaign worlds. | Use the version in AGENTS.md and two clients with distinct GM and player roles for custom combat, movement, transformations and resources. |
| Worlds Beyond is the base framework. Weavecasting is moving onto its AP framework. | The final amendment resolves the earlier AP-mapping dependency. Integration follows core stability. Reuse component definitions, allow project-specific values, and defer rules profiles until a concrete difference warrants one. |
| Development is scoped and reviewable. | The plan caps concurrent implementation tasks at two and the owner review queue at three. Bounded batches may contain up to three related ready tasks. |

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

Record the date, rule source and owner ruling here when resolved. [WB-007](BACKLOG.md#wb-007--resolve-condition-and-defense-rule-discrepancies) tracks the comparison.
