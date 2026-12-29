import type {
  ChampionRole,
  DifficultyLevel,
  ItemUserClass,
  LaneId,
  MetaTierGrade,
  PlaystyleTrack,
  RankTierId,
  SkillRoleTagVi,
  ThreatTag,
} from '../core/types/index.ts';

export const LANES_VI: Array<{ id: LaneId; label: string; shortLabel: string }> = [
  { id: 'baron', label: 'Đường Baron', shortLabel: 'Baron' },
  { id: 'jungle', label: 'Đi Rừng', shortLabel: 'Rừng' },
  { id: 'mid', label: 'Đường Giữa', shortLabel: 'Giữa' },
  { id: 'dragon', label: 'Đường Rồng', shortLabel: 'Rồng' },
  { id: 'support', label: 'Hỗ Trợ', shortLabel: 'Hỗ Trợ' },
];

export const LANE_MAP_VI: Record<LaneId, string> = {
  baron: 'Đường Baron',
  jungle: 'Đi Rừng',
  mid: 'Đường Giữa',
  dragon: 'Đường Rồng',
  support: 'Hỗ Trợ',
};

export const RANK_TIERS_VI: Array<{ id: RankTierId; label: string }> = [
  { id: 'diamond_plus', label: 'Kim Cương+' },
  { id: 'master_plus', label: 'Cao Thủ+' },
  { id: 'challenger_plus', label: 'Thách Đấu+' },
  { id: 'sovereign', label: 'Đỉnh Cao' },
  { id: 'legendary', label: 'Huyền Thoại' },
];

export const ROLES_VI: Array<{ id: ChampionRole; label: string }> = [
  { id: 'fighter', label: 'Đấu sĩ' },
  { id: 'mage', label: 'Pháp sư' },
  { id: 'marksman', label: 'Xạ thủ' },
  { id: 'assassin', label: 'Sát thủ' },
  { id: 'tank', label: 'Đỡ đòn' },
  { id: 'support', label: 'Hỗ trợ' },
];

export const ROLE_MAP_VI: Record<ChampionRole, string> = {
  fighter: 'Đấu sĩ',
  mage: 'Pháp sư',
  marksman: 'Xạ thủ',
  assassin: 'Sát thủ',
  tank: 'Đỡ đòn',
  support: 'Hỗ trợ',
};

export const ITEM_CLASS_VI: Record<ItemUserClass, string> = {
  physical: 'Sát thương Vật lý (Xạ thủ / Đấu sĩ / Sát thủ)',
  magic: 'Sát thương Phép (Pháp sư)',
  tank: 'Chống chịu (Đỡ đòn)',
  support: 'Hỗ trợ',
};

export const DIFFICULTY_VI: Record<DifficultyLevel, { label: string; color: string }> = {
  easy: { label: 'Dễ làm quen', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  medium: { label: 'Trung bình', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  hard: { label: 'Khó làm chủ', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
};

export const TIER_COLORS: Record<MetaTierGrade, string> = {
  'S+': 'bg-amber-400/20 text-amber-300 border-amber-400/50',
  S: 'bg-teal-400/20 text-teal-300 border-teal-400/50',
  A: 'bg-sky-400/20 text-sky-300 border-sky-400/40',
  B: 'bg-indigo-400/15 text-indigo-300 border-indigo-400/30',
  C: 'bg-slate-600/25 text-slate-300 border-slate-500/40',
  D: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const THREAT_OPTIONS_VI: Array<{ id: ThreatTag; label: string; desc: string }> = [
  { id: 'heavy_heal', label: 'Địch hồi máu mạnh', desc: 'Aatrox, Soraka, Mundo, Vladimir, Huyết Kiếm' },
  { id: 'heavy_armor', label: 'Địch lên nhiều giáp', desc: 'Malphite, Rammus, Ornn, Giáp Gai, Tim Băng' },
  { id: 'heavy_mr', label: 'Địch nhiều kháng phép', desc: 'Giáp Thiên Nhiên, Giáp Tâm Linh, Chùy Gai' },
  { id: 'heavy_burst', label: 'Địch sốc sát thương mạnh', desc: 'Zed, Fizz, Syndra, Rengar, Sát thủ dồn chiêu' },
  { id: 'heavy_shield', label: 'Địch nhiều lá chắn', desc: 'Lulu, Karma, Sett, Shen, Nỏ Tử Thủ' },
  { id: 'heavy_cc', label: 'Địch nhiều khống chế cứng', desc: 'Leona, Nautilus, Morgana, Lissandra, Ashe' },
  { id: 'heavy_crit_as', label: 'Địch chí mạng / tốc đánh cao', desc: 'Jinx, Yasuo, Yone, Master Yi, Vô Cực Kiếm' },
  { id: 'heavy_hp', label: 'Địch siêu trâu máu', desc: 'Trái Tim Khổng Thần, Sion, Mundo, Volibear' },
];

export const SKILL_TAG_COLORS: Record<SkillRoleTagVi, string> = {
  'Nội tại': 'bg-slate-700/60 text-slate-200 border-slate-500/40',
  'Sát thương chính': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  'Khống chế': 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  'Cơ động': 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Hồi phục': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'Phòng thủ': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'Hỗ trợ': 'bg-teal-500/20 text-teal-300 border-teal-500/40',
};

export const PLAYSTYLE_TRACK_VI: Record<PlaystyleTrack, { label: string; color: string }> = {
  standard_meta: {
    label: 'Chuẩn Meta',
    color: 'bg-teal-500/15 text-teal-300 border-teal-400/40',
  },
  off_meta_viable: {
    label: 'Hay Nhưng Độc Lạ',
    color: 'bg-amber-500/15 text-amber-300 border-amber-400/40',
  },
};

export const RUNE_TREE_VI: Record<string, string> = {
  keystone: 'Ngọc Siêu Cấp',
  domination: 'Áp Đảo',
  precision: 'Chuẩn Xác',
  resolve: 'Kiên Định',
  inspiration: 'Cảm Hứng',
};
