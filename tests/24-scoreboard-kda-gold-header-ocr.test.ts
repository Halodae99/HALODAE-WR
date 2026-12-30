import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ScannedPlayerStats } from '../src/core/types/tactics.ts';
import {
  parseCompactTeamGold,
  parseTeamKillCount,
  reconcileScoreboardTotals,
} from '../src/core/tactics-engine/live-state-parser.ts';
import { getScoreboardTelemetryGeometry } from '../src/core/scanner-engine/rune-spell-matcher.ts';

function makePlayer(
  team: 'ally' | 'enemy',
  slotIndex: number,
  championId: string,
  kills: number | null,
  deaths: number | null,
  assists: number | null,
  gold: number | null,
  level = 8,
): ScannedPlayerStats {
  return {
    team,
    slotIndex,
    championId,
    level,
    kills,
    deaths,
    assists,
    gold,
    keystoneId: null,
    spellIds: ['flash'],
    itemIds: [],
  };
}

describe('24 — Sửa OCR 10/10 KDA, 10/10 Vàng & Đối Soát Thanh Tiêu Đề Bảng Điểm (Spec 010)', () => {
  it('K3 & K4: parseCompactTeamGold và parseTeamKillCount đọc chuẩn mọi biến thể Việt/Anh và loại chuỗi rác', () => {
    expect(parseCompactTeamGold('22,8K')).toBe(22800);
    expect(parseCompactTeamGold('26,9K')).toBe(26900);
    expect(parseCompactTeamGold('22.8k')).toBe(22800);
    expect(parseCompactTeamGold('22,8')).toBe(22800);
    expect(parseCompactTeamGold('104,5K')).toBe(104500);
    expect(parseCompactTeamGold('8,4K')).toBe(8400);
    expect(parseCompactTeamGold('')).toBeNull();
    expect(parseCompactTeamGold('abc')).toBeNull();
    expect(parseCompactTeamGold('0,2K')).toBeNull();
    expect(parseCompactTeamGold('999')).toBeNull();

    expect(parseTeamKillCount('2')).toBe(2);
    expect(parseTeamKillCount('14')).toBe(14);
    expect(parseTeamKillCount('0')).toBe(0);
    expect(parseTeamKillCount('38')).toBe(38);
    expect(parseTeamKillCount('120')).toBeNull();
    expect(parseTeamKillCount('')).toBeNull();
  });

  it('C1=A & K4: reconcileScoreboardTotals khớp tuyệt đối 2 VS 14 và 22,8K vs 26,9K (-4.100g) trên đúng dữ liệu trận iPad của PO', () => {
    const players: ScannedPlayerStats[] = [
      makePlayer('ally', 0, 'tryndamere', 1, 4, 0, 6355, 10),
      makePlayer('ally', 1, 'evelynn', 1, 2, 0, 4679, 8),
      makePlayer('ally', 2, 'sivir', 0, 1, 1, 4522, 8),
      makePlayer('ally', 3, 'yone', 0, 4, 0, 3989, 8),
      makePlayer('ally', 4, 'masteryi', 0, 3, 1, 3236, 7),
      makePlayer('enemy', 0, 'syndra', 6, 0, 0, 6248, 9),
      makePlayer('enemy', 1, 'shyvana', 3, 0, 0, 5688, 9),
      makePlayer('enemy', 2, 'lucian', 2, 0, 2, 5630, 8),
      makePlayer('enemy', 3, 'blitzcrank', 1, 1, 3, 4887, 8),
      makePlayer('enemy', 4, 'aatrox', 2, 1, 0, 4271, 9),
    ];

    const res = reconcileScoreboardTotals({
      players,
      headerAllyKills: 2,
      headerEnemyKills: 14,
      hudAllyKills: 2,
      hudEnemyKills: 14,
      headerAllyGold: 22800,
      headerEnemyGold: 26900,
    });

    expect(res.allyTotalKills).toBe(2);
    expect(res.enemyTotalKills).toBe(14);
    expect(res.allyTotalGold).toBe(22800);
    expect(res.enemyTotalGold).toBe(26900);
    expect(res.goldDiff).toBe(-4100);
    // Vàng từng tướng đã đọc được giữ nguyên chính xác từng đồng
    expect(res.players.find((p) => p.championId === 'tryndamere')?.gold).toBe(6355);
    expect(res.players.find((p) => p.championId === 'syndra')?.gold).toBe(6248);
  });

  it('K5: Khi 1 tướng bị che khuất ô vàng (Tryndamere = null), tự động bù vàng từ Tiêu đề và giữ chênh lệch -4.100g (không sai thành -10.298g)', () => {
    const players: ScannedPlayerStats[] = [
      makePlayer('ally', 0, 'tryndamere', null, null, null, null, 10),
      makePlayer('ally', 1, 'evelynn', 1, 2, 0, 4679, 8),
      makePlayer('ally', 2, 'sivir', null, null, null, 4522, 8),
      makePlayer('ally', 3, 'yone', null, null, null, 3989, 8),
      makePlayer('ally', 4, 'masteryi', null, null, null, 3236, 7),
      makePlayer('enemy', 0, 'syndra', 6, 0, 0, 6248, 9),
      makePlayer('enemy', 1, 'shyvana', 3, 0, 0, 5688, 9),
      makePlayer('enemy', 2, 'lucian', 2, 0, 2, 5630, 8),
      makePlayer('enemy', 3, 'blitzcrank', null, null, null, 4887, 8),
      makePlayer('enemy', 4, 'aatrox', null, null, null, 4271, 9),
    ];

    const res = reconcileScoreboardTotals({
      players,
      headerAllyKills: 2,
      headerEnemyKills: 14,
      hudAllyKills: 2,
      hudEnemyKills: 14,
      headerAllyGold: 22800,
      headerEnemyGold: 26900,
    });

    expect(res.allyTotalKills).toBe(2);
    expect(res.enemyTotalKills).toBe(14);
    expect(res.allyTotalGold).toBe(22800);
    expect(res.enemyTotalGold).toBe(26900);
    expect(res.goldDiff).toBe(-4100);
    // Tryndamere khuyết đúng 1 người trong 5 -> tự suy luận bù 22800 - 16426 = 6374g
    expect(res.players.find((p) => p.championId === 'tryndamere')?.gold).toBe(6374);
    // 4 đồng minh đã đọc được giữ nguyên chính xác
    expect(res.players.find((p) => p.championId === 'evelynn')?.gold).toBe(4679);
  });

  it('K4: Chống lỗi OCR Tiêu đề đọc nhỏ vô lý hơn tổng 5 dòng đã đọc được', () => {
    const players: ScannedPlayerStats[] = [
      makePlayer('ally', 0, 'tryndamere', 1, 4, 0, 6355, 10),
      makePlayer('ally', 1, 'evelynn', 1, 2, 0, 4679, 8),
      makePlayer('ally', 2, 'sivir', 0, 1, 1, 4522, 8),
      makePlayer('ally', 3, 'yone', 0, 4, 0, 3989, 8),
      makePlayer('ally', 4, 'masteryi', 0, 3, 1, 3236, 7),
      makePlayer('enemy', 0, 'syndra', 6, 0, 0, 6248, 9),
      makePlayer('enemy', 1, 'shyvana', 3, 0, 0, 5688, 9),
      makePlayer('enemy', 2, 'lucian', 2, 0, 2, 5630, 8),
      makePlayer('enemy', 3, 'blitzcrank', 1, 1, 3, 4887, 8),
      makePlayer('enemy', 4, 'aatrox', 2, 1, 0, 4271, 9),
    ];

    // Giả lập tiêu đề bị OCR lỗi (enemyKills=4 thay vì 14, allyGold=1200 thay vì 22800)
    const res = reconcileScoreboardTotals({
      players,
      headerAllyKills: 9,
      headerEnemyKills: 4,
      hudAllyKills: 2,
      hudEnemyKills: 14,
      headerAllyGold: 1200,
      headerEnemyGold: null,
    });

    expect(res.allyTotalKills).toBe(2);
    expect(res.enemyTotalKills).toBe(14);
    expect(res.allyTotalGold).toBe(22781);
    expect(res.enemyTotalGold).toBe(26724);
    expect(res.goldDiff).toBe(22781 - 26724);
  });

  it('P10.2, K1, K2 & K6: Tọa độ 6 ô Tiêu đề/HUD hợp lệ cho cả 3 khung thiết bị và scoreboard-ocr dùng đơn ô PSM 7/8 + đối soát', () => {
    for (const preset of ['ipad_landscape', 'wide_16_9', 'phone_tall'] as const) {
      const g = getScoreboardTelemetryGeometry(preset);
      const boxes = [
        g.headerAllyKillsBox,
        g.headerEnemyKillsBox,
        g.headerAllyGoldBox,
        g.headerEnemyGoldBox,
        g.hudAllyKillsBox,
        g.hudEnemyKillsBox,
      ];
      for (const b of boxes) {
        expect(b).toBeDefined();
        expect(b.x).toBeGreaterThan(0);
        expect(b.y).toBeGreaterThan(0);
        expect(b.w).toBeGreaterThan(0.01);
        expect(b.h).toBeGreaterThan(0.01);
        expect(b.x + b.w).toBeLessThan(1);
        expect(b.y + b.h).toBeLessThan(1);
      }
    }

    const ocrSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/core/scanner-engine/scoreboard-ocr.ts'),
      'utf-8',
    );
    expect(ocrSrc).toContain('reconcileScoreboardTotals');
    expect(ocrSrc).toContain('tessedit_pageseg_mode');
    expect(ocrSrc).toContain('adaptive_luma');
  });
});
