# Working on Worlds Beyond for Foundry

For Claude, Codex and other assistants. This repository is the Worlds Beyond homebrew as a **Foundry VTT v14 game system**. Read `README.md` and `docs/ROADMAP.md` first. Work on the roadmap in order unless the user says otherwise. Full gameplay rules live in Notion → D&D > Game Systems. Weavecasting is separate.

The Worlds Beyond website (`immortalwarlock427-debug/Worlds-Beyond`) is a separate project. Its rules code (for example `js/combat-core.js`) can be ported here, but don't edit that repository from this one.

Before changing sheet presentation or interaction, consult the v9 Archive character sheet and the approved page mockups for layout and palette. The former website's UI source remains a reference for behavior. Show one stat score: effective at rest, base while editing. Earned level-up stat points are part of that base and keep its normal color. Gear/effect adjustments use teal, direct edits apricot, and a manually edited score with a gear/effect adjustment rose. Lit 21 and 28 milestone markers are purple. Notion remains the rules authority.

- **Trust-based character sheet:** players may customize and correct values. Don't add anti-cheat or unsolicited gameplay restrictions.
- **Automate by default, allow opting out:** when a rule can be automated, apply the correct value by default so play feels like a video game (for example, heavy armor makes each square cost 10 ft of movement). Give every automation a way to switch it off or override it, such as a world setting, a per-action checkbox or a sheet override, so the GM can still make loose rulings when something comes up.
- **Desktop priority:** the user deprioritized phone support on 2026-11-02. Validate desktop Foundry and ordinary window resizing. Keep the existing narrow layout, with phone-specific work deferred.
- **Requested Wonder behavior:** using Wonder requires at least one current use and consumes each roll result only once. Its new reroll result may use Wonder again. Keep the sheet's manual pool corrections editable.
- Reflect the actual rules in Notion. Critically evaluate changes and explain contradictions and consequences. Use 1.5× or 150% notation.
- Build in small steps: get one part of the sheet working and looking right in Foundry before adding the next.
- Use the GitHub noreply email for commits (`314470577+immortalwarlock427-debug@users.noreply.github.com`). Pushes with a private email are rejected.

## Two assistants, one repository

- Never edit `main` directly. Fetch the latest main and create `claude/<task>` or `codex/<task>`. Check other open PRs first. **One branch and PR per task.**
- Prefix every commit and PR title with `Claude:` or `Codex:`, explaining **why**. Use **one commit per logical change**, not one per file.
- Don't force-push main, reset or discard another assistant's work. Work in separate clones or worktrees if sharing a machine.
- Preserve both intentions in noncontradictory conflicts. Ask the DM before resolving conflicting game rules.
- Test before opening a PR. Merge only after the user reviews and approves.

## Foundry guardrails

- **Target Foundry v14** (currently build 365). Use ApplicationV2 sheets (`HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2)`), `foundry.abstract.TypeDataModel` data models and namespaced APIs (`foundry.documents.collections.Actors`, `foundry.applications.*`, `foundry.dice.Roll`). Don't use deprecated globals or AppV1 sheets.
- **Never change the system id `worlds-beyond`.** Worlds are tied to it, and renaming it breaks them.
- Data model changes affect actors that already exist. Prefer adding fields with sensible `initial` values. Renaming or removing a field needs a migration, so ask the user first.
- Bump `version` in `system.json` with each merged release.
- Keep the folder layout shallow (`module/`, `templates/`, `styles/`, `tests/`, `docs/`, `packs/<name>/`). Claude copies files into the user's Foundry folder and can reach up to about 6 folders below the system folder.
- No build step. Foundry loads the files in this repository as they are.
- Rules math lives in Foundry-free modules (like `module/stats.mjs`) so it can be tested with `node --test`. Sheets and Foundry hooks import from them and don't repeat the math.
- Scope all CSS under `.worlds-beyond` so it can't restyle Foundry's own windows or other systems.
- Match the v9 Archive sheet in deep violet: violet backgrounds, lavender accents, Marcellus SC and Alegreya Sans.

## Testing

- Source uses two-space indentation. Format JavaScript modules/tests with Prettier 3.6.2 and the repository config (`npx --yes prettier@3.6.2 --write "module/*.mjs" "tests/*.mjs"`). This is an optional development tool, not a build step or runtime dependency.
- Edit Foundry Handlebars templates directly: expand long opening-tag attribute lists, but preserve helper expressions, attribute values and surrounding text/inline whitespace. Templates are excluded from Prettier to protect rendering behavior.

- Run `node --test` before every PR.
- Changes to sheets or styles need checking inside Foundry itself. Note in the PR what was checked in Foundry and what wasn't.

## Installing into Foundry

The user's Foundry runs from `%LOCALAPPDATA%\FoundryVTT\Data\systems\worlds-beyond`. It is a plain copy, not a git clone.

When Codex opens or updates a PR that changes the installable system, install its exact tested commit for owner review. Documentation-only changes are exempt from installation. Before a system install, back up the existing package under the sibling `Foundry-backups` directory beside the primary checkout and verify the backup. Preserve unrelated files. Never write to world or actor data or program binaries during installation. Verify the installed files against the tested commit and report the PR, system version and backup location. Ask the user to restart Foundry and refresh player browsers. The user tests and merges.

Automated pull-request checks run `npm test` (the same `node --test` suite) on Node 24, with no dependencies or build step. The workflow also checks pushes to main; it has read-only repository permissions. Passing CI does not replace the live Foundry sheet audit.

## Schema migrations

`module/migrations.mjs` registers the hidden world `schemaVersion` and runs from `ready` on the one active GM. Storage schema version is currently 0: the empty migration list makes no document or settings writes. Release version bumps do not change the storage version.

Before adding a real migration, obtain the user's approval for renamed/removed model fields, require a verified world backup, add ordered idempotent steps and tests for old actors, embedded/unlinked-token actors, world items and relevant packs. Advance `schemaVersion` only after a step succeeds; a failed step must be safe to retry. Never decrease a saved schema version. This scaffold does not authorize migrations or automate world backups.

## Project scope and approval

Act as lead Foundry system developer, architect, technical reviewer and testing assistant. Prioritize a campaign-ready character sheet and core combat loop. Use native Foundry features and keep gameplay calculations separate from presentation where practical. The former website is frozen and can be consulted for interface references.

Approved tabletop rules and dated owner decisions define gameplay. Record conflicts and distinguish approved, proposed and unresolved mechanics. Defer Weavecasting until core stability. Preserve base values, derived modifiers and deliberate manual overrides when automating play.

At intake, inspect Git status, relevant records, existing implementations, dependencies and regression risks. Set acceptance criteria before changes. Extend existing systems, preserve unrelated work and existing data, and keep each change within the assignment. An explicitly assigned batch may contain up to three related ready tasks in dependency order. The plan limits concurrent implementation tasks to two and the owner review queue to three. Document blocked decisions and continue independent authorized work.

Approved implementations, rule-preserving fixes, tests, documentation and small related architectural improvements can proceed independently. Obtain owner approval for changes to canonical rules or information, substantial redesigns, major dependencies, breaking character data changes, removal of major functionality, destructive or irreversible actions, changes to unrelated projects and edits to this file. Leave merges to the owner. Never expose credentials or secrets.

For substantial work, update the [project records](README.md#project-records). Report changes and files, test commands and results, limitations, approval decisions and the next task. Check edge cases, console errors, permissions, GM/player synchronization and persistence where relevant. Use a designated disposable development world for gameplay testing. Never test destructive changes in the live campaign. Distinguish source inspection, automated results, manual observations and owner sign-off. A task is complete when its acceptance criteria are met, relevant tests have run or their limits are recorded, regressions have been considered and records are current.
