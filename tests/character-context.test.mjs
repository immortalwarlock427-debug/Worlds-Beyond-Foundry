import { test } from "node:test";
import assert from "node:assert/strict";
// Importing the presenters requires no Foundry runtime or app/document stubs.
import { abilityCardView, prepareCharacterSheetContext } from "../module/character-context.mjs";
import { detailsLedger, sectionForField } from "../module/details-ledger.mjs";
import { STATS, statModifier } from "../module/stats.mjs";
const resource = "resource00000001";
const freeze = value => {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
function fixture() {
  const source = {
    level: 8,
    advancement: { level4: { str: 2 } },
    stats: Object.fromEntries(STATS.map(stat => [stat.key, { value: 12, manual: false, resetValue: null }])),
    details: { class: "  Arcanist  ", race: "Human", notes: "First line\n120.4 <literal>" },
    bonuses: { armor: 0, evasion: 0, movement: 0 }
  };
  source.stats.str = { value: 19, manual: true, resetValue: 18 };
  const system = {
    ...structuredClone(source),
    favorites: [],
    appearance: { baseFormName: "Human Form", portraitY: 35 },
    health: { value: 88.75, max: 125.5, damage: 36.75 },
    ap: { value: 11.5, max: 17 },
    command: { value: 2.5, fresh: true },
    reactions: { value: 1, max: 1 },
    wonder: { value: 0, max: 0 },
    mana: { enabled: true, value: 108.75, max: 125.5, min: 0, spent: 16.75 },
    holyPower: { enabled: false },
    customResources: {
      [resource]: {
        name: "Blood",
        value: 105.5,
        max: 100,
        min: -20,
        spent: -5.5,
        scaleStat: "vit",
        display: "percent",
        barColors: { start: "#ABC", end: "#112233" }
      }
    },
    equipment: { agilityPenalty: 2, effectiveAgility: 10 },
    carrying: { max: 14, used: 2 },
    block: { formula: "2d4", nextLevel: 10 },
    core: {
      hitDie: "1d6",
      evasion: 11,
      armorRating: 0,
      movement: 5,
      automatic: { hitDie: "1d6", evasion: 11, armorRating: 0, movement: 5 }
    },
    overrides: { hitDie: "", evasion: null, armorRating: null, movement: null }
  };
  system.stats.str.value = 23;
  system.stats.agl.effective = 10;
  for (const stat of STATS)
    system.stats[stat.key].mod = statModifier(stat.key, system.stats[stat.key].effective ?? system.stats[stat.key].value);
  const actor = { system, items: new Map(), effects: [], type: "character", uuid: "Actor.context" };
  const input = { actor, source, editable: true, equipment: [], equipmentGroups: [], commandPending: false };
  const ability = (id, kind, active = false) => {
    const item = {
      id,
      uuid: `${actor.uuid}.Item.${id}`,
      name: id,
      type: "ability",
      effects: [],
      system: { kind, effectsActive: active, uses: {}, cooldown: {}, loadout: {} }
    };
    actor.items.set(id, item);
    return item;
  };
  return { actor, system, source, input, ability, render: extra => prepareCharacterSheetContext({ ...input, ...extra }) };
}

test("Equipment shows all four coin balances and their combined gold value without changing them", () => {
  const f = fixture();
  f.system.currency = Object.freeze({ gc: 1500, pc: 2, sc: 4, cc: 7 });
  const view = f.render();
  assert.deepEqual(view.currency, {
    gc: 1500,
    pc: 2,
    sc: 4,
    cc: 7,
    totalLabel: "3,500.47",
    goldPerPlatinumLabel: "1,000",
    silverPerGold: 10,
    copperPerSilver: 10
  });
  assert.deepEqual(f.system.currency, { gc: 1500, pc: 2, sc: 4, cc: 7 });
  assert.equal(view.resources.find(row => row.key === "ap").value, 14);
});

test("Equipment displays a mixed purse and copper-only change in gold", () => {
  const f = fixture();
  f.system.currency = { pc: 1, sc: 3, cc: 7 };
  assert.equal(f.render().currency.totalLabel, "1,000.37");
  f.system.currency = { cc: 5 };
  assert.equal(f.render().currency.totalLabel, "0.05");
});

test("sheet presenters preserve earned bases, adjustments, reset scores and literal notes without writing frozen data", () => {
  const f = fixture(),
    before = structuredClone({ system: f.system, source: f.source });
  freeze(f.system);
  freeze(f.source);
  const view = f.render(),
    str = view.folio.groups.left[0].stats.find(row => row.key === "str");
  assert.equal(str.baseValue, 21);
  assert.equal(str.value, 23);
  assert.equal(str.defaultValue, 20);
  assert.equal(str.manual, true);
  assert.equal(str.adjusted, true);
  assert.equal(str.pips[0].lit, true);
  assert.match(view.folio.groups.left[1].stats.find(row => row.key === "agl").sources, /Armor: −2/);
  assert.equal(view.overviewClass, "Arcanist");
  const [particulars, chronicle] = view.notesSections;
  assert.deepEqual(particulars.fields.map(field => field.key), ["class", "race", "background", "appearance"]);
  assert.deepEqual(chronicle.fields.map(field => field.key), ["backstory", "notes"]);
  assert.equal(particulars.fields[0].value, "  Arcanist  ");
  assert.equal(chronicle.fields[1].value, "First line\n120.4 <literal>");
  assert.deepEqual({ system: f.system, source: f.source }, before);
});

test("Command totals, fractional meter geometry, percentage overflow and colors stay consistent across tabs", () => {
  const f = fixture(),
    view = f.render({ commandPending: true });
  assert.equal(view.overviewEconomy[0].value, 14);
  assert.equal(view.resources.find(row => row.key === "ap").value, 14);
  assert.equal(view.resources.find(row => row.key === "ap").commandPending, true);
  assert.equal(view.overviewHealth.value, 88);
  assert.equal(view.overviewHealth.max, 125);
  assert.equal(view.overviewHealth.meter, (88.75 / 125.5) * 100);
  const blood = view.resourcePools.find(row => row.key === resource);
  assert.equal(view.overviewPools.find(row => row.key === resource).overflow, true);
  assert.equal(blood.inputValue, 104);
  assert.equal(blood.min, -20);
  assert.match(blood.barStyle, /#AABBCC/);
  assert.match(blood.barStyle, /#112233/);
  assert.equal(f.system.ap.value, 11.5);
  assert.equal(f.system.customResources[resource].value, 105.5);
});

test("form visibility changes list projections while active sources and explicit favorite shortcuts remain accessible", () => {
  const f = fixture(),
    form = f.ability("Monstrous", "form", true);
  f.ability("Hidden", "active");
  f.ability("Active buff", "active", true);
  form.system.loadout = { resources: { [resource]: false }, abilities: { Hidden: false, "Active buff": false } };
  f.system.favorites = ["Hidden"];
  const view = f.render();
  assert.equal(view.overviewForm, "Monstrous");
  assert.equal(view.hasActiveForm, true);
  assert.equal(view.hasHiddenFormAbilities, true);
  assert.equal(view.hasHiddenFormResources, true);
  assert.ok(!view.abilityGroups.flatMap(group => group.rows).some(row => row.id === "Hidden"));
  assert.ok(view.abilityGroups.flatMap(group => group.rows).some(row => row.id === "Active buff"));
  assert.ok(!view.resourcePools.some(row => row.key === resource));
  assert.equal(view.favoriteSlots[0].id, "Hidden");
  const all = f.render({ showAllFormAbilities: true, showAllFormResources: true });
  assert.ok(all.abilityGroups.flatMap(group => group.rows).some(row => row.id === "Hidden"));
  assert.ok(all.resourcePools.some(row => row.key === resource));
  assert.ok(!all.overviewPools.some(row => row.key === resource), "Show all affects the editor's list, preserving the overview filter");
  assert.equal(form.system.loadout.resources[resource], false);
  assert.equal(form.system.effectsActive, true);
});

test("saved legacy forms retain their header, ability entry, favorite reference and active Status", () => {
  const f = fixture();
  const effect = {
    id: "legacy",
    uuid: `${f.actor.uuid}.ActiveEffect.legacy`,
    name: "Saved form",
    parent: f.actor,
    disabled: false,
    system: { changes: [] },
    flags: { "worlds-beyond": { managed: true, kind: "form" } }
  };
  f.actor.effects.push(effect);
  f.system.favorites = [effect.uuid];
  const view = f.render({ editable: false });
  assert.equal(view.hasForms, true);
  assert.equal(view.hasActiveForm, true);
  assert.equal(view.overviewForm, "Saved form");
  assert.equal(view.canRenameBaseForm, false);
  assert.equal(view.abilityGroups.flatMap(group => group.rows)[0].uuid, effect.uuid);
  assert.equal(view.favoriteSlots[0].legacy, true);
  assert.equal(view.activeStatuses[0].name, "Saved form");
  assert.equal(effect.disabled, false);
});

test("zero overrides and blank identity remain intentional while equipment presentation leaves input rows untouched", () => {
  const f = fixture();
  f.source.details = { class: " ", race: "", notes: "" };
  f.system.health.maxOverride = 0;
  const equipment = [{ id: "sword", quantity: 1.5 }],
    groups = [{ label: "Weapons", rows: equipment }];
  freeze(equipment);
  freeze(groups);
  const view = f.render({ equipment, equipmentGroups: groups });
  assert.equal(view.overviewClass, "");
  assert.equal(view.overviewRace, "");
  assert.equal(view.hasForms, false);
  assert.equal(view.hasAdjustments, true);
  assert.equal(view.resources[0].maxOverride, 0);
  assert.equal(view.equipment[0].quantity, 1);
  assert.equal(equipment[0].quantity, 1.5);
  assert.equal(view.equipmentGroups[0].rows[0].id, "sword");
});

test("Details ledger summarizes stored overrides and keeps all eight stats in archetype order", () => {
  const f = fixture();
  f.system.overrides.armorRating = 0;
  f.system.health.barColors = { start: "#ABC" };
  const view = { ...f.render(), exhaustion: { level: 0 } };
  const ledger = detailsLedger(view, "defenses");
  assert.equal(ledger.sections.length, 8);
  assert.equal(ledger.current.number, 4);
  assert.equal(ledger.current.status, "1 value edited");
  assert.equal(ledger.next.key, "exhaustion");
  assert.equal(ledger.sections.find(s => s.key === "colors").status, "1 custom bar");
  assert.deepEqual(
    ledger.archetypes.map(g => g.stats.map(s => s.key)),
    [
      ["str", "vit"],
      ["dex", "agl"],
      ["int", "wis"],
      ["cha", "fth"]
    ]
  );
  assert.equal(detailsLedger(view, "missing").current.key, "attributes");
  assert.equal(detailsLedger(view, "help").next, undefined);
});

test("Character shortcuts route to the ledger section that owns each field", () => {
  for (const [field, section] of [
    ["statScores.str", "attributes"],
    ["healthCurrent", "vitals"],
    ["system.reactions.value", "vitals"],
    ["resourceValues.blood", "resources"],
    ["system.exhaustion", "exhaustion"],
    ["system.overrides.armorRating", "defenses"]
  ])
    assert.equal(sectionForField(field), section);
});

test("ability filters share the visible rows, isolate milestones and recover when the selected group disappears", () => {
  const f = fixture();
  f.ability("Ward", "active");
  f.ability("Moon", "form");
  const groups = f.render().abilityGroups;
  const milestones = [{ id: "titans-might" }];
  const all = abilityCardView(groups, milestones);
  assert.deepEqual(all.filters.map(filter => filter.label), ["All", "Active", "Forms", "Milestones"]);
  assert.deepEqual(all.groups, groups);
  assert.deepEqual(abilityCardView(groups, milestones, "Forms").groups[0].rows.map(row => row.name), ["Moon"]);
  assert.deepEqual(abilityCardView(groups, milestones, "Forms").milestones, []);
  assert.deepEqual(abilityCardView(groups, milestones, "Milestones").groups, []);
  assert.deepEqual(abilityCardView(groups, milestones, "Milestones").milestones, milestones);
  assert.equal(abilityCardView(groups, [], "Milestones").selected, "All");
  assert.deepEqual(abilityCardView([], []).filters, []);
});

test("Status register groups active sources once and removes empty sections on refresh", () => {
  const f = fixture();
  const equipment = { id: "ring", uuid: "Item.ring", documentName: "Item", type: "accessory", name: "Ring", system: { equipped: true } };
  const effect = (id, extra) => ({ id, uuid: `ActiveEffect.${id}`, name: id, parent: f.actor, system: { changes: [] }, ...extra });
  const prone = effect("prone", { statuses: new Set(["prone"]) });
  const tonic = effect("tonic", { flags: { "worlds-beyond": { consumableUse: { id: "dose", name: "Tonic" } } } });
  f.actor.effects.push(effect("plain"), tonic, prone, effect("ringA", { item: equipment }), effect("ringB", { item: equipment }));
  const sections = f.render().statusSections;
  assert.deepEqual(sections.map(section => section.label), ["Conditions", "Abilities & consumables", "Equipment", "Other effects"]);
  assert.deepEqual(sections.map(section => section.rows.length), [1, 1, 1, 1]);
  assert.equal(sections[0].rows[0].endAction.label, "Stand up");
  assert.equal(sections[2].rows[0].canEnd, false);
  prone.disabled = true;
  assert.equal(f.render().statusSections.some(section => section.label === "Conditions"), false);
  f.actor.effects.length = 0;
  assert.deepEqual(f.render().statusSections, []);
});
