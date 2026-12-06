# Worlds Beyond for Foundry VTT

The Worlds Beyond homebrew as a Foundry VTT v14 game system, verified against build 365. Rules come from Notion → D&D → Game Systems; the original Worlds Beyond website supplies interface references.

## Character sheet

- **Stats and identity:** eight stats, rolls/Wonder, milestone references, roll-and-assign setup, level-up points, editable identity and notes. A circular portrait, live medallions and four favorite abilities form the Character overview. [Sheet guide](docs/SHEET.md)
- **Resources and rests:** Health, AP, reactions, Wonder, optional Mana/Holy power and custom pools; final maximum/minimum overrides, overflow, percentage displays, solid/gradient colors and configurable recovery. Short rests spend level-based hit dice with VIT; long rests refill them. [Resources](docs/RESOURCES.md) · [Rests](docs/SHEET.md#core-numbers-short-rests-and-hit-dice)
- **Equipment:** native Items, catalog, a website-style paper doll (armor, amulet, belt, two rings, Strapped weapons and both hands), compact inventory, currency, hand-gear rules, equipped bonuses, consumables and combat equip/stow AP. Seven supplied illustrations use WebP thumbnails. [Equipment guide](docs/EQUIPMENT.md)
- **Abilities and forms:** editable abilities, spell presets, costs, restoration, bonuses, durations, uses/cooldowns, resource triggers, form portraits/token transformations and saved loadouts. Status shows active sources. [Abilities and forms](docs/ABILITIES-FORMS.md)
- **Combat:** targeted weapon attacks, abilities and areas can resolve defenses, resistance, immunity, damage and healing through the active GM. Movement AP, opportunity attacks, Command and turn refills are implemented. Manual defenses and resolution remain available. [Combat guide](docs/COMBAT.md)
- **Interface:** Infinite Archive navy/brass styling, bundled fonts, separate tabs, optional rules/help and editable corrections. Desktop use and ordinary window resizing are the priority.

The next step is the [desktop character-sheet audit and combined combat play-through](docs/CHARACTER-SHEET-AUDIT.md). Use a player client and disposable linked and unlinked tokens. The audit remains unsigned; additional visuals and module integrations can wait until after it. See the [roadmap](docs/ROADMAP.md#remaining-work-checkpoint).

## Installing and testing

Copy the system into `%LOCALAPPDATA%\FoundryVTT\Data\systems\worlds-beyond`. Back up the existing system first, preserve unrelated files, restart Foundry and refresh player browsers. Keep the system ID and folder name `worlds-beyond`. Install the tested commit for system-changing PRs so the owner can review it before merging. Documentation-only PRs are exempt. The owner handles merges.

With Node 24 or later, run `npm test` or `node --test`. There are no dependencies or build step. GitHub Actions runs the same regression suite on PRs and main. Passing it does not replace the live Foundry audit.

## Repository layout

- `module/`: native models, sheets, hooks and small rules modules. `*-core.mjs` generally contains Foundry-free projections/rules; `*-actions.mjs` adapts dialogs and chat. Pure modules such as `stats.mjs` and `attacks.mjs` also hold rules math.
- `templates/`: shallow Handlebars files, including native character header/tab parts and dialogs.
- `styles/`: system-scoped sheet/chat styles.
- `icons/`, `fonts/`: local visuals, optimized thumbnails and licensed theme fonts. Original image paths remain available for compatibility.
- `tests/`: dependency-free Node rules and adapter regressions. Foundry APIs are mocked where needed.
- `docs/`: consolidated topic guides, the roadmap and one release audit. Short files under older names are compatibility links to the current sections.
- `.github/workflows/`: PR test automation.
- `system.json`: system manifest; `en.json`: English labels.

Contributor workflow, schema compatibility and installation rules are in [AGENTS.md](AGENTS.md).

## Project records

Open the checkout containing this README, `system.json` and `.git` as the development workspace. The former planning folder is a historical setup snapshot. The installed package is the Foundry deployment target.

| Record | Use |
| --- | --- |
| [Contributor instructions](AGENTS.md) | Workflow, approvals, compatibility and installation |
| [Roadmap](docs/ROADMAP.md) | Milestones and release gates |
| [Backlog](docs/BACKLOG.md) | Assignments, status, dependencies and acceptance criteria |
| [Progress](docs/PROGRESS.md) | Verified results, blockers and next handoff |
| [Decisions](docs/DECISIONS.md) | Approved decisions and outstanding rulings |
| [Changelog](docs/CHANGELOG.md) | Significant project changes |
| [Testing](docs/TESTING.md) | Supported environment and evidence to collect |
| [Desktop audit](docs/CHARACTER-SHEET-AUDIT.md) | GM/player play-through and owner sign-off |
