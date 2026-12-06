import { managedEffect, effectChanges } from "./effects-core.mjs";

export const activeConditionSource = effect =>
  !effect.disabled && !effect.isSuppressed && !effect.duration?.expired && effect.active !== false;

// Rest ends actor-owned conditions. Dead and ongoing Item sources have independent lifecycles.
export async function clearLongRestConditions(actor, change) {
  const markers = [];
  const options = { worldsBeyondLongRest: true };
  for (const effect of actor.effects?.values() ?? []) {
    if (!activeConditionSource(effect) || !effect.statuses?.size) continue;
    const remaining = [...effect.statuses].filter(id => id === "dead");
    if (remaining.length === effect.statuses.size) continue;
    if (remaining.length || managedEffect(effect) || effectChanges(effect).length) {
      await replaceStatuses(effect, remaining, change, options);
    } else {
      markers.push(effect);
    }
  }
  await deleteConditionSources(actor, markers, change, options);
}

async function replaceStatuses(effect, remaining, change, options) {
  const previous = [...effect.statuses];
  await change(
    () => effect.update({ statuses: remaining }, options),
    () => effect.update({ statuses: previous }, { worldsBeyondCorrection: true })
  );
  if (effect.statuses.size !== remaining.length || remaining.some(id => !effect.statuses.has(id)))
    throw new Error("The condition was not removed. Correct it on the Status tab.");
}

export async function removeConditionEffects(actor, effects, statusId, change) {
  const single = [];
  for (const effect of effects) {
    if (effect.statuses.size === 1) single.push(effect);
    else await replaceStatuses(effect, [...effect.statuses].filter(id => id !== statusId), change);
  }
  await deleteConditionSources(actor, single, change);
  return effects.length;
}

// Register compensation before deletion, since a native batch can partially succeed.
async function deleteConditionSources(actor, effects, change, options) {
  if (!effects.length) return;
  const snapshots = effects.map(effect => effect.toObject());
  const ids = effects.map(effect => effect.id);
  await change(
    () => Promise.resolve(true),
    async () => {
      const missing = snapshots.filter(effect => !actor.effects.get(effect._id));
      if (!missing.length) return true;
      await actor.createEmbeddedDocuments("ActiveEffect", missing, { keepId: true, worldsBeyondCorrection: true });
      return ids.every(id => actor.effects.get(id));
    }
  );
  await actor.deleteEmbeddedDocuments("ActiveEffect", ids, options);
  if (ids.some(id => actor.effects.get(id))) throw new Error("The condition was not removed. Correct it on the Status tab.");
}
