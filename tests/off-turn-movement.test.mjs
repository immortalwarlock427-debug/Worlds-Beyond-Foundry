import { test } from "node:test";
import assert from "node:assert/strict";
import { registerMovement } from "../module/movement.mjs";

function fixture() {
  const prompts = [];
  const settings = { tokenCollision: false, offerOpportunityAttacks: false };
  const player = { id: "player", isGM: false };
  const ally = { id: "ally", tokenId: "a", sceneId: "scene" };
  const enemy = { id: "enemy", tokenId: "b", sceneId: "scene" };
  const combat = { id: "combat", started: true, round: 1, turn: 0, combatant: enemy, combatants: [ally, enemy] };
  globalThis.game = { user: player, combats: [combat], settings: { register() {}, get: (_, key) => settings[key] } };
  globalThis.CONFIG = {
    Token: {
      documentClass: class {
        async _preUpdateMovement() {}
      },
      objectClass: class {},
      rulerClass: class {}
    }
  };
  globalThis.ui = { notifications: { error: assert.fail, warn: assert.fail } };
  const dialog = {
    answer: false,
    async confirm(options) {
      prompts.push(options);
      return this.answer;
    }
  };
  globalThis.foundry = { applications: { api: { DialogV2: dialog } } };
  registerMovement();
  const token = Object.assign(new CONFIG.Token.documentClass(), {
    id: "a",
    parent: { id: "scene" },
    x: 0,
    y: 0,
    actor: {
      type: "character",
      statuses: new Set(),
      system: { ap: { value: 10 } },
      update: () => assert.fail("off-turn movement must not write AP or a movement receipt")
    }
  });
  const movement = {
    id: "move1",
    chain: [],
    origin: { x: 0, y: 0, elevation: 0 },
    passed: { waypoints: [{ x: 100, y: 0, elevation: 0 }], cost: 5 },
    pending: { waypoints: [], cost: 0 }
  };
  const move = (args = movement, operation = {}) => token._preUpdateMovement(args, operation);
  return { move, movement, token, combat, ally, player, prompts, dialog, settings };
}

test("Cancel and dismiss stop the move; Move anyway continues without an off-turn AP write", async () => {
  const f = fixture();
  assert.equal(await f.move(), false);
  const [prompt] = f.prompts;
  assert.equal(prompt.window.title, "It's not your turn");
  assert.equal(prompt.no.label, "Cancel");
  assert.equal(prompt.no.default, true);
  assert.equal(prompt.yes.label, "Move anyway");
  assert.equal(prompt.rejectClose, false);
  f.dialog.answer = null;
  assert.equal(await f.move(), false);
  f.dialog.answer = true;
  assert.equal(await f.move(), undefined);
  assert.equal(f.prompts.length, 3);
});

test("one confirmed drag can continue; a new move or new turn needs its own confirmation", async () => {
  const f = fixture();
  f.dialog.answer = true;
  await f.move();
  f.dialog.answer = false;
  const continuation = { ...f.movement, id: "segment", chain: ["move1"] };
  assert.equal(await f.move(continuation), undefined);
  assert.equal(await f.move({ ...f.movement, id: "new" }), false);
  f.combat.round++;
  assert.equal(await f.move(continuation), false);
  assert.equal(f.prompts.length, 3);
});

test("only participating player tokens on another combatant's turn need confirmation", async () => {
  for (const change of [
    f => (f.player.isGM = true),
    f => (f.combat.started = false),
    f => (f.combat.combatant = null),
    f => (f.combat.combatant = f.ally),
    f => (f.token.id = "other-copy"),
    f => (f.token.parent.id = "other-scene"),
    f => (f.settings.warnOffTurnMovement = false),
    f => (f.movement.passed.waypoints = [{ ...f.movement.origin, rotation: 90 }])
  ]) {
    const f = fixture();
    f.settings.movementCostsAp = false;
    change(f);
    assert.equal(await f.move(), undefined);
    assert.equal(f.prompts.length, 0);
  }
  const f = fixture();
  f.settings.movementCostsAp = false;
  assert.equal(await f.move(), false);
  assert.equal(f.prompts.length, 1);
});

test("elevation-only player moves prompt; undo, paste, correction and transformation bypass the warning", async () => {
  const f = fixture();
  f.movement.passed.waypoints = [{ x: 0, y: 0, elevation: 5 }];
  assert.equal(await f.move(), false);
  f.movement.history = { recorded: { waypoints: [] } };
  for (const operation of [{ isUndo: true }, { isPaste: true }, { worldsBeyondCorrection: true }, { worldsBeyondFormLoadout: true }])
    assert.equal(await f.move(f.movement, operation), undefined);
  assert.equal(f.prompts.length, 1);
});
