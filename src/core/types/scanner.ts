import type { LaneId, ThreatTag } from './index.ts';
import type { LiveMatchState } from './tactics.ts';

export type ScanScreenMode = 'scoreboard' | 'champ_select';

export type DevicePresetId = 'ipad_landscape' | 'wide_16_9' | 'phone_tall';

export type DeviceKind = 'ipad' | 'iphone' | 'android' | 'desktop';

export interface NormalizedBox {
  x: number; // 0..1
  y: number; // 0..1
  w: number; // 0..1
  h: number; // 0..1
}

export interface GridCalibration {
  presetId: DevicePresetId;
  screenMode: ScanScreenMode;
  offsetX: number; // -0.15 .. 0.15
  offsetY: number; // -0.15 .. 0.15
  scaleX: number; // 0.7 .. 1.3
  scaleY: number; // 0.7 .. 1.3
}

export interface ChampionVisualFingerprint {
  championId: string;
  /** 8x8 RGB flattened (192 values 0..255) từ vùng trung tâm hình tròn avatar */
  rgb8x8: number[];
}

export interface VisualFingerprintsData {
  version: 1;
  patch: string;
  updatedAt: string;
  gridSize: 8;
  champions: ChampionVisualFingerprint[];
}

export type ItemFingerprintTier = 'completed' | 'boots' | 'enchant' | 'component';

export interface ItemVisualFingerprint {
  itemId: string;
  nameVi: string;
  iconUrl: string;
  tier: ItemFingerprintTier;
  gameModes?: ('ranked' | 'aram')[];
  aramExclusive?: boolean;
  enemyThreatSignals: ThreatTag[];
  /** 8x8 RGB flattened (192 values 0..255) từ vùng lõi 82% hình vuông icon trang bị */
  rgb8x8: number[];
}

export interface ItemFingerprintsData {
  version: 1;
  patch: string;
  updatedAt: string;
  gridSize: 8;
  items: ItemVisualFingerprint[];
}

export interface ScannedEnemyItemEntry {
  slotIndex: number; // 0..5
  itemId: string;
  nameVi: string;
  iconUrl?: string;
  tier: ItemFingerprintTier;
  confidence: number; // 0..100
}

export interface ScannedEnemyItemRow {
  enemySlotIndex: number; // 0..4
  championId: string | null;
  items: ScannedEnemyItemEntry[];
}

export interface SlotCandidate {
  championId: string;
  score: number; // 0..100
}

export interface ScannedSlotResult {
  team: 'ally' | 'enemy';
  slotIndex: number; // 0..4
  isEmpty: boolean;
  championId: string | null;
  confidence: number; // 0..100
  topCandidates: SlotCandidate[];
}

export interface ScreenshotScanResult {
  screenMode: ScanScreenMode;
  presetId: DevicePresetId;
  imageWidth: number;
  imageHeight: number;
  isPortraitWarning: boolean;
  lowConfidenceWarning: boolean;
  averageConfidence: number;
  warningVi?: string;
  shouldAutoApply: boolean;
  slots: ScannedSlotResult[];
  allyChampionIds: string[];
  enemyChampionIds: string[];
  allyItemRows?: ScannedEnemyItemRow[];
  detectedAllyItemIds?: string[];
  enemyItemRows?: ScannedEnemyItemRow[];
  detectedEnemyItemIds?: string[];
  inferredEnemyItemThreats?: ThreatTag[];
  liveState?: LiveMatchState;
}

export interface StaticAxisBreakdown {
  damageBalance: number; // 0..100
  teamfightControl: number; // 0..100
  matchupAdvantage: number; // 0..100
  metaStrength: number; // 0..100
  totalScore: number; // 0..100
}

export interface PowerCurveScore {
  early: number; // 0..100
  mid: number; // 0..100
  late: number; // 0..100
}

export interface StaticMatchScorecard {
  isReady: boolean;
  isPartial: boolean;
  partialNoticeVi?: string;
  allyCount: number;
  enemyCount: number;
  ally: StaticAxisBreakdown;
  enemy: StaticAxisBreakdown;
  advantageDelta: number; // ally.totalScore - enemy.totalScore
  verdictVi: string;
  allyCurve: PowerCurveScore;
  enemyCurve: PowerCurveScore;
  gamePlanPhaseVi: string;
  inferredEnemyThreats: ThreatTag[];
  keyInsightsVi: string[];
}

export interface ScanCorrectionEntry {
  team: 'ally' | 'enemy';
  slotIndex: number;
  fromChampionId: string | null;
  toChampionId: string | null;
}

export interface PostMatchFeedback {
  id: string;
  matchId?: string;
  submittedAt: string;
  testerName: string;
  deviceKind: DeviceKind;
  screenResolution: string;
  presetId: DevicePresetId;
  matchOutcome: 'win' | 'loss' | 'unknown';
  scanAccuracyRating?: number; // 1..5
  adviceHelpfulRating?: number; // 1..5
  commentVi: string;
  syncState: 'pending' | 'synced' | 'error';
  remoteSha?: string;
  lastSyncErrorVi?: string;
}

export interface MatchTelemetryRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  patch: string;
  testerName: string;
  deviceKind: DeviceKind;
  screenResolution: string;
  screenMode: ScanScreenMode;
  calibration: GridCalibration;
  userLane?: LaneId;
  userChampionId?: string | null;
  rawScannedAllyIds: string[];
  rawScannedEnemyIds: string[];
  allyChampionIds: string[];
  enemyChampionIds: string[];
  enemyItemIds: string[];
  scanCorrections: ScanCorrectionEntry[];
  averageScanConfidence: number;
  scorecard: StaticMatchScorecard | null;
  matchOutcome: 'win' | 'loss' | 'unknown';
  feedback?: Omit<PostMatchFeedback, 'syncState' | 'remoteSha' | 'lastSyncErrorVi'>;
  syncState: 'pending' | 'synced' | 'error';
  remoteSha?: string;
  lastSyncErrorVi?: string;
}

export interface TelemetrySummaryForAntigravity {
  totalMatches: number;
  totalFeedbacks: number;
  scannedSlotsTotal: number;
  correctedSlotsTotal: number;
  estimatedScanAccuracyPercent: number;
  mostCorrectedChampions: Array<{ championId: string; count: number }>;
  predictedAdvantageWinRate: {
    favorableMatches: number;
    favorableWins: number;
    unfavorableMatches: number;
    unfavorableWins: number;
  };
}
