import type {
  EncyclopediaItem,
  EncyclopediaItemGroup,
  EncyclopediaRune,
  EncyclopediaRuneTree,
  EncyclopediaSpell,
} from '../types/encyclopedia.ts';
import type { ItemFingerprintTier } from '../types/scanner.ts';
import { normalizeVietnamese } from '../search/index.ts';

export interface EncyclopediaItemFilter {
  tier?: ItemFingerprintTier | 'all';
  group?: EncyclopediaItemGroup | 'all';
  query?: string;
}

export interface EncyclopediaRuneFilter {
  tree?: EncyclopediaRuneTree | 'all';
  query?: string;
}

export function filterEncyclopediaItems(
  items: EncyclopediaItem[],
  filter: EncyclopediaItemFilter = {},
): EncyclopediaItem[] {
  const { tier = 'all', group = 'all', query = '' } = filter;
  const q = normalizeVietnamese(query);

  return items.filter((it) => {
    if (tier !== 'all' && it.tier !== tier) return false;
    if (group !== 'all' && it.group !== group) return false;
    if (!q) return true;
    const hay = normalizeVietnamese(
      `${it.nameVi} ${it.itemId.replace(/-/g, ' ')} ${it.statsSummaryVi} ${it.counterTipVi ?? ''}`,
    );
    return hay.includes(q);
  });
}

export function filterEncyclopediaRunes(
  runes: EncyclopediaRune[],
  filter: EncyclopediaRuneFilter = {},
): EncyclopediaRune[] {
  const { tree = 'all', query = '' } = filter;
  const q = normalizeVietnamese(query);

  return runes.filter((r) => {
    if (tree !== 'all' && r.tree !== tree) return false;
    if (!q) return true;
    const hay = normalizeVietnamese(
      `${r.nameVi} ${r.id.replace(/-/g, ' ')} ${r.slotLabelVi} ${r.summaryVi} ${r.detailVi}`,
    );
    return hay.includes(q);
  });
}

export function filterEncyclopediaSpells(
  spells: EncyclopediaSpell[],
  query = '',
): EncyclopediaSpell[] {
  const q = normalizeVietnamese(query);
  if (!q) return spells;
  return spells.filter((sp) => {
    const hay = normalizeVietnamese(
      `${sp.nameVi} ${sp.id} ${sp.modesVi} ${sp.summaryVi} ${sp.whenToPickVi}`,
    );
    return hay.includes(q);
  });
}
