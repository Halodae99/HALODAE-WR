import type { EncyclopediaItemEntry } from '../types/encyclopedia.ts';
import type { EquippedItemTooltipChip, EquippedItemTooltipData } from '../types/combat-sim.ts';

function getEntryKey(it: EncyclopediaItemEntry): string {
  return it.itemId ?? it.id ?? '';
}

export function resolveEquippedItemTooltipData(
  itemId: string,
  encyclopediaItems: EncyclopediaItemEntry[],
): EquippedItemTooltipData | null {
  const byId = new Map(encyclopediaItems.map((it) => [getEntryKey(it), it]));
  const entry = byId.get(itemId);
  if (!entry) return null;

  const components: EquippedItemTooltipChip[] = [];
  for (const cid of entry.buildFromIds) {
    const comp = byId.get(cid);
    if (!comp) continue;
    components.push({
      id: getEntryKey(comp),
      nameVi: comp.nameVi,
      iconUrl: comp.iconUrl,
      cost: comp.cost,
    });
  }

  const buildsInto: EquippedItemTooltipChip[] = [];
  for (const tid of entry.buildsIntoIds) {
    const target = byId.get(tid);
    if (!target) continue;
    buildsInto.push({
      id: getEntryKey(target),
      nameVi: target.nameVi,
      iconUrl: target.iconUrl,
      cost: target.cost,
    });
  }

  const mode: EquippedItemTooltipData['mode'] =
    components.length > 0
      ? 'recipe'
      : buildsInto.length > 0
        ? 'builds_into'
        : 'standalone';

  return {
    id: getEntryKey(entry),
    nameVi: entry.nameVi,
    iconUrl: entry.iconUrl,
    cost: entry.cost,
    statsSummaryVi: entry.statsSummaryVi,
    passivesVi: entry.passivesVi.slice(0, 3),
    mode,
    components,
    combineCost: entry.combineCost ?? 0,
    buildsInto: buildsInto.slice(0, 6),
  };
}
