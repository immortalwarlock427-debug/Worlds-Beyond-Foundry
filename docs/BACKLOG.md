# Worlds Beyond backlog

Tasks are ordered by dependency and campaign impact. Paths in the task descriptions are relative to the repository root. See [progress](PROGRESS.md) for dated evidence and the [desktop audit](CHARACTER-SHEET-AUDIT.md) for play-through steps.

### Notes folio review

The owner reports worn armor artwork works. Review the [Notes text and permissions checks](CHARACTER-SHEET-AUDIT.md#notes-folio) on the development build.

### Status register review

The owner reports the register works. The next Equipment review is the [mixed armor swap and reload](CHARACTER-SHEET-AUDIT.md#equipment-folio).

Layout A is ready for the [two-client condition and timer checks](CHARACTER-SHEET-AUDIT.md#status-register).

### Abilities card review

Layout C is ready for the [owning player and observer checks](CHARACTER-SHEET-AUDIT.md#ability-cards) in the development world.

### Equipment folio review

Layout A and four-denomination currency are implemented for owner review. Run the [Equipment folio checks](CHARACTER-SHEET-AUDIT.md#equipment-folio) on a disposable actor in the development world.

### WB-001 — Establish the source baseline

- **Priority / status / assignment:** High · Complete · Evidence in [progress](PROGRESS.md#wb-001-source-baseline).
- **Objective:** Identify the review revision and map the planned features to existing evidence before selecting any implementation work.
- **Dependencies:** Read access to the located checkout. Record any uncertainty about upstream separately.
- **Files:** `system.json`, `README.md`, `docs/ROADMAP.md`, `docs/CHARACTER-SHEET-AUDIT.md`, `module/`, `tests/`.
- **Acceptance criteria:** Record the commit, branch and working-tree state. For sheet, combat, movement, forms and resources, cite the implementation or document the search, identify existing tests and flag unsigned scenarios. Classify findings as defects, unfinished features, quality-of-life items or later ideas where evidence permits.
- **Testing:** Check every cited file and compare the source and installed manifests. This is a read-only assignment. Record code presence and runtime evidence separately.

### WB-002 — Record an automated regression baseline

- **Priority / status / assignment:** High · Complete · [Regression results](PROGRESS.md#wb-002-automated-regression-baseline).
- **Objective:** Determine how the existing suite performs at the recorded source revision.
- **Dependencies:** WB-001 and Node 24 or later.
- **Files:** `package.json`, `tests/`, `.github/workflows/tests.yml`.
- **Acceptance criteria:** Record the command, revision, Node version, exit code, pass/fail/skip totals and names of failing tests. Identify which command CI uses.
- **Testing:** Run the documented suite from the source root. Rerun any failing test in isolation and attach its output. Leave fixes for a separately assigned task.

### WB-003 — Identify a safe two-client test environment

- **Priority / status / assignment:** High · Complete · GM setup and owner-reported player permissions verified.
- **Objective:** Identify the development world and roles for campaign-safe verification.
- **Dependencies:** Owner designation of a disposable world, GM access and a player-role session.
- **Files:** `system.json`, `docs/CHARACTER-SHEET-AUDIT.md`.
- **Acceptance criteria:** Record the world, Foundry build, system version, enabled modules and roles. Identify disposable actors, one linked token and one unlinked copy for the audit.
- **Testing:** Open the test scene in both sessions. Confirm the player can open their assigned actor and sees the expected token permissions. Use only the designated development world.

### WB-004 — Verify one complete combat exchange

- If Health saves and the strike card fails to save, retrying Apply or Undo must apply the Health change only once. The [retry probe](PROGRESS.md#retry-after-a-strike-card-fails-to-save) reproduced duplicate changes on an uncapped hit.

- **Strike Undo after Death's Mercy:** A result card can restore more Health than a capped hit removed. This occurs with automatic damage and with GM Apply. The [four-case reproduction](PROGRESS.md#wb-004-strike-undo-after-deaths-mercy) includes a later sheet correction. Verify the capped case in the development world. A fix must retain the actual loss for each application, reverse it once and preserve intervening Health changes.
- **Priority / status / assignment:** High · In progress · Focused automated tests passed. The owner reported a live Parry success on December 6, 2026. Dodge, Block and the two-client comparison are pending.
- **Objective:** Verify a targeted attack from sheet input to persisted AP and Health.
- **Dependencies:** WB-001, WB-003 and approved combat values for the chosen actors.
- **Files:** `docs/COMBAT.md`, `docs/CHARACTER-SHEET-AUDIT.md`, `tests/attack-defense.test.mjs`.
- **Acceptance criteria:** Record the expected and observed attack, reaction, Armor Rating, damage, AP and Health. Identify the first failed step or record a pass for each defense exercised.
- **Testing:** Repeat with Dodge, Block and Parry. Compare chat and actor values on both clients, then reload. Check one manual correction on a disposable actor.
- **Open defect in automatic Parry:** When the same defender belongs to two started encounters, the prompt can read the round-use flag from the other encounter. [Four-case reproduction](PROGRESS.md#wb-004-parry-across-encounters--november-27-2026). A fix should make the automatic offer and the paid sheet roll use the same encounter, preserve independent round uses and retain manual corrections.

### WB-005 — Verify positioning and opportunity prompts

- **Priority / status / assignment:** High · In progress · Automated positioning checks passed; [two-client checks pending](CHARACTER-SHEET-AUDIT.md#wb-005-movement-positioning-and-opportunity-attacks).
- **Objective:** Check AP movement, ally occupancy, weapon reach and opportunity confirmation in one test scene.
- **Dependencies:** WB-001 and WB-003, marked allies and enemies, and a weapon with known reach.
- **Files:** `docs/COMBAT.md`, `module/movement-core.mjs`, `tests/opportunity-core.test.mjs`.
- **Acceptance criteria:** Record movement AP, passage through an ally, the occupied endpoint result, the warning beyond reach, and the consequence of accepting or cancelling an opportunity prompt.
- **Testing:** Try moves below and at the occupied endpoint, attacks at and beyond reach, and both prompt responses. Compare token positions, AP and chat on both clients.

### WB-006 — Verify form changes and resource overrides

- **Priority / status / assignment:** Normal · In progress · Automated form and resource checks passed. [Development-world sign-off](CHARACTER-SHEET-AUDIT.md#wb-006-form-placement-and-resource-overrides) needs a configured disposable form.
- **Objective:** Follow one transformation through activation, reload and reversion on disposable tokens.
- **Dependencies:** WB-001, WB-003 and a test form with a larger footprint, portrait and resource maximum.
- **Files:** `docs/ABILITIES-FORMS.md`, `docs/RESOURCES.md`, `module/form-token-core.mjs`.
- **Acceptance criteria:** Record token size, portrait, form-specific maximum and manual value before, during and after transformation. Identify any divergence between clients or unintended change to the base actor.
- **Testing:** Exercise a clear space and a cramped space. Repeat on linked and unlinked tokens, reload, then revert. Compare the observed outcome with the documented rule.
- **Open defect:** A linked token placed from the transformed prototype can keep its form size and art when the actor returns to Base from another scene. Confirm the [two-case fixture result](PROGRESS.md#wb-006-inherited-tokens-across-scenes--december-6-2026) in the development world. A fix should restore inherited form fields while preserving deliberate token edits and unlinked copies.

### WB-007 — Resolve condition and defense rule discrepancies

- **Priority / status / assignment:** Normal · Source comparison complete · Four [boundary cases](DECISIONS.md#wb-007-source-comparison-november-26-2026) await owner rulings.
- **Objective:** Reconcile the master plan’s conditions and exhaustion items with current behavior and the four pending rulings in the decisions record.
- **Dependencies:** Applicable approved rules or owner rulings. WB-001 supplies implementation references.
- **Files:** `docs/ROADMAP.md`, `docs/COMBAT.md`, `module/exhaustion-core.mjs`, `tests/exhaustion-core.test.mjs`.
- **Acceptance criteria:** For each discrepancy, record the rule source, current behavior and one concrete example. Mark the outcome already settled or awaiting the owner. Enter approved answers in [DECISIONS.md](DECISIONS.md).
- **Testing:** Check one boundary example per ruling against its source. Keep unresolved examples unscored and preserve current defaults.

### WB-008 — Run the tower beta

- **Priority / status / assignment:** Normal · Deferred until core validation · Needs owner for the solo playtest. Preparation and defect logging can be delegated.
- **Objective:** Determine whether a session can run without workarounds across the planned party and level range.
- **Dependencies:** WB-003 through WB-006, the rulings relevant to the encounters, a prepared tower and test characters.
- **Files:** `docs/CHARACTER-SHEET-AUDIT.md`, `docs/COMBAT.md`, and the [roadmap](ROADMAP.md).
- **Acceptance criteria:** Record encounters for an Augmenter, Shinobi, INT caster and CHA/FTH support at levels 1, 5 and 10. Log workarounds, defects and unplayed cases, then identify any release blockers.
- **Testing:** Play the prepared traps and fights in the development world. Retest failed encounters after assigned fixes and keep the result for each level.

### Later polish — action sounds

After the core system is polished, revisit sound effects for individual actions. The owner suggested a short metallic ting for Parry. Sound selection and the other actions to cover are deferred.

### Candidate for scope clarification

The ability editor supports single targets, areas, configurable dimensions and map effects. WB-001 found no separate casting-distance field for single targets or placed circles. Confirm the intended distance and override behavior before scheduling implementation. Existing weapon reach and the radius of a placed effect are distinct settings.
