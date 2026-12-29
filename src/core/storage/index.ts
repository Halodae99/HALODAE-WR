import type {
  PersonalBackupPayload,
  PersonalGuideOverride,
  PersonalLabState,
  PersonalPlaybook,
} from '../types/index.ts';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ImportResult {
  ok: boolean;
  errorVi?: string;
  mergedPlaybookCount?: number;
  mergedOverrideCount?: number;
}

const STORAGE_KEY = 'halodae_wr_personal_lab_v1';

function emptyState(): PersonalLabState {
  return {
    playbooks: [],
    guideOverrides: {},
  };
}

function persistState(storage: StorageLike, state: PersonalLabState): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadPersonalLab(storage: StorageLike): PersonalLabState {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();
  try {
    const parsed = JSON.parse(raw) as Partial<PersonalLabState>;
    return {
      playbooks: Array.isArray(parsed.playbooks) ? parsed.playbooks : [],
      guideOverrides:
        parsed.guideOverrides && typeof parsed.guideOverrides === 'object'
          ? parsed.guideOverrides
          : {},
    };
  } catch {
    return emptyState();
  }
}

export function savePlaybook(
  storage: StorageLike,
  playbook: PersonalPlaybook,
): PersonalLabState {
  const state = loadPersonalLab(storage);
  const idx = state.playbooks.findIndex((p) => p.id === playbook.id);
  const nextPlaybooks = [...state.playbooks];
  if (idx >= 0) {
    nextPlaybooks[idx] = playbook;
  } else {
    nextPlaybooks.push(playbook);
  }
  const next: PersonalLabState = { ...state, playbooks: nextPlaybooks };
  persistState(storage, next);
  return next;
}

export function deletePlaybook(
  storage: StorageLike,
  playbookId: string,
): PersonalLabState {
  const state = loadPersonalLab(storage);
  const next: PersonalLabState = {
    ...state,
    playbooks: state.playbooks.filter((p) => p.id !== playbookId),
  };
  persistState(storage, next);
  return next;
}

export function saveGuideOverride(
  storage: StorageLike,
  override: PersonalGuideOverride,
): PersonalLabState {
  const state = loadPersonalLab(storage);
  const next: PersonalLabState = {
    ...state,
    guideOverrides: {
      ...state.guideOverrides,
      [override.championId]: override,
    },
  };
  persistState(storage, next);
  return next;
}

export function resetGuideOverride(
  storage: StorageLike,
  championId: string,
): PersonalLabState {
  const state = loadPersonalLab(storage);
  const nextOverrides = { ...state.guideOverrides };
  delete nextOverrides[championId];
  const next: PersonalLabState = {
    ...state,
    guideOverrides: nextOverrides,
  };
  persistState(storage, next);
  return next;
}

export function exportPersonalBackup(storage: StorageLike): string {
  const state = loadPersonalLab(storage);
  const payload: PersonalBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    playbooks: state.playbooks,
    guideOverrides: state.guideOverrides,
  };
  return JSON.stringify(payload, null, 2);
}

function isValidPlaybook(obj: unknown): obj is PersonalPlaybook {
  if (!obj || typeof obj !== 'object') return false;
  const p = obj as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.championId === 'string' &&
    typeof p.titleVi === 'string' &&
    (p.playstyleTrack === 'standard_meta' || p.playstyleTrack === 'off_meta_viable') &&
    typeof p.lane === 'string' &&
    Array.isArray(p.itemIds)
  );
}

export function importPersonalBackup(
  storage: StorageLike,
  rawJson: string,
): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      errorVi: 'Tệp sao lưu không đúng định dạng JSON hợp lệ. Dữ liệu hiện có vẫn được giữ nguyên.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      errorVi: 'Cấu trúc tệp sao lưu không hợp lệ. Dữ liệu hiện có vẫn được giữ nguyên.',
    };
  }

  const payload = parsed as Partial<PersonalBackupPayload>;
  if (
    payload.version !== 1 ||
    !Array.isArray(payload.playbooks) ||
    !payload.guideOverrides ||
    typeof payload.guideOverrides !== 'object' ||
    Array.isArray(payload.guideOverrides)
  ) {
    return {
      ok: false,
      errorVi: 'Tệp sao lưu thiếu trường bắt buộc hoặc không đúng phiên bản HALODAE WR (version: 1).',
    };
  }

  if (!payload.playbooks.every(isValidPlaybook)) {
    return {
      ok: false,
      errorVi: 'Một số giáo án trong tệp sao lưu bị thiếu thông tin hợp lệ. Đã hủy nhập an toàn.',
    };
  }

  const current = loadPersonalLab(storage);
  const playbookMap = new Map<string, PersonalPlaybook>();
  for (const existing of current.playbooks) {
    playbookMap.set(existing.id, existing);
  }
  for (const incoming of payload.playbooks) {
    playbookMap.set(incoming.id, incoming);
  }

  const mergedOverrides: Record<string, PersonalGuideOverride> = {
    ...current.guideOverrides,
    ...payload.guideOverrides,
  };

  const nextState: PersonalLabState = {
    playbooks: Array.from(playbookMap.values()),
    guideOverrides: mergedOverrides,
  };
  persistState(storage, nextState);

  return {
    ok: true,
    mergedPlaybookCount: payload.playbooks.length,
    mergedOverrideCount: Object.keys(payload.guideOverrides).length,
  };
}
