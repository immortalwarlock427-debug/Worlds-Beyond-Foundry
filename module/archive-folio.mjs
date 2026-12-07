// Character page layout data (Archive Folio). Foundry-free so it can be tested with node --test.

export const ARCHETYPES = [
  { key: "tank", name: "Tank", side: "left", stats: ["str", "vit"] },
  { key: "elusive", name: "Elusive", side: "left", stats: ["dex", "agl"] },
  { key: "tactician", name: "Tactician", side: "right", stats: ["int", "wis"] },
  { key: "leader", name: "Leader", side: "right", stats: ["cha", "fth"] }
];

export const AP_TIERS = [
  { label: "Minor", ap: 2 },
  { label: "Quick", ap: 5 },
  { label: "Standard", ap: 10 },
  { label: "Spell", ap: 11 },
  { label: "Heavy", ap: 15 }
];

// Base AP maximum by level: 15, plus 2 at levels 5, 10, 15 and 20.
export const AP_LEVEL_MARKS = { 17: "Lv 5", 19: "Lv 10", 21: "Lv 15", 23: "Lv 20" };
const AP_TRACK_MIN = 23;
const AP_TRACK_MAX = 40;

const icon = name => `systems/worlds-beyond/icons/${name}.webp`;
const whole = value => (Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0);

// Stat rows grouped into the four archetype panels, left pair then right pair.
export function archetypeGroups(rows) {
  const byKey = new Map((rows ?? []).map(row => [row.key, row]));
  const groups = ARCHETYPES.map(group => ({
    ...group,
    icon: icon(`archetype-${group.key}`),
    stats: group.stats
      .map(key => byKey.get(key))
      .filter(Boolean)
      .map(row => ({ ...row, tooltip: statTooltip(row) }))
  }));
  return { left: groups.filter(group => group.side === "left"), right: groups.filter(group => group.side === "right") };
}

// One pip per AP. Pips past the maximum show what later levels unlock; pips past the
// maximum that are still filled (Command AP) are marked as bonus.
export function apTrack(value, max) {
  const current = whole(value),
    limit = whole(max);
  const length = Math.min(AP_TRACK_MAX, Math.max(AP_TRACK_MIN, limit, current));
  const pips = Array.from({ length }, (_, index) => {
    const n = index + 1;
    return { n, lit: n <= current, open: n <= limit, bonus: n > limit && n <= current, label: AP_LEVEL_MARKS[n] ?? "" };
  });
  return {
    value: current,
    max: limit,
    pips,
    tiers: AP_TIERS.map(tier => ({ ...tier, affordable: current >= tier.ap }))
  };
}

export function exhaustionTrack(level, steps = 10) {
  const current = whole(level);
  return Array.from({ length: steps }, (_, index) => ({ n: index + 1, lit: index + 1 <= current }));
}

// Small counters (reactions, Wonder) draw one mark per use; large pools fall back to a meter.
export function useMarks(value, max, limit = 12) {
  const current = whole(value),
    total = whole(max);
  if (total < 1 || total > limit) return [];
  return Array.from({ length: Math.max(total, Math.min(current, limit)) }, (_, index) => ({
    lit: index < current,
    bonus: index >= total
  }));
}

// Short hover reminder of how a stat's modifier is worked out.
export function modifierHint(key) {
  return key === "str" || key === "dex"
    ? "Mod: (score − 12) ÷ 2, rounded down"
    : "Mod: 9–11 −1 · 12 +0 · 13–15 +1 · 16–18 +2 · 19–21 +3, and so on";
}

export function statTooltip(row) {
  return [modifierHint(row?.key), row?.sources, "Click to roll"].filter(Boolean).join(" · ");
}
