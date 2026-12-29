import { describe, expect, it } from 'vitest';
import {
  deletePlaybook,
  exportPersonalBackup,
  importPersonalBackup,
  loadPersonalLab,
  resetGuideOverride,
  saveGuideOverride,
  savePlaybook,
  type StorageLike,
} from '../src/core/storage/index.ts';
import type { PersonalPlaybook } from '../src/core/types/index.ts';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

describe('08 — Lớp Dữ Liệu Cá Nhân, Sổ Tay 2 Nhánh & Sao Lưu JSON (M1.4, A5, D1, D2)', () => {
  const samplePlaybookA: PersonalPlaybook = {
    id: 'pb-malphite-ap',
    championId: 'malphite',
    titleVi: 'Malphite Đường Giữa Sốc Phép',
    playstyleTrack: 'off_meta_viable',
    lane: 'mid',
    itemIds: ['rabadon-deathcap', 'liandrys-torment'],
    tagsVi: ['Hay nhưng Độc lạ', 'Đang test'],
    notesVi: 'Dồn một combo bốc hơi xạ thủ địch nhờ 90% SMPT chiêu cuối.',
    createdAt: '2026-12-28T10:00:00Z',
    updatedAt: '2026-12-28T10:00:00Z',
  };

  const samplePlaybookB: PersonalPlaybook = {
    id: 'pb-ahri-meta',
    championId: 'ahri',
    titleVi: 'Ahri Chuẩn Meta Đảo Đường',
    playstyleTrack: 'standard_meta',
    lane: 'mid',
    itemIds: ['rabadon-deathcap', 'morellonomicon'],
    tagsVi: ['Chuẩn Meta', 'Tủ leo rank'],
    notesVi: 'Đẩy lính nhanh rồi đảo xuống Đường Rồng.',
    createdAt: '2026-12-28T11:00:00Z',
    updatedAt: '2026-12-28T11:00:00Z',
  };

  it('lưu, sửa, xóa Giáo án 2 nhánh (Chuẩn Meta & Hay Nhưng Độc Lạ) bền vững trong storage', () => {
    const storage = createMemoryStorage();
    savePlaybook(storage, samplePlaybookA);
    savePlaybook(storage, samplePlaybookB);

    const loaded = loadPersonalLab(storage);
    expect(loaded.playbooks).toHaveLength(2);
    expect(loaded.playbooks.map((p) => p.playstyleTrack)).toEqual(
      expect.arrayContaining(['off_meta_viable', 'standard_meta']),
    );

    deletePlaybook(storage, 'pb-ahri-meta');
    expect(loadPersonalLab(storage).playbooks.map((p) => p.id)).toEqual(['pb-malphite-ap']);
  });

  it('lưu chỉnh sửa Cẩm nang riêng và khôi phục bản gốc chỉ ảnh hưởng đúng tướng đó (D1)', () => {
    const storage = createMemoryStorage();
    saveGuideOverride(storage, {
      championId: 'ahri',
      summaryVi: 'Ahri ghi chú riêng',
      updatedAt: '2026-12-29T00:00:00Z',
    });
    saveGuideOverride(storage, {
      championId: 'garen',
      summaryVi: 'Garen ghi chú riêng',
      updatedAt: '2026-12-29T00:00:00Z',
    });

    resetGuideOverride(storage, 'ahri');
    const state = loadPersonalLab(storage);
    expect(state.guideOverrides.ahri).toBeUndefined();
    expect(state.guideOverrides.garen?.summaryVi).toBe('Garen ghi chú riêng');
  });

  it('nhập file JSON hỏng/sai định dạng (A5) báo lỗi tiếng Việt an toàn và KHÔNG làm mất dữ liệu đang có', () => {
    const storage = createMemoryStorage();
    savePlaybook(storage, samplePlaybookA);

    const badJsonRes = importPersonalBackup(storage, '{day-khong-phai-json');
    expect(badJsonRes.ok).toBe(false);
    expect(badJsonRes.errorVi).toBeTruthy();

    const wrongSchemaRes = importPersonalBackup(storage, JSON.stringify({ hello: 'world' }));
    expect(wrongSchemaRes.ok).toBe(false);
    expect(wrongSchemaRes.errorVi).toBeTruthy();

    // Dữ liệu đang có vẫn nguyên vẹn 100%
    expect(loadPersonalLab(storage).playbooks).toHaveLength(1);
    expect(loadPersonalLab(storage).playbooks[0].id).toBe('pb-malphite-ap');
  });

  it('xuất & nhập sao lưu JSON hợp lệ (A5): gộp thông minh (merge) theo ID, không xóa nhầm giáo án cũ', () => {
    const device1 = createMemoryStorage();
    savePlaybook(device1, samplePlaybookA);
    const exportedFromDevice1 = exportPersonalBackup(device1);

    const device2 = createMemoryStorage();
    savePlaybook(device2, samplePlaybookB);
    // Đã có bản cũ hơn của pb-malphite-ap trên thiết bị 2
    savePlaybook(device2, { ...samplePlaybookA, titleVi: 'Tên cũ' });

    const imported = importPersonalBackup(device2, exportedFromDevice1);
    expect(imported.ok).toBe(true);

    const merged = loadPersonalLab(device2);
    expect(merged.playbooks).toHaveLength(2);
    expect(merged.playbooks.find((p) => p.id === 'pb-ahri-meta')).toBeDefined();
    expect(merged.playbooks.find((p) => p.id === 'pb-malphite-ap')?.titleVi).toBe(
      'Malphite Đường Giữa Sốc Phép',
    );
  });
});
