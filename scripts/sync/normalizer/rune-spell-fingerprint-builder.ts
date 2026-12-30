import type { GameEncyclopediaData } from '../../../src/core/types/encyclopedia.ts';
import type {
  RuneSpellFingerprintsData,
  RuneSpellVisualFingerprint,
} from '../../../src/core/types/tactics.ts';
import { extractSquareRgb8x8FromPng } from './item-fingerprint-builder.ts';

const RIFT_SPELL_IDS = new Set([
  'flash',
  'ignite',
  'smite',
  'exhaust',
  'barrier',
  'ghost',
  'heal',
  'cleanse',
  'teleport',
]);

// Biến thể biểu tượng phép bổ trợ nâng cấp trong trận (C14: Trừng Phạt nâng cấp màu xanh)
const EXTRA_SPELL_VARIANTS: Array<{ id: string; nameVi: string; iconUrl: string }> = [
  {
    id: 'smite',
    nameVi: 'Trừng Phạt',
    iconUrl: 'https://wiki.leagueoflegends.com/en-us/images/Chilling_Smite_WR.png',
  },
];

async function buildGroupFingerprints(
  entries: Array<{ id: string; nameVi: string; iconUrl: string }>,
  prevByUrl: Map<string, RuneSpellVisualFingerprint>,
  prevById: Map<string, RuneSpellVisualFingerprint>,
): Promise<RuneSpellVisualFingerprint[]> {
  const out: RuneSpellVisualFingerprint[] = [];
  const batch = await Promise.all(
    entries.map(async (entry): Promise<RuneSpellVisualFingerprint | null> => {
      try {
        const res = await fetch(entry.iconUrl, {
          headers: { 'User-Agent': 'HALODAE-WR-Sync/1.0' },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        const rgb8x8 = extractSquareRgb8x8FromPng(buf);
        return {
          id: entry.id,
          nameVi: entry.nameVi,
          iconUrl: entry.iconUrl,
          rgb8x8,
        };
      } catch {
        return prevByUrl.get(entry.iconUrl) ?? prevById.get(entry.id) ?? null;
      }
    }),
  );

  for (const fp of batch) {
    if (fp) out.push(fp);
  }
  return out;
}

export async function buildRuneSpellFingerprints(params: {
  encyclopedia: GameEncyclopediaData;
  previous?: RuneSpellFingerprintsData | null;
}): Promise<RuneSpellFingerprintsData> {
  const { encyclopedia, previous = null } = params;

  const prevKeystonesById = new Map(
    (previous?.keystones ?? []).map((fp) => [fp.id, fp]),
  );
  const prevKeystonesByUrl = new Map(
    (previous?.keystones ?? []).map((fp) => [fp.iconUrl, fp]),
  );
  const prevSpellsById = new Map(
    (previous?.spells ?? []).map((fp) => [fp.id, fp]),
  );
  const prevSpellsByUrl = new Map(
    (previous?.spells ?? []).map((fp) => [fp.iconUrl, fp]),
  );

  const keystoneEntries = encyclopedia.runes
    .filter((r) => r.tree === 'keystone' && r.iconUrl)
    .map((r) => ({ id: r.id, nameVi: r.nameVi, iconUrl: r.iconUrl }));

  const spellEntries = [
    ...encyclopedia.spells
      .filter((s) => RIFT_SPELL_IDS.has(s.id) && s.iconUrl)
      .map((s) => ({ id: s.id, nameVi: s.nameVi, iconUrl: s.iconUrl })),
    ...EXTRA_SPELL_VARIANTS,
  ];

  const [keystones, spells] = await Promise.all([
    buildGroupFingerprints(keystoneEntries, prevKeystonesByUrl, prevKeystonesById),
    buildGroupFingerprints(spellEntries, prevSpellsByUrl, prevSpellsById),
  ]);

  return {
    version: 1,
    patch: encyclopedia.patch,
    updatedAt: new Date().toISOString(),
    gridSize: 8,
    keystones,
    spells,
  };
}
