import type { Item, Rune, SummonerSpell } from '../core/types/index.ts';
import type { ChampionDetailFile } from '../core/types/champion-detail-file.ts';
import type { InlineEntityRef } from './InlineEntityText.tsx';
import { getRuneVisualTheme } from './WrMetaIcons.tsx';

export const BOOTS_OF_SPEED_ICON_URL =
  'https://wr-meta.com/uploads/posts/2025-07/1753390529_boots-of-speed.avif';
const FLASH_ICON_URL = 'https://wr-meta.com/uploads/posts/2023-08/1691694210_flash.avif';
const IGNITE_ICON_URL = 'https://wr-meta.com/uploads/posts/2023-08/1691695236_ignite.webp';
const STASIS_ICON_URL = 'https://wr-meta.com/uploads/posts/2025-07/1753389628_stasis-enchant.avif';
const PROTOBELT_ICON_URL = 'https://wiki.leagueoflegends.com/en-us/images/Protobelt_Enchant_WR_item.png';

/**
 * Tổng hợp bộ thực thể inline đầy đủ cho mọi khu vực hướng dẫn tướng:
 * Trang bị (build + đồ khắc chế + từ điển + Giày Thường), Ngọc (tô màu theo nhánh),
 * và Phép Bổ Trợ (kèm bí danh tiếng Anh phổ biến trong hướng dẫn như Flash/Ignite/Zhonya).
 */
export function buildGuideInlineEntities(params: {
  detail?: ChampionDetailFile | null;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
}): InlineEntityRef[] {
  const { detail, itemMap, runeMap, spellMap } = params;
  const seen = new Set<string>();
  const out: InlineEntityRef[] = [];

  const pushUnique = (ent: InlineEntityRef) => {
    const key = ent.nameVi.trim().toLowerCase();
    if (key.length < 4 || seen.has(key)) return;
    if (ent.iconUrl && ent.iconUrl.includes('game.gtimg.cn')) return;
    seen.add(key);
    out.push(ent);
  };

  // Giày Thường & bí danh quen thuộc luôn có icon chuẩn WR-Meta
  pushUnique({ nameVi: 'Giày Thường', iconUrl: BOOTS_OF_SPEED_ICON_URL, tone: 'item' });
  pushUnique({ nameVi: 'Boots of Speed', iconUrl: BOOTS_OF_SPEED_ICON_URL, tone: 'item' });
  pushUnique({ nameVi: 'Đồng Hồ Cát Zhonya', iconUrl: STASIS_ICON_URL, tone: 'item' });
  pushUnique({ nameVi: 'Zhonya', iconUrl: STASIS_ICON_URL, tone: 'item' });
  pushUnique({ nameVi: 'Đai Lưng Hextech', iconUrl: PROTOBELT_ICON_URL, tone: 'item' });
  pushUnique({ nameVi: 'Protobelt', iconUrl: PROTOBELT_ICON_URL, tone: 'item' });

  // Phép bổ trợ ưu tiên từ trang tướng WR-Meta trước rồi đến từ điển
  const wm = detail?.wrmeta;
  if (wm) {
    for (const sp of wm.summonerSpells) {
      const iconUrl = sp.iconUrl || (sp.spellId ? spellMap.get(sp.spellId)?.iconUrl : '') || '';
      pushUnique({ nameVi: sp.nameVi, iconUrl, tone: 'spell', colorCls: 'text-[#60f0ff]' });
      if (sp.nameEn && sp.nameEn !== sp.nameVi) {
        pushUnique({ nameVi: sp.nameEn, iconUrl, tone: 'spell', colorCls: 'text-[#60f0ff]' });
      }
    }
  }
  for (const sp of spellMap.values()) {
    pushUnique({ nameVi: sp.nameVi, iconUrl: sp.iconUrl, tone: 'spell', colorCls: 'text-[#60f0ff]' });
  }
  pushUnique({ nameVi: 'Tốc Biến', iconUrl: FLASH_ICON_URL, tone: 'spell', colorCls: 'text-[#ffbc00]' });
  pushUnique({ nameVi: 'Flash', iconUrl: FLASH_ICON_URL, tone: 'spell', colorCls: 'text-[#ffbc00]' });
  pushUnique({ nameVi: 'Thiêu Đốt', iconUrl: IGNITE_ICON_URL, tone: 'spell', colorCls: 'text-[#ff6b3d]' });
  pushUnique({ nameVi: 'Ignite', iconUrl: IGNITE_ICON_URL, tone: 'spell', colorCls: 'text-[#ff6b3d]' });

  // Trang bị ưu tiên từ trang tướng WR-Meta (có sẵn ảnh AVIF sắc nét) rồi toàn bộ từ điển trang bị
  if (wm) {
    const allWrItems = [
      ...wm.startItems,
      ...wm.coreItems,
      ...wm.boots,
      ...wm.exampleFullBuild,
      ...wm.exampleFullBuild.flatMap((x) => x.alternatives ?? []),
      ...wm.situationalItems,
      ...wm.counterItemGroups.flatMap((g) => g.items),
    ];
    for (const it of allWrItems) {
      const iconUrl = it.iconUrl || (it.itemId ? itemMap.get(it.itemId)?.iconUrl : '') || '';
      pushUnique({ nameVi: it.nameVi, iconUrl, tone: 'item' });
      if (it.nameEn && it.nameEn !== it.nameVi) {
        pushUnique({ nameVi: it.nameEn, iconUrl, tone: 'item' });
      }
    }
  }
  for (const dictIt of itemMap.values()) {
    pushUnique({ nameVi: dictIt.nameVi, iconUrl: dictIt.iconUrl, tone: 'item' });
  }

  // Ngọc bổ trợ ưu tiên từ trang tướng WR-Meta kèm màu nhánh chuẩn
  if (wm) {
    for (const rn of [...wm.runes, ...wm.runes.flatMap((r) => r.alternatives ?? [])]) {
      const iconUrl = rn.iconUrl || (rn.runeId ? runeMap.get(rn.runeId)?.iconUrl : '') || '';
      const colorCls = getRuneVisualTheme(rn).textCls;
      pushUnique({ nameVi: rn.nameVi, iconUrl, tone: 'rune', isCircle: true, colorCls });
      if (rn.nameEn && rn.nameEn !== rn.nameVi) {
        pushUnique({ nameVi: rn.nameEn, iconUrl, tone: 'rune', isCircle: true, colorCls });
      }
    }
  }
  for (const dictRn of runeMap.values()) {
    const colorCls = getRuneVisualTheme({ nameVi: dictRn.nameVi }).textCls;
    pushUnique({
      nameVi: dictRn.nameVi,
      iconUrl: dictRn.iconUrl,
      tone: 'rune',
      isCircle: true,
      colorCls,
    });
  }

  return out;
}
