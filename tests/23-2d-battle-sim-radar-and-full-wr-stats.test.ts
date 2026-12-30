import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type {
  DictionaryData,
  MechanicsWikiData,
} from '../src/core/types/index.ts';
import type { LiveMatchState } from '../src/core/types/tactics.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import {
  buildCombatantStatSheet,
  runAutoTestMatrix,
  runCombatSimulation,
} from '../src/core/combat-sim/index.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function readDataJson<T>(filename: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8')) as T;
}

function collectFilesRecursive(dir: string, ext: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFilesRecursive(full, ext));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

describe('23 — Bỏ Nhãn 0% AI, Biểu Đồ 5 Trục, Sân Đấu 2D, Full Chỉ Số Lv 1–15 (144 Tướng) & Quét Tự Động Thích Ứng (Spec 009)', () => {
  it('R1: Tuyệt đối không còn chữ "0% AI" ở bất kỳ tệp giao diện UI nào trong src/**/*.tsx', () => {
    const tsxFiles = collectFilesRecursive(SRC_DIR, '.tsx');
    expect(tsxFiles.length).toBeGreaterThanOrEqual(10);

    const violations: string[] = [];
    for (const f of tsxFiles) {
      const content = fs.readFileSync(f, 'utf-8');
      if (/0%\s*AI/i.test(content)) {
        violations.push(path.relative(ROOT_DIR, f));
      }
    }
    expect(violations).toEqual([]);
  });

  it('R4, R5, R6 & R12: mechanics-wiki.json phủ đủ fullStats Lv 1–15 thật cho 144/144 tướng (khớp chính xác bảng Aatrox Wiki) và 0 chữ Trung Quốc', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    expect(dict.champions.length).toBe(144);
    expect(Object.keys(mech.champions).length).toBe(144);

    for (const champ of dict.champions) {
      const entry = mech.champions[champ.id];
      expect(entry).toBeDefined();
      expect(entry.fullStats).toBeDefined();
      const fsData = entry.fullStats!;

      expect(fsData.hpBase).toBeGreaterThan(300);
      expect(fsData.hpPerLvl).toBeGreaterThan(40);
      expect(fsData.armorBase).toBeGreaterThan(15);
      expect(fsData.mrBase).toBeGreaterThan(20);
      expect(fsData.adBase).toBeGreaterThan(35);
      expect(fsData.moveSpeed).toBeGreaterThanOrEqual(300);
      expect(fsData.attackRange).toBeGreaterThanOrEqual(100);
      expect(fsData.asBase).toBeGreaterThan(0.4);
      expect(fsData.asRatio).toBeGreaterThan(0.4);
      expect(fsData.critDamagePct).toBeGreaterThanOrEqual(150);
      expect(fsData.ratings.damage).toBeGreaterThanOrEqual(1);
      expect(fsData.ratings.damage).toBeLessThanOrEqual(3);
      expect(fsData.ratings.toughness).toBeGreaterThanOrEqual(1);
      expect(fsData.ratings.toughness).toBeLessThanOrEqual(3);
      expect(fsData.ratings.utility).toBeGreaterThanOrEqual(1);
      expect(fsData.ratings.utility).toBeLessThanOrEqual(3);
      expect(fsData.ratings.difficulty).toBeGreaterThanOrEqual(1);
      expect(fsData.ratings.difficulty).toBeLessThanOrEqual(3);

      // 0 chữ Trung Quốc trên toàn bộ trường fullStats & loadouts
      expect(containsChineseCharacters(JSON.stringify(fsData))).toBe(false);
      if (entry.loadouts) {
        expect(containsChineseCharacters(JSON.stringify(entry.loadouts))).toBe(false);
      }
    }

    // Kiểm chứng đối chiếu chính xác từng số trên bảng Aatrox từ LoL Wiki Wild Rift (ảnh mẫu PO)
    const aatrox = mech.champions.aatrox;
    expect(aatrox).toBeDefined();
    const af = aatrox.fullStats!;
    expect(af.hpBase).toBe(630);
    expect(Math.round(af.hpBase + 14 * af.hpPerLvl)).toBe(2534);
    expect(af.hpRegenBase).toBe(6);
    expect(Math.round(af.hpRegenBase + 14 * af.hpRegenPerLvl)).toBe(20);
    expect(af.armorBase).toBe(37);
    expect(Math.round(af.armorBase + 14 * af.armorPerLvl)).toBe(100);
    expect(af.mrBase).toBe(40);
    expect(Math.round(af.mrBase + 14 * af.mrPerLvl)).toBe(68);
    expect(af.adBase).toBe(58);
    expect(Math.round(af.adBase + 14 * af.adPerLvl)).toBe(135);
    expect(af.moveSpeed).toBe(355);
    expect(af.attackRange).toBe(175);
    expect(af.asRatio).toBeCloseTo(0.664, 3);
    expect(af.rangeType).toBe('Melee');
    expect(af.adaptiveType).toBe('Physical');

    // R6: Aatrox phải có Loadouts từ trang Wiki WR:Aatrox
    expect(Array.isArray(aatrox.loadouts)).toBe(true);
    expect((aatrox.loadouts?.length ?? 0)).toBeGreaterThanOrEqual(1);
    expect(aatrox.loadouts![0].items.length).toBeGreaterThanOrEqual(5);
    expect(aatrox.loadouts![0].runes.length).toBeGreaterThanOrEqual(3);
    expect(aatrox.loadouts![0].spells.length).toBe(2);
  });

  it('R5: stat-builder.ts tính chính xác chỉ số Lv 1 vs Lv 15 của Aatrox trực tiếp từ fullStats thật', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    const lv1 = buildCombatantStatSheet({
      player: {
        team: 'ally',
        slotIndex: 0,
        championId: 'aatrox',
        level: 1,
        kills: 0,
        deaths: 0,
        assists: 0,
        gold: 500,
        keystoneId: null,
        spellIds: ['flash'],
        itemIds: [],
      },
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
      mode: '1v1',
    });

    const lv15 = buildCombatantStatSheet({
      player: {
        team: 'ally',
        slotIndex: 0,
        championId: 'aatrox',
        level: 15,
        kills: 0,
        deaths: 0,
        assists: 0,
        gold: 15000,
        keystoneId: null,
        spellIds: ['flash'],
        itemIds: [],
      },
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
      mode: '1v1',
    });

    expect(Math.round(lv1.maxHp)).toBe(630);
    expect(Math.round(lv1.armor)).toBe(37);
    expect(Math.round(lv1.mr)).toBe(40);
    expect(Math.round(lv1.ad)).toBe(58);
    expect(lv1.attackRange).toBe(175);
    expect(lv1.moveSpeed).toBe(355);

    expect(Math.round(lv15.maxHp)).toBe(2534);
    expect(Math.round(lv15.armor)).toBe(100);
    expect(Math.round(lv15.mr)).toBe(68);
    expect(Math.round(lv15.ad)).toBe(135);
    expect(lv15.attackSpeed).toBeGreaterThan(lv1.attackSpeed);
  });

  it('R7: runCombatSimulation xuất mảng frames[] 2D hợp lệ (trong biên sân, có di chuyển, hành động đánh & số sát thương 3 màu) cho cả 1v1 và 5v5', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    const sim1v1 = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_kite_and_poke',
      allyPlayers: [
        {
          team: 'ally',
          slotIndex: 0,
          championId: 'ahri',
          level: 10,
          kills: 2,
          deaths: 0,
          assists: 1,
          gold: 7200,
          keystoneId: 'electrocute',
          spellIds: ['flash', 'ignite'],
          itemIds: ['ludens-echo', 'boots-of-mana'],
        },
      ],
      enemyPlayers: [
        {
          team: 'enemy',
          slotIndex: 0,
          championId: 'aatrox',
          level: 10,
          kills: 2,
          deaths: 0,
          assists: 0,
          gold: 7200,
          keystoneId: 'conqueror',
          spellIds: ['flash', 'ignite'],
          itemIds: ['black-cleaver', 'boots-plated-steelcaps'],
        },
      ],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });

    const sim5v5 = runCombatSimulation({
      mode: '5v5',
      scenarioId: 'backline_dive',
      allyPlayers: ['garen', 'leesin', 'ahri', 'jinx', 'lulu'].map((cid, idx) => ({
        team: 'ally' as const,
        slotIndex: idx,
        championId: cid,
        level: 11,
        kills: 2,
        deaths: 1,
        assists: 3,
        gold: 8500,
        keystoneId: 'conqueror',
        spellIds: ['flash'],
        itemIds: [],
      })),
      enemyPlayers: ['aatrox', 'khazix', 'syndra', 'lucian', 'blitzcrank'].map((cid, idx) => ({
        team: 'enemy' as const,
        slotIndex: idx,
        championId: cid,
        level: 11,
        kills: 2,
        deaths: 1,
        assists: 3,
        gold: 8500,
        keystoneId: 'electrocute',
        spellIds: ['flash'],
        itemIds: [],
      })),
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });

    for (const sim of [sim1v1, sim5v5]) {
      expect(Array.isArray(sim.frames)).toBe(true);
      const frames = sim.frames!;
      expect(frames.length).toBeGreaterThanOrEqual(3);

      let totalActions = 0;
      let totalPopups = 0;
      const startPos = new Map<string, { x: number; y: number }>();
      let anyUnitMoved = false;

      for (const fr of frames) {
        expect(fr.timeSec).toBeGreaterThanOrEqual(0);
        for (const u of fr.units) {
          expect(Number.isFinite(u.x)).toBe(true);
          expect(Number.isFinite(u.y)).toBe(true);
          expect(u.x).toBeGreaterThanOrEqual(40);
          expect(u.x).toBeLessThanOrEqual(960);
          expect(u.y).toBeGreaterThanOrEqual(45);
          expect(u.y).toBeLessThanOrEqual(375);

          const key = `${u.team}-${u.slotIndex}`;
          const prev = startPos.get(key);
          if (!prev) startPos.set(key, { x: u.x, y: u.y });
          else if (Math.hypot(u.x - prev.x, u.y - prev.y) > 4) anyUnitMoved = true;
        }
        totalActions += fr.actions.length;
        totalPopups += fr.popups.length;
      }

      expect(anyUnitMoved).toBe(true);
      expect(totalActions).toBeGreaterThanOrEqual(2);
      expect(totalPopups).toBeGreaterThanOrEqual(2);
    }
  });

  it('R8: runAutoTestMatrix tự xoay bộ món đồ thử khắc chế theo đồ & lối đánh địch (Hút máu / Nhiều khiên / Phép dồn) và không trùng nội tại C3', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    const makeState = (
      allyChampId: string,
      allyItems: string[],
      enemies: Array<{ id: string; items: string[]; keystone?: string }>,
    ): LiveMatchState => ({
      matchTimeSec: 600,
      matchTimeText: '10:00',
      phase: 'mid',
      phaseLabelVi: 'Giữa trận (6–13 phút)',
      allyTotalKills: 6,
      enemyTotalKills: 8,
      allyTotalGold: 32000,
      enemyTotalGold: 34000,
      goldDiff: -2000,
      players: [
        {
          team: 'ally',
          slotIndex: 0,
          championId: allyChampId,
          level: 10,
          kills: 2,
          deaths: 1,
          assists: 1,
          gold: 7500,
          keystoneId: 'conqueror',
          spellIds: ['flash', 'ignite'],
          itemIds: allyItems,
        },
        ...enemies.map((e, idx) => ({
          team: 'enemy' as const,
          slotIndex: idx,
          championId: e.id,
          level: 11,
          kills: 3,
          deaths: 0,
          assists: 2,
          gold: 8500,
          keystoneId: e.keystone ?? 'conqueror',
          spellIds: ['flash', 'ignite'],
          itemIds: e.items,
        })),
      ],
    });

    // Kịch bản A: Địch siêu hút máu (Aatrox + Soraka + Huyết Kiếm) -> AD phải được thử đồ Vết Thương Sâu
    const healMatrix = runAutoTestMatrix({
      mode: '5v5',
      liveState: makeState('lucian', ['infinity-edge'], [
        { id: 'aatrox', items: ['bloodthirster', 'deaths-dance'] },
        { id: 'soraka', items: ['harmonic-echo'] },
      ]),
      focusAllySlot: 0,
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const healTestedIds = healMatrix.rankings
      .map((r) => r.extraItemId)
      .filter((x): x is string => Boolean(x));
    expect(
      healTestedIds.some((id) => ['mortal-reminder', 'chempunk-chainsword'].includes(id)),
    ).toBe(true);
    expect(healTestedIds).not.toContain('infinity-edge');
    expect((healMatrix.enemyContextSummaryVi ?? '').length).toBeGreaterThanOrEqual(15);

    // Kịch bản B: Địch nhiều lá chắn (Lulu + Karma + Sett + Móng Vuốt Sterak) -> Sát thủ/AD phải được thử Phá Lá Chắn (Kiếm Ác Xà)
    const shieldMatrix = runAutoTestMatrix({
      mode: '5v5',
      liveState: makeState('zed', ['youmuus-ghostblade'], [
        { id: 'lulu', items: ['ardent-censer'] },
        { id: 'karma', items: ['staff-flowing-water'] },
        { id: 'sett', items: ['steraks-gage'] },
      ]),
      focusAllySlot: 0,
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const shieldTestedIds = shieldMatrix.rankings
      .map((r) => r.extraItemId)
      .filter((x): x is string => Boolean(x));
    expect(shieldTestedIds).toContain('serpents-fang');

    // Kịch bản C: Địch dồn sát thương phép (Syndra + Evelynn + Ahri + Mũ Phù Thủy + Vọng Âm Luden) -> phải thử đồ Kháng Phép / Chống Dồn Phép
    const apMatrix = runAutoTestMatrix({
      mode: '5v5',
      liveState: makeState('tryndamere', ['infinity-edge'], [
        { id: 'syndra', items: ['ludens-echo', 'rabadon-deathcap'], keystone: 'electrocute' },
        { id: 'evelynn', items: ['lich-bane', 'rabadon-deathcap'], keystone: 'electrocute' },
        { id: 'ahri', items: ['ludens-echo'], keystone: 'electrocute' },
      ]),
      focusAllySlot: 0,
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const apTestedIds = apMatrix.rankings
      .map((r) => r.extraItemId)
      .filter((x): x is string => Boolean(x));
    expect(
      apTestedIds.some((id) =>
        [
          'force-of-nature',
          'maw-of-malmortius',
          'spirit-visage',
          'wits-end',
          'enchant-stasis',
          'amaranths-twinguard',
        ].includes(id),
      ),
    ).toBe(true);
  });

  it('R2, R3, R10 & R11: Nút "Xem đủ mọi hệ" luôn hiển thị cố định, StaticScorecardView dùng biểu đồ đè nhau & Phần 3 đồng bộ Quét Tự Động', () => {
    const matchPageSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/match-assistant/MatchAssistantPage.tsx'),
      'utf-8',
    );
    const scorecardSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/match-assistant/StaticScorecardView.tsx'),
      'utf-8',
    );
    const simPanelSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/match-assistant/TacticalSimulatorPanel.tsx'),
      'utf-8',
    );

    // R10: Không còn điều kiện ẩn nút "Xem đủ mọi hệ" khi activeChampion & selectedRole cùng null
    expect(matchPageSrc).toContain('Xem đủ mọi hệ');
    expect(matchPageSrc).not.toMatch(/\{\(activeChampion \|\| selectedRole\) && \(\s*<button[^>]*>[\s\S]*?Xem đủ mọi hệ/);

    // R11: Đồng bộ callback kết quả Quét Tự Động từ TacticalSimulatorPanel lên MatchAssistantPage -> Phần 3
    expect(matchPageSrc).toContain('onAutoMatrixChange');
    expect(simPanelSrc).toContain('onAutoMatrixChange');
    expect(simPanelSrc).toContain('BattleArena2D');

    // R2 & R3: StaticScorecardView sử dụng ScorecardCharts (Radar Tứ Giác 2 lớp + Đường Cong Trục 5)
    expect(scorecardSrc).toContain('ScorecardCharts');
  });
});
