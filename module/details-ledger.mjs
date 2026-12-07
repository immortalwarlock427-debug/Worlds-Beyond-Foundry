const definitions = [
  ["attributes", "Attributes", "chess-rook"],
  ["vitals", "Vitals & rest", "heart-pulse"],
  ["resources", "Resources", "flask"],
  ["defenses", "Defenses & movement", "shield-halved"],
  ["exhaustion", "Exhaustion & dying", "moon"],
  ["resistances", "Resistances", "shield-heart"],
  ["colors", "Bar colors", "palette"],
  ["help", "Rules & help", "book-open"]
];

export const ledgerTemplates = definitions.map(
  ([key]) => `systems/worlds-beyond/templates/character-details-${key === "defenses" ? "values" : key}.hbs`
);

export function sectionForField(field = "") {
  if (field.startsWith("statScores.")) return "attributes";
  if (field.startsWith("resourceValues.")) return "resources";
  if (field === "system.exhaustion") return "exhaustion";
  if (!field || field.startsWith("system.overrides.")) return "defenses";
  return "vitals";
}

function countLabel(number, singular, plural = singular + "s") {
  return `${number} ${number === 1 ? singular : plural}`;
}

export function detailsLedger(view, selected = "attributes") {
  const { system, unspentStatPoints, resourcePools, overviewEconomy, overviewHealth } = view;
  const edits =
    Object.values(system.overrides ?? {}).filter(v => v != null && v !== "").length +
    Object.values(system.bonuses ?? {}).filter(v => Number(v) !== 0).length;
  const colors = view.resources.filter(pool => pool.barColors?.start || pool.barColors?.end).length;
  const status = {
    attributes: unspentStatPoints ? countLabel(unspentStatPoints, "stat point") + " to spend" : "8 attributes",
    vitals: `Health ${overviewHealth.value} / ${overviewHealth.max} · AP ${overviewEconomy[0].value} / ${overviewEconomy[0].max}`,
    resources: countLabel(resourcePools.length, "visible pool"),
    defenses: edits ? countLabel(edits, "value") + " edited" : "Automatic values",
    exhaustion: `Exhaustion ${view.exhaustion.level} · ${system.dying?.trauma || "no"} trauma`,
    resistances:
      view.resistances.length || view.immunities.length
        ? `${view.resistances.length} resist · ${view.immunities.length} immune`
        : "None recorded",
    colors: colors ? countLabel(colors, "custom bar") : "Theme defaults",
    help: "Using this sheet"
  };
  const index = Math.max(
    0,
    definitions.findIndex(([key]) => key === selected)
  );
  const sections = definitions.map(([key, label, icon], i) => ({
    key,
    label,
    icon,
    active: i === index,
    number: i + 1,
    status: status[key],
    edited: key === "defenses" && edits > 0,
    template: ledgerTemplates[i]
  }));
  const { left, right } = view.folio.groups;
  return { sections, current: sections[index], next: sections[index + 1], archetypes: [...left, ...right] };
}
