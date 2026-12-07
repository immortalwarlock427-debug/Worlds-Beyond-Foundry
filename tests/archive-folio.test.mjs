import test from "node:test";
import assert from "node:assert/strict";
import { AP_TIERS, archetypeGroups, apTrack, exhaustionTrack, useMarks } from "../module/archive-folio.mjs";

const rows = ["str", "vit", "dex", "agl", "int", "wis", "cha", "fth"].map(key => ({ key }));

test("archetype groups pair the eight stats into Tank, Elusive, Tactician and Leader", () => {
  const { left, right } = archetypeGroups(rows);
  assert.deepEqual(
    left.map(group => [group.name, group.stats.map(row => row.key)]),
    [
      ["Tank", ["str", "vit"]],
      ["Elusive", ["dex", "agl"]]
    ]
  );
  assert.deepEqual(
    right.map(group => [group.name, group.stats.map(row => row.key)]),
    [
      ["Tactician", ["int", "wis"]],
      ["Leader", ["cha", "fth"]]
    ]
  );
  assert.equal(left[0].icon, "systems/worlds-beyond/icons/archetype-tank.webp");
});

test("archetype groups skip stats that are missing instead of failing", () => {
  const { left } = archetypeGroups([{ key: "str" }]);
  assert.deepEqual(
    left[0].stats.map(row => row.key),
    ["str"]
  );
  assert.deepEqual(left[1].stats, []);
});

test("the AP track shows every pip up to the level-20 maximum and marks level unlocks", () => {
  const track = apTrack(11, 17);
  assert.equal(track.pips.length, 23);
  assert.equal(track.pips.filter(pip => pip.lit).length, 11);
  assert.equal(track.pips.filter(pip => pip.open).length, 17);
  assert.deepEqual(
    track.pips.filter(pip => pip.label).map(pip => [pip.n, pip.label]),
    [
      [17, "Lv 5"],
      [19, "Lv 10"],
      [21, "Lv 15"],
      [23, "Lv 20"]
    ]
  );
});

test("the AP track grows for overrides and Command AP and marks AP above the maximum", () => {
  const track = apTrack(28, 25);
  assert.equal(track.pips.length, 28);
  assert.deepEqual(
    track.pips.filter(pip => pip.bonus).map(pip => pip.n),
    [26, 27, 28]
  );
  assert.equal(apTrack(99, 99).pips.length, 40);
});

test("AP tiers show which actions the current AP can pay for", () => {
  assert.deepEqual(
    apTrack(11, 17).tiers.map(tier => [tier.label, tier.affordable]),
    [
      ["Minor", true],
      ["Quick", true],
      ["Standard", true],
      ["Spell", true],
      ["Heavy", false]
    ]
  );
  assert.equal(AP_TIERS.length, 5);
});

test("the AP track treats missing or fractional values as whole numbers", () => {
  const track = apTrack(4.6, undefined);
  assert.equal(track.value, 4);
  assert.equal(track.max, 0);
  assert.equal(track.pips.filter(pip => pip.lit).length, 4);
});

test("the exhaustion track lights one box per level", () => {
  const track = exhaustionTrack(3);
  assert.equal(track.length, 10);
  assert.deepEqual(
    track.filter(step => step.lit).map(step => step.n),
    [1, 2, 3]
  );
  assert.equal(exhaustionTrack(-2).filter(step => step.lit).length, 0);
});

test("use marks draw one mark per use and fall back to none for large pools", () => {
  assert.deepEqual(useMarks(1, 2), [
    { lit: true, bonus: false },
    { lit: false, bonus: false }
  ]);
  assert.deepEqual(useMarks(3, 2).at(-1), { lit: true, bonus: true });
  assert.deepEqual(useMarks(5, 30), []);
  assert.deepEqual(useMarks(0, 0), []);
});

test("stat hovers explain how the modifier is worked out", () => {
  const { left, right } = archetypeGroups([
    { key: "str", sources: "Ring +2" },
    { key: "vit" },
    { key: "dex" },
    { key: "agl" },
    { key: "int" },
    { key: "wis" },
    { key: "cha" },
    { key: "fth" }
  ]);
  assert.equal(left[0].stats[0].tooltip, "Mod: (score − 12) ÷ 2, rounded down · Ring +2 · Click to roll");
  assert.equal(left[1].stats[0].tooltip, "Mod: (score − 12) ÷ 2, rounded down · Click to roll");
  assert.match(left[0].stats[1].tooltip, /^Mod: 9–11 −1 · 12 \+0 · 13–15 \+1/);
  assert.match(right[1].stats[1].tooltip, /19–21 \+3, and so on · Click to roll$/);
});
