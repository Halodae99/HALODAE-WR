import type { Item, Rune, SummonerSpell } from '../../../src/core/types/index.ts';
import type { ItemFingerprintsData } from '../../../src/core/types/scanner.ts';
import type {
  EncyclopediaItem,
  EncyclopediaItemGroup,
  EncyclopediaRune,
  EncyclopediaRuneTree,
  EncyclopediaSpell,
  GameBasicsSection,
  GameEncyclopediaData,
} from '../../../src/core/types/encyclopedia.ts';
import { containsChineseCharacters } from '../../../src/core/search/index.ts';
import {
  ARAM_EXCLUSIVE_CN_ITEMS,
  isIgnoredCnEquip,
} from './item-mode-catalog.ts';

interface CnEquipRaw {
  equipId: string;
  name?: string;
  iconPath?: string;
  from?: string[];
  type?: string;
  price?: string;
  hp?: string;
  armor?: string;
  magicBlock?: string;
  ad?: string;
  magicAttack?: string;
  critRate?: string;
  attackSpeed?: string;
  healthPerAttack?: string;
  healthPerMagic?: string;
  armorPene?: string;
  armorPeneRate?: string;
  magicPene?: string;
  magicPeneRate?: string;
  mp?: string;
  cd?: string;
  moveSpeed?: string;
  moveRate?: string;
}

interface DDragonItemDetailRaw {
  name?: string;
  description?: string;
  plaintext?: string;
}

interface CnRuneRaw {
  runeId: string;
  name: string;
  type: string;
  primarySlotIndex: string;
  iconPath?: string;
}

interface CnSkillRaw {
  skillId: string;
  name: string;
  iconPath?: string;
  mode?: string;
}

interface RuneViMeta {
  id: string;
  nameVi: string;
  tree: EncyclopediaRuneTree;
  slotLabelVi: string;
  summaryVi: string;
  detailVi: string;
}

// Từ điển 100% Tiếng Việt cho toàn bộ 55 Ngọc Tái Tổ Hợp chính thức trong Tốc Chiến
const CN_RUNE_VI_MAP: Record<string, RuneViMeta> = {
  // === NGỌC SIÊU CẤP (13 viên) ===
  '572111001': {
    id: 'grasp',
    nameVi: 'Quyền Năng Bất Diệt',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Cường hóa đòn đánh gây thêm sát thương phép, hồi máu và cộng máu tối đa vĩnh viễn.',
    detailVi: 'Trong giao tranh mỗi 3 giây, đòn đánh kế tiếp lên tướng gây thêm 3% máu tối đa thành sát thương phép, hồi máu và tăng vĩnh viễn máu tối đa (giảm 60% với tướng đánh xa).',
  },
  '572112001': {
    id: 'conqueror',
    nameVi: 'Chinh Phục',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Tích cộng dồn sát thương thích ứng khi đánh/dùng chiêu, tối đa nhận thêm hút máu toàn phần.',
    detailVi: 'Mỗi đòn đánh hoặc kỹ năng riêng biệt trúng tướng cộng 1 tầng (tối đa 6 tầng) tăng SMCK/SMPT. Đủ 6 tầng nhận thêm hút máu toàn phần (9% cận chiến / 5% đánh xa).',
  },
  '572113001': {
    id: 'electrocute',
    nameVi: 'Sốc Điện',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Trúng 3 đòn đánh hoặc kỹ năng khác nhau trong 3 giây gây nổ sát thương thích ứng lớn.',
    detailVi: 'Rất mạnh cho Sát thủ và Pháp sư dồn sát thương nhanh giai đoạn đi đường và bắt lẻ chủ lực máu giấy.',
  },
  '572114001': {
    id: 'aery',
    nameVi: 'Triệu Hồi Aery',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Cấu rỉa thêm sát thương lên kẻ địch hoặc bay sang tạo lá chắn cho đồng minh.',
    detailVi: 'Lựa chọn linh hoạt nhất cho Hỗ trợ buff (Lulu, Nami, Janna, Karma) và Pháp sư cấu rỉa liên tục.',
  },
  '572115001': {
    id: 'phase-rush',
    nameVi: 'Tăng Tốc Pha',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Trúng 3 đòn/kỹ năng trong 4 giây nhận bùng nổ tốc chạy, kháng làm chậm và giảm hồi chiêu.',
    detailVi: 'Tuyệt vời cho Pháp sư kiểm soát hoặc Đấu sĩ cần thả diều, thoát gank hoặc bám đuổi mục tiêu cơ động.',
  },
  '572116001': {
    id: 'fleet-footwork',
    nameVi: 'Bước Chân Thần Tốc',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Di chuyển và đánh tích năng lượng, đòn đánh kế tiếp hồi máu và tăng tốc chạy thoáng chốc.',
    detailVi: 'Giúp Xạ thủ hoặc tướng đi đường kèo khó trụ đường bền bỉ hơn trước các kèo cấu rỉa mạnh.',
  },
  '572120001': {
    id: 'lethal-tempo',
    nameVi: 'Nhịp Độ Chết Người',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Đánh trúng tướng cộng dồn tốc độ đánh cực lớn, tối đa nhận thêm tầm đánh.',
    detailVi: 'Ngọc trấn phái cho Xạ thủ đánh tay và Đấu sĩ tốc đánh (Jinx, Master Yi, Tryndamere, Yone, Yasuo).',
  },
  '572122001': {
    id: 'first-strike',
    nameVi: 'Đòn Phủ Đầu',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Ra tay trước địch gây thêm sát thương chuẩn và nhận thưởng vàng trực tiếp.',
    detailVi: 'Giúp tướng dồn sát thương tầm xa hoặc sát thủ lăn cầu tuyết lượng vàng vượt trội ở giữa trận.',
  },
  '572123001': {
    id: 'empowerment',
    nameVi: 'Sẵn Sàng Tấn Công',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Đánh 3 đòn lên cùng một tướng gây sát thương thích ứng và khiến địch chịu thêm sát thương.',
    detailVi: 'Cực mạnh cho Lucian, Vayne, Tristana, Renekton hay các tướng kích 3 đòn đánh cực nhanh.',
  },
  '572124001': {
    id: 'arcane-comet',
    nameVi: 'Thiên Thạch Bí Ẩn',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Kỹ năng trúng tướng triệu hồi thiên thạch rơi xuống vị trí địch gây sát thương diện rộng.',
    detailVi: 'Hợp nhất với Pháp sư hoặc tướng cấu rỉa có làm chậm/khống chế (Lux, Morgana, Zyra, Syndra, Malphite).',
  },
  '572126001': {
    id: 'dark-harvest',
    nameVi: 'Thu Thập Hắc Ám',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Gây sát thương lên tướng dưới 50% máu để thu thập Linh Hồn, tăng vĩnh viễn sát thương kết liễu.',
    detailVi: 'Càng về cuối trận càng mạnh khi tích được nhiều linh hồn, tự làm mới hồi chiêu khi tham gia hạ gục.',
  },
  '572127001': {
    id: 'glacial-augment',
    nameVi: 'Nâng Cấp Băng Giá',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Khống chế cứng tướng địch tạo 3 tia băng làm chậm mạnh và giảm sát thương địch gây ra cho đồng minh.',
    detailVi: 'Rất hiệu quả cho Hỗ trợ mở giao tranh và Đỡ đòn (Blitzcrank, Thresh, Leona, Nautilus, Braum).',
  },
  '572129001': {
    id: 'guardian',
    nameVi: 'Hộ Vệ',
    tree: 'keystone',
    slotLabelVi: 'Ngọc Siêu Cấp',
    summaryVi: 'Tạo lớp lá chắn bảo vệ bản thân và đồng minh gần nhất khi cả hai sắp chịu sát thương lớn.',
    detailVi: 'Ngọc phòng thủ bảo kê xạ thủ siêu chắc tay khi gặp cặp đôi đường Rồng dồn sát thương mạnh.',
  },

  // === NHÁNH ÁP ĐẢO (DOMINATION) ===
  '572217001': {
    id: 'sudden-impact',
    nameVi: 'Tác Động Bất Chợt',
    tree: 'domination',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Sau khi lướt, nhảy, dịch chuyển hoặc thoát tàng hình nhận thêm sát thương chuẩn/xuyên giáp phép.',
    detailVi: 'Phù hợp tuyệt đối với Sát thủ và Đấu sĩ cơ động (Evelynn, Zed, Akali, Lee Sin, Tryndamere).',
  },
  '572514001': {
    id: 'empowered-attack',
    nameVi: 'Đòn Đánh Cường Hóa',
    tree: 'domination',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Mỗi vài giây, đòn đánh thường kế tiếp lên tướng gây thêm sát thương thích ứng.',
    detailVi: 'Tăng mạnh khả năng trao đổi ngắn tay giai đoạn đi đường cho Xạ thủ và tướng đánh thường xen kỹ năng.',
  },
  '572515001': {
    id: 'cheap-shot',
    nameVi: 'Phát Bắn Đơn Giản',
    tree: 'domination',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Gây thêm sát thương chuẩn lên kẻ địch đang bị làm chậm hoặc khống chế cứng.',
    detailVi: 'Rất dễ kích hoạt với các tướng có sẵn làm chậm, choáng, trói như Ashe, Lux, Pantheon, Lissandra.',
  },
  '572523001': {
    id: 'chain-assault',
    nameVi: 'Liên Kích',
    tree: 'domination',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Gây sát thương liên tiếp bằng kỹ năng lên tướng địch giúp tăng sát thương các chiêu kế tiếp.',
    detailVi: 'Phát huy tối đa sức mạnh trên tướng xả chuỗi chiêu liên tục trong giao tranh.',
  },
  '572524001': {
    id: 'mark-of-the-weak',
    nameVi: 'Dấu Ấn Kẻ Yếu',
    tree: 'domination',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Dùng kỹ năng trúng tướng đánh dấu mục tiêu, khiến các đòn/chiêu kế tiếp gây thêm sát thương.',
    detailVi: 'Mạnh cho các Pháp sư và Sát thủ có chuỗi combo 2–3 kỹ năng nối tiếp nhau.',
  },
  '572527001': {
    id: 'tyrant',
    nameVi: 'Ngạo Mạn',
    tree: 'domination',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Tăng thêm sát thương khi tấn công mục tiêu đang thấp máu hoặc trong pha lăn cầu tuyết.',
    detailVi: 'Giúp Sát thủ và chủ lực dễ kết liễu mục tiêu hơn trong các pha dồn sát thương.',
  },
  '572516001': {
    id: 'eyeball-collector',
    nameVi: 'Thu Thập Nhãn Cầu',
    tree: 'domination',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Tham gia hạ gục tướng tích vĩnh viễn SMCK hoặc SMPT thích ứng.',
    detailVi: 'Lựa chọn công thủ ổn định cho mọi tướng chủ lực muốn gia tăng sát thương dần theo trận đấu.',
  },
  '572518001': {
    id: 'zombie-ward',
    nameVi: 'Mắt Thây Ma',
    tree: 'domination',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Phá mắt địch để lại Mắt Thây Ma soi sáng đồng thời tăng vĩnh viễn sức mạnh thích ứng.',
    detailVi: 'Cực kỳ lợi hại cho Rừng và Hỗ trợ hay đảo đường phá tầm nhìn bằng Máy Quét.',
  },
  '572526001': {
    id: 'ingenious-hunter',
    nameVi: 'Thợ Săn Tàn Nhẫn',
    tree: 'domination',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Tham gia hạ gục giúp tăng tốc chạy ngoài giao tranh hoặc giảm hồi trang bị kích hoạt.',
    detailVi: 'Hỗ trợ đảo đường siêu nhanh cho Rừng và Đường Giữa thích gank khắp bản đồ.',
  },

  // === NHÁNH CHUẨN XÁC (PRECISION) ===
  '572211001': {
    id: 'brutal',
    nameVi: 'Tàn Bạo',
    tree: 'precision',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Mỗi đòn đánh thường lên tướng gây thêm sát thương vật lý/phép thích ứng cố định.',
    detailVi: 'Rất khỏe ở đầu trận cho Xạ thủ và tướng đánh tay tốc độ cao (Jinx, Master Yi, Yasuo, Yone).',
  },
  '572414001': {
    id: 'triumph',
    nameVi: 'Đắc Thắng',
    tree: 'precision',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Tham gia hạ gục hồi ngay % máu đã mất và tăng nhẹ sát thương lên mục tiêu thấp máu.',
    detailVi: 'Cứu sống Đấu sĩ/Sát thủ khỏi Thiêu Đốt và trụ bắn trong các pha băng xả 1v2, 5v5.',
  },
  '572225001': {
    id: 'gathering-precision',
    nameVi: 'Chiến Ý',
    tree: 'precision',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Tích lũy sức mạnh chiến đấu khi giao tranh kéo dài với tướng địch.',
    detailVi: 'Hợp với Đấu sĩ tay đôi bền bỉ ở đường Baron và Đi Rừng.',
  },
  '572212001': {
    id: 'giant-slayer',
    nameVi: 'Diệt Khổng Lồ',
    tree: 'precision',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Gây thêm tới 14% sát thương lên kẻ địch có nhiều Máu tối đa hơn bạn.',
    detailVi: 'Bắt buộc mang theo khi đội địch có từ 2 Đỡ đòn / Đấu sĩ lên nhiều máu (Heartsteel, Mundo, Sion).',
  },
  '572220001': {
    id: 'last-stand',
    nameVi: 'Chốt Chặn Cuối Cùng',
    tree: 'precision',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Gây thêm từ 5% đến 11% sát thương khi máu bản thân xuống thấp dưới 60%.',
    detailVi: 'Ngọc tủ cho Tryndamere, Olaf, Aatrox, Warwick và các Đấu sĩ hay lật kèo lúc gần hết máu.',
  },
  '572224001': {
    id: 'coup-de-grace',
    nameVi: 'Nhát Chém Ân Huệ',
    tree: 'precision',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Gây thêm 7% sát thương lên tướng địch còn dưới 40% máu.',
    detailVi: 'Giúp Sát thủ, Pháp sư dồn sát thương và Xạ thủ dễ kết liễu mục tiêu máu giấy.',
  },
  '572221001': {
    id: 'legend-alacrity',
    nameVi: 'Huyền Thoại: Tốc Độ Đánh',
    tree: 'precision',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Tích điểm hạ gục lính/quái/tướng để nhận thêm tới 20% tốc độ đánh vĩnh viễn.',
    detailVi: 'Lựa chọn hàng đầu cho Xạ thủ và Đấu sĩ đánh thường nhiều.',
  },
  '572223001': {
    id: 'legend-bloodline',
    nameVi: 'Huyền Thoại: Hút Máu',
    tree: 'precision',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Tích cộng dồn nhận thêm Hút Máu Toàn Phần vĩnh viễn theo tiến độ trận đấu.',
    detailVi: 'Giúp chủ lực trụ giao tranh tốt hơn về giữa và cuối trận mà không cần lên quá sớm đồ hút máu.',
  },
  '572226001': {
    id: 'legend-haste',
    nameVi: 'Huyền Thoại: Điểm Hồi',
    tree: 'precision',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Tích cộng dồn nhận thêm Điểm Hồi Kỹ Năng vĩnh viễn để xả chiêu liên tục hơn.',
    detailVi: 'Tuyệt vời cho Aatrox, Ezreal, Lucian, Riven, Lee Sin và tướng phụ thuộc kỹ năng.',
  },

  // === NHÁNH KIÊN ĐỊNH (RESOLVE) ===
  '572118001': {
    id: 'font-of-life',
    nameVi: 'Suối Nguồn Sinh Mệnh',
    tree: 'resolve',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Làm chậm hoặc khống chế địch sẽ đánh dấu giúp bạn và đồng minh đánh vào được hồi máu.',
    detailVi: 'Rất tốt cho Hỗ trợ đỡ đòn và Pháp sư khống chế nhiều trong giao tranh đường Rồng.',
  },
  '572323001': {
    id: 'colossus',
    nameVi: 'Dũng Khí Khổng Lồ',
    tree: 'resolve',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Khống chế cứng tướng địch giúp bản thân nhận ngay một lớp lá chắn hấp thụ sát thương.',
    detailVi: 'Giúp Nautilus, Leona, Blitzcrank, Alistar lao vào mở giao tranh mà không bị cấu quá nhiều máu.',
  },
  '572326001': {
    id: 'steadfast-bulwark',
    nameVi: 'Thành Lũy Kiên Cố',
    tree: 'resolve',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Tăng khả năng phòng thủ và giảm sát thương khi đứng gần đồng minh hoặc trụ.',
    detailVi: 'Hỗ trợ tướng tuyến đầu trụ vững trong các pha công trụ và giao tranh tổng.',
  },
  '572415001': {
    id: 'demolish',
    nameVi: 'Tàn Phá Hủy Diệt',
    tree: 'resolve',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Đứng cạnh trụ địch tích tụ đòn đánh công phá cực mạnh theo Máu tối đa.',
    detailVi: 'Vũ khí ăn khiên trụ sớm và đẩy lẻ phá nhà siêu nhanh cho đường Baron (Sion, Mundo, Garen, Tryndamere).',
  },
  '572312001': {
    id: 'bone-plating',
    nameVi: 'Giáp Cốt',
    tree: 'resolve',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Sau khi nhận sát thương từ tướng, 3 đòn/kỹ năng kế tiếp từ địch bị giảm mạnh sát thương.',
    detailVi: 'Khắc chế mạnh các tướng dồn combo 1 nhịp (Zed, Renekton, Fizz, Riven, Pantheon).',
  },
  '572318001': {
    id: 'second-wind',
    nameVi: 'Ngọn Gió Thứ Hai',
    tree: 'resolve',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Sau khi chịu sát thương từ tướng địch, tự động hồi lại một lượng máu trong vài giây.',
    detailVi: 'Trấn phái cho tướng cận chiến đi kèo gặp tay dài cấu rỉa liên tục.',
  },
  '572320001': {
    id: 'nullifying-orb',
    nameVi: 'Quả Cầu Hư Không',
    tree: 'resolve',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Khi tụt xuống dưới 35% máu tự động bật lớp lá chắn chống sốc sát thương.',
    detailVi: 'Lớp bảo hiểm cực ngon ở đầu trận giúp chủ lực thoát chết trước combo dồn sát thương bất ngờ.',
  },
  '572316001': {
    id: 'perseverance',
    nameVi: 'Kiên Cường',
    tree: 'resolve',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Tăng Kháng Hiệu Ứng và nhận thêm Giáp + Kháng Phép khi bị dính khống chế cứng.',
    detailVi: 'Cực kỳ đáng giá khi gặp đội hình nhiều choáng, trói, hất tung.',
  },
  '572322001': {
    id: 'revitalize',
    nameVi: 'Tiếp Sức',
    tree: 'resolve',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Tăng thêm hiệu quả mọi kỹ năng hồi máu và tạo lá chắn (mạnh hơn nữa khi mục tiêu thấp máu).',
    detailVi: 'Bắt buộc có cho Soraka, Yuumi, Lulu, Sona, Aatrox, Mundo, Volibear.',
  },
  '572324001': {
    id: 'overgrowth',
    nameVi: 'Lan Tràn',
    tree: 'resolve',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Hấp thụ sinh lực từ lính/quái chết gần bên để tăng vĩnh viễn Máu tối đa về cuối trận.',
    detailVi: 'Lựa chọn tăng sức trâu ổn định nhất cho Đỡ đòn, Đấu sĩ và cả chủ lực muốn thêm 250–400 máu miễn phí.',
  },
  '572311001': {
    id: 'loyalty-backbone',
    nameVi: 'Vỏ Bọc Thích Ứng',
    tree: 'resolve',
    slotLabelVi: 'Phòng Thủ',
    summaryVi: 'Tăng thêm máu cơ bản và nhận thêm Giáp hoặc Kháng Phép khi máu xuống dưới 50%.',
    detailVi: 'Giúp tướng chống chịu trụ giao tranh bền bỉ hơn trước sát thương hỗn hợp.',
  },
  '572315001': {
    id: 'conditioning',
    nameVi: 'Kiểm Soát Điều Kiện',
    tree: 'resolve',
    slotLabelVi: 'Phòng Thủ',
    summaryVi: 'Sau giai đoạn đầu trận, tự động cộng thêm lượng lớn Giáp và Kháng Phép theo thời gian.',
    detailVi: 'Thích hợp cho tướng Đỡ đòn đánh hòa đường và hướng tới giao tranh giữa/cuối trận.',
  },
  '572319001': {
    id: 'ultimate-shield',
    nameVi: 'Khiên Chiêu Cuối',
    tree: 'resolve',
    slotLabelVi: 'Phòng Thủ',
    summaryVi: 'Nhận ngay một lớp lá chắn hấp thụ sát thương mỗi khi kích hoạt Chiêu cuối.',
    detailVi: 'Rất hợp với các tướng lao vào mở giao tranh bằng Chiêu cuối như Kennen, Amumu, Diana, Malphite.',
  },

  // === NHÁNH PHÁP THUẬT / CẢM HỨNG (INSPIRATION / SORCERY) ===
  '572412001': {
    id: 'manaflow-band',
    nameVi: 'Dải Băng Năng Lượng',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Kỹ năng trúng tướng địch tăng vĩnh viễn Năng Lượng tối đa (tối đa +300 năng lượng).',
    detailVi: 'Giải quyết triệt để cơn khát năng lượng cho Pháp sư và Xạ thủ spam chiêu như Ezreal, Syndra, Lux.',
  },
  '572416001': {
    id: 'sweet-tooth',
    nameVi: 'Hảo Ngọt / Thực Vật Học',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Ăn Quả Hồi Phục trên sông hồi thêm nhiều máu hơn và nhận thêm vàng thưởng mỗi quả.',
    detailVi: 'Giúp đi đường an nhàn hơn và cộng dồn thêm 150–250 vàng miễn phí trong giai đoạn đầu.',
  },
  '572421001': {
    id: 'hexflash',
    nameVi: 'Tốc Biến Ma Thuật',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Khi Tốc Biến đang hồi chiêu, được niệm Tốc Biến Ma Thuật nhảy qua tường mở góc bất ngờ.',
    detailVi: 'Vũ khí tạo đột biến cực cao cho Hỗ trợ mở giao tranh như Alistar, Blitzcrank, Nautilus, Sett.',
  },
  '572424001': {
    id: 'axiom-arcanist',
    nameVi: 'Bí Thuật Công Lý',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 1',
    summaryVi: 'Tăng sức mạnh Chiêu cuối và giảm bớt thời gian hồi Chiêu cuối mỗi khi tham gia hạ gục.',
    detailVi: 'Cực kỳ lợi hại cho tướng xoay quanh Chiêu cuối như Lux, Karthus, Nocturne, Malphite, Syndra.',
  },
  '572418001': {
    id: 'transcendence',
    nameVi: 'Thăng Tiến Sức Mạnh',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Nhận thêm Điểm Hồi Kỹ Năng theo cấp độ và giảm hồi chiêu cơ bản khi tham gia hạ gục ở cấp 11.',
    detailVi: 'Một trong những ngọc phụ mạnh nhất cho mọi Pháp sư, Hỗ trợ và Đấu sĩ đánh bằng kỹ năng.',
  },
  '572425001': {
    id: 'pathfinder',
    nameVi: 'Người Dẫn Đường',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Nhận thêm tốc chạy lớn và hồi máu/năng lượng khi di chuyển trên sông.',
    detailVi: 'Giúp người Đi Rừng, Đường Giữa và Hỗ trợ đảo gank cực nhanh giữa các đường.',
  },
  '572427001': {
    id: 'absolute-focus',
    nameVi: 'Tập Trung Tuyệt Đối',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 2',
    summaryVi: 'Khi trên 70% máu nhận thêm lượng lớn SMCK hoặc SMPT thích ứng.',
    detailVi: 'Rất khỏe cho Pháp sư cấu rỉa tầm xa và Xạ thủ bắn tuyến sau ít bị chạm tới.',
  },
  '572213001': {
    id: 'scorch',
    nameVi: 'Thiêu Rụi',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Kỹ năng trúng tướng địch đốt thêm sát thương phép ngay lập tức ở giai đoạn đi đường.',
    detailVi: 'Tạo áp lực đè đường sớm cực tốt cho Pháp sư và Hỗ trợ cấu rỉa.',
  },
  '572215001': {
    id: 'gathering-storm',
    nameVi: 'Cuồng Phong Tích Tụ',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Cứ mỗi 3 phút tự động cộng vĩnh viễn SMCK hoặc SMPT, tăng mạnh về giữa và cuối trận.',
    detailVi: 'Lựa chọn gánh đội cuối trận (late game) cho Xạ thủ và Pháp sư đánh kiểm soát.',
  },
  '572417001': {
    id: 'nimbus-cloak',
    nameVi: 'Áo Choàng Mây',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Sau khi dùng Phép bổ trợ nhận ngay tốc chạy đột biến và đi xuyên vật thể trong 3 giây.',
    detailVi: 'Cực kỳ hợp với tướng đi Rừng dùng Trừng Phạt hoặc Đấu sĩ dùng Tốc Hành/Thiêu Đốt để truy đuổi.',
  },
  '572520001': {
    id: 'ixtali-seedjar',
    nameVi: 'Bình Hạt Giống Ixtal',
    tree: 'inspiration',
    slotLabelVi: 'Hàng 3',
    summaryVi: 'Nhặt hạt từ các loại cây trên bản đồ để tự trồng lại Hạt Thông Nổ, Hoa Soi Sáng hoặc Quả Hồi Phục.',
    detailVi: 'Lối chơi chiến thuật sáng tạo cho Hỗ trợ và Rừng kiểm soát bản đồ.',
  },
};

// Từ điển 100% Tiếng Việt cho toàn bộ 11 Phép Bổ Trợ Tốc Chiến
const CN_SPELL_VI_MAP: Record<
  string,
  {
    id: string;
    nameVi: string;
    cooldownSec: number;
    modesVi: string;
    summaryVi: string;
    whenToPickVi: string;
  }
> = {
  '81090101': {
    id: 'flash',
    nameVi: 'Tốc Biến',
    cooldownSec: 150,
    modesVi: 'Summoner’s Rift · ARAM',
    summaryVi: 'Dịch chuyển tức thời một khoảng ngắn theo hướng chỉ định, có thể vượt tường.',
    whenToPickVi: 'Phép bắt buộc của 99% tướng — dùng để né chiêu chí mạng, vượt tường thoát thân hoặc mở góc bất ngờ.',
  },
  '81100101': {
    id: 'ignite',
    nameVi: 'Thiêu Đốt',
    cooldownSec: 105,
    modesVi: 'Summoner’s Rift · ARAM',
    summaryVi: 'Đốt sát thương chuẩn theo thời gian lên 1 tướng địch, làm lộ diện và áp Vết Thương Sâu (giảm 40% hồi máu).',
    whenToPickVi: 'Cầm ở Đường Giữa, Đường Baron hoặc Hỗ trợ tấn công để ép hạ gục sớm và cắt hồi máu địch.',
  },
  '81110101': {
    id: 'smite',
    nameVi: 'Trừng Phạt',
    cooldownSec: 45,
    modesVi: 'Summoner’s Rift (Bắt buộc Đi Rừng)',
    summaryVi: 'Gây sát thương chuẩn cực lớn lên quái rừng và lính; sau khi dùng 3 lần tự nâng cấp thành Trừng Phạt Tê Tái dùng được lên tướng.',
    whenToPickVi: 'Bắt buộc cho người Đi Rừng để dọn rừng nhanh và tranh chấp Rồng / Sứ Giả / Baron.',
  },
  '81050101': {
    id: 'barrier',
    nameVi: 'Lá Chắn',
    cooldownSec: 120,
    modesVi: 'Summoner’s Rift · ARAM',
    summaryVi: 'Tạo lớp lá chắn hấp thụ lượng lớn sát thương trong 2 giây.',
    whenToPickVi: 'Rất hiệu quả cho Xạ thủ hoặc Pháp sư máu giấy đi kèo gặp Sát thủ dồn sát thương mạnh.',
  },
  '81060101': {
    id: 'exhaust',
    nameVi: 'Kiệt Sức',
    cooldownSec: 105,
    modesVi: 'Summoner’s Rift · ARAM',
    summaryVi: 'Làm chậm tốc chạy và giảm mạnh sát thương kẻ địch gây ra trong 2.5 giây.',
    whenToPickVi: 'Phép khắc chế số 1 khi địch có Sát thủ lao vào (Zed, Katarina, Master Yi, Tryndamere, Yasuo).',
  },
  '81010101': {
    id: 'ghost',
    nameVi: 'Tốc Hành',
    cooldownSec: 90,
    modesVi: 'Summoner’s Rift · ARAM',
    summaryVi: 'Tăng mạnh tốc độ di chuyển trong 8 giây; mỗi lần tham gia hạ gục tự kéo dài thêm 6 giây.',
    whenToPickVi: 'Cực mạnh cho Darius, Olaf, Tryndamere, Nasus, Jinx, Sivir cần bám đuổi hoặc thả diều dài hơi.',
  },
  '81030101': {
    id: 'heal',
    nameVi: 'Hồi Máu',
    cooldownSec: 130,
    modesVi: 'Summoner’s Rift · ARAM',
    summaryVi: 'Hồi máu tức thì cho bản thân và 1 đồng minh thấp máu nhất cạnh bên, kèm tăng 30% tốc chạy trong 2 giây.',
    whenToPickVi: 'Phổ biến cho cặp đôi Đường Rồng để cứu nhau trong giao tranh 2v2 hoặc rút lui nhanh.',
  },
  '81070101': {
    id: 'cleanse',
    nameVi: 'Thanh Tẩy',
    cooldownSec: 110,
    modesVi: 'Summoner’s Rift · ARAM',
    summaryVi: 'Hóa giải ngay lập tức mọi hiệu ứng khống chế cứng (trừ áp chế/hất tung) và phép Thiêu Đốt/Kiệt Sức, kèm kháng hiệu ứng thoáng chốc.',
    whenToPickVi: 'Mang ngay cho Xạ thủ/Pháp sư khi địch có khống chế chỉ định nguy hiểm (TF, Ashe, Leona, Morgana, Lissandra).',
  },
  '81210101': {
    id: 'teleport',
    nameVi: 'Dịch Chuyển',
    cooldownSec: 180,
    modesVi: 'Summoner’s Rift',
    summaryVi: 'Sau thời gian vận sức, dịch chuyển tức thời tới trụ, mắt hoặc đồng minh ở bất kỳ đâu trên bản đồ.',
    whenToPickVi: 'Dành cho Đường Baron đẩy lẻ cánh (Camille, Fiora, Shen, Jax, Sion) để có mặt kịp thời tại hang Rồng/Baron.',
  },
  '81020101': {
    id: 'mark',
    nameVi: 'Đánh Dấu (Cầu Tuyết)',
    cooldownSec: 40,
    modesVi: 'ARAM (Vực Gió Hú)',
    summaryVi: 'Ném cầu tuyết tầm xa đánh dấu kẻ địch; bấm lại lần nữa để lao thẳng tới cạnh mục tiêu.',
    whenToPickVi: 'Vũ khí mở giao tranh siêu vui trong ARAM cho Đấu sĩ và Đỡ đòn cận chiến.',
  },
  '81041011': {
    id: 'clarity',
    nameVi: 'Minh Mẫn',
    cooldownSec: 120,
    modesVi: 'ARAM (Vực Gió Hú)',
    summaryVi: 'Hồi ngay 50% năng lượng tối đa cho bản thân và 25% cho đồng minh xung quanh.',
    whenToPickVi: 'Giúp đội hình nhiều Pháp sư cấu rỉa trong ARAM xả chiêu liên tục không lo cạn năng lượng.',
  },
};

const GAME_BASICS_SECTIONS_VI: GameBasicsSection[] = [
  {
    id: 'lanes-roles',
    titleVi: '1. Bản Đồ & Nhiệm Vụ 5 Vị Trí Trong Tốc Chiến',
    subtitleVi: 'Hiểu đúng việc cần làm ở từng đường để phối hợp mượt mà ngay từ phút đầu.',
    cards: [
      {
        titleVi: 'Đường Baron (Solo Top)',
        badgeVi: '1v1 · Đẩy lẻ & Tuyến đầu',
        summaryVi: 'Đường đối diện hang Baron (biểu tượng 1 mũi tên). Thường là Đấu sĩ hoặc Đỡ đòn.',
        bulletsVi: [
          'Ưu tiên kiểm soát thế lính, thắng trao đổi tay đôi và ăn khiên trụ sớm.',
          'Giữa trận đẩy lẻ cánh ngược hang Rồng/Baron để kéo người địch rồi hội quân kịp lúc.',
        ],
      },
      {
        titleVi: 'Đi Rừng (Jungle)',
        badgeVi: 'Bắt buộc Trừng Phạt',
        summaryVi: 'Kiểm soát quái rừng, gank hỗ trợ các đường và quyết định toàn bộ mục tiêu lớn.',
        bulletsVi: [
          'Bắt buộc cầm Phép Trừng Phạt; canh Cua Kỳ Cục xuất hiện ở 1:25.',
          'Luôn giữ Trừng Phạt ở ngưỡng sát thương chuẩn khi tranh chấp Rồng, Sứ Giả và Baron.',
        ],
      },
      {
        titleVi: 'Đường Giữa (Mid)',
        badgeVi: 'Trục xoay bản đồ',
        summaryVi: 'Đường ngắn nhất ở trung tâm, thường là Pháp sư hoặc Sát thủ cơ động.',
        bulletsVi: [
          'Đẩy nhanh đợt lính rồi đảo sang hỗ trợ Rừng ăn Cua hoặc gank 2 cánh.',
          'Cắm mắt 1 bên bụi sông và luôn đứng lệch về phía đã có tầm nhìn.',
        ],
      },
      {
        titleVi: 'Đường Rồng (Xạ Thủ — ADC)',
        badgeVi: 'Nguồn sát thương chủ lực',
        summaryVi: 'Đi cùng Hỗ Trợ ở đường hướng về hang Rồng; yếu đầu trận nhưng gánh đội cực mạnh về sau.',
        bulletsVi: [
          'Ưu tiên farm chuẩn lính lên 2–3 món cốt lõi thay vì ham đuổi mạng rủi ro.',
          'Trong giao tranh luôn đứng sau tuyến đầu, bắn mục tiêu gần nhất trong tầm an toàn.',
        ],
      },
      {
        titleVi: 'Hỗ Trợ (Support)',
        badgeVi: 'Tầm nhìn · Mở giao tranh · Bảo kê',
        summaryVi: 'Đi cặp với Xạ thủ, mua đồ Hỗ trợ (Khiên Cổ Vật / Liềm Ma / Đồng Xu) và nhường lính cho chủ lực.',
        bulletsVi: [
          'Kiểm soát mắt quanh hang Rồng/Baron trước 30 giây và dùng Máy Quét phá tầm nhìn địch.',
          'Hoặc mở giao tranh chuẩn xác (Đỡ đòn) hoặc bảo kê/buff khiên cho chủ lực (Thuật sư).',
        ],
      },
    ],
  },
  {
    id: 'objective-timers',
    titleVi: '2. Mốc Thời Gian Mục Tiêu Lớn & Rồng Tốc Chiến',
    subtitleVi: 'Nhớ đúng các mốc giờ vàng để biến về mua đồ trước 25–30 giây và chiếm góc hang trước địch.',
    cards: [
      {
        titleVi: '01:25 — Cua Kỳ Cục (2 bên sông)',
        badgeVi: 'Đầu trận',
        summaryVi: 'Cho nhiều vàng, kinh nghiệm và tạo vùng tăng tốc + tầm nhìn giữa sông.',
        bulletsVi: [
          'Đường Giữa và cánh gần Cua nên đẩy lính trước 1:15 để sẵn sàng hỗ trợ Rừng.',
        ],
      },
      {
        titleVi: '05:00 — Rồng Nguyên Tố & Sứ Giả / Khí Cầu Hextech',
        badgeVi: 'Bước ngoặt đầu tiên',
        summaryVi: 'Mục tiêu lớn đầu tiên của trận đấu xuất hiện ở 2 hang sông.',
        bulletsVi: [
          'Sứ Giả Khe Nứt cực giá trị trước 7:30 để húc vỡ Khiên Trụ kiếm lượng vàng khổng lồ.',
          'Biến về mua đồ ở phút 4:30 để ra hang với đầy đủ máu, năng lượng và trang bị mới.',
        ],
      },
      {
        titleVi: '07:30 — Khiên Trụ Rơi',
        badgeVi: 'Hết giai đoạn đi đường',
        summaryVi: 'Các lớp giáp bảo vệ trụ ngoài biến mất — nhịp trận chuyển sang đẩy trụ và giao tranh nhóm.',
        bulletsVi: [
          'Xạ thủ + Hỗ trợ thường đổi lên Đường Giữa sau khi phá xong trụ Đường Rồng để dễ xoay cả 2 hang.',
        ],
      },
      {
        titleVi: '12:00 — Baron Nashor & 18:00 — Rồng Ngàn Tuổi',
        badgeVi: 'Định đoạt ván đấu',
        summaryVi: 'Hai bùa lợi kết thúc trận đấu mạnh nhất Tốc Chiến.',
        bulletsVi: [
          'Baron Nashor cường hóa lính siêu trâu và tăng mạnh SMCK/SMPT để ép tan nhà chính.',
          'Rồng Ngàn Tuổi cho sát thương đốt chuẩn và kết liễu tức thì tướng địch dưới ngưỡng máu thấp.',
        ],
      },
    ],
  },
  {
    id: 'core-stats',
    titleVi: '3. Chỉ Số & Thuật Ngữ Quan Trọng Phải Hiểu',
    subtitleVi: 'Đọc bảng điểm là biết ngay nên mua đồ gì để khắc chế đối thủ.',
    cards: [
      {
        titleVi: 'SMCK (Vật lý) vs SMPT (Phép) vs Sát thương Chuẩn',
        badgeVi: 'Sát thương',
        summaryVi: 'Sát thương Vật lý bị chặn bởi Giáp; Sát thương Phép bị chặn bởi Kháng Phép; Sát thương Chuẩn bỏ qua cả hai.',
        bulletsVi: [
          'Đội địch nhiều sát thương Vật lý → ưu tiên Giáp (Giày Thép Gai, Giáp Gai, Khiên Băng Randuin).',
          'Đội địch nhiều sát thương Phép → ưu tiên Kháng Phép (Giày Thủy Ngân, Chùy Gai, Giáp Thiên Nhiên).',
        ],
      },
      {
        titleVi: 'Xuyên Phẳng (Sát Lực) vs Xuyên Phần Trăm (%)',
        badgeVi: 'Xuyên phòng thủ',
        summaryVi: 'Xuyên phẳng mạnh lên tướng máu giấy ít giáp; Xuyên % mạnh lên Đỡ đòn/Đấu sĩ lên nhiều giáp/kháng phép.',
        bulletsVi: [
          'Thấy địch mua Giáp Lưới / Giáp Gai / Giày Thép Gai → lên sớm Lời Nhắc Tử Vong, Serylda hoặc Rìu Đen.',
          'Thấy địch lên nhiều Kháng Phép → lên trang bị có % Xuyên Kháng Phép hoặc đốt % Máu (Liandry).',
        ],
      },
      {
        titleVi: 'Vết Thương Sâu (Cắt Hồi Máu)',
        badgeVi: 'Khắc chế số 1',
        summaryVi: 'Giảm 40% lượng hồi máu & hút máu của kẻ địch trúng đòn/kỹ năng.',
        bulletsVi: [
          'Chỉ cần mua mảnh 800–1000 vàng (Gươm Đồ Tể / Ngọc Quên Lãng / Áo Choàng Gai) ngay sau món 1 khi gặp Aatrox, Mundo, Soraka, Yuumi, Vladimir, Huyết Kiếm.',
        ],
      },
      {
        titleVi: 'Kháng Hiệu Ứng & Điểm Hồi Kỹ Năng',
        badgeVi: 'Tiện ích',
        summaryVi: 'Kháng Hiệu Ứng rút ngắn thời gian bị choáng/trói/làm chậm (không giảm hất tung); Điểm Hồi giúp hồi chiêu nhanh hơn.',
        bulletsVi: [
          'Gặp đội hình nhiều khống chế → Giày Thủy Ngân + ngọc Kiên Cường + Phù Phép Khăn Giải Thuật.',
        ],
      },
    ],
  },
  {
    id: 'item-rules',
    titleVi: '4. Quy Tắc Lên Đồ, Giày & Phù Phép Trong Tốc Chiến',
    subtitleVi: 'Mẹo tối ưu từng đồng vàng để không bao giờ mua thừa nội tại.',
    cards: [
      {
        titleVi: 'Quy tắc Nội Tại Duy Nhất (Không cộng dồn)',
        badgeVi: 'Tránh lãng phí vàng',
        summaryVi: 'Hai món có cùng tên nội tại (VD: Kiếm Phép của Tam Hợp + Búa Rìu, hoặc Bảo Hiểm Ma Pháp của Móng Vuốt + Nỏ Tử Thủ) chỉ kích hoạt 1 cái.',
        bulletsVi: [
          'Không mua trùng 2 món Vết Thương Sâu hoặc 2 món Xuyên Giáp % (Lời Nhắc Tử Vong + Serylda).',
          'Mỗi tướng chỉ cầm được tối đa 1 đôi Giày (ô thứ 6) và 1 Phù Phép kích hoạt.',
        ],
      },
      {
        titleVi: 'Chọn Giày & Phù Phép Thông Minh',
        badgeVi: 'Ô thứ 6 cực quan trọng',
        summaryVi: 'Trong Tốc Chiến, nâng Giày sớm giúp vừa có chỉ số chiến đấu rẻ vừa đảo đường cực nhanh.',
        bulletsVi: [
          'Gặp sát thủ sốc sát thương (Zed, Fizz, Syndra) → lên Phù Phép Đồng Hồ Cát.',
          'Gặp khống chế cứng khóa chết (Ashe, Leona, TF, Morgana) → lên Phù Phép Khăn Giải Thuật.',
          'Đấu sĩ / Đỡ đòn mở giao tranh → Phù Phép Thú Tượng Thạch Giáp hoặc Dây Chuyền Iron Solari.',
        ],
      },
    ],
  },
];

function formatEquipmentStatsVi(raw?: CnEquipRaw): string {
  if (!raw) return 'Trang bị chiến thuật trong Tốc Chiến';
  const parts: string[] = [];
  const ad = Math.round(Number(raw.ad ?? 0) / 10000);
  const ap = Math.round(Number(raw.magicAttack ?? 0) / 10000);
  const hp = Math.round(Number(raw.hp ?? 0) / 10000);
  const armor = Math.round(Number(raw.armor ?? 0) / 10000);
  const mr = Math.round(Number(raw.magicBlock ?? 0) / 10000);
  const asPct = Math.round(Number(raw.attackSpeed ?? 0) / 100);
  const critPct = Math.round(Number(raw.critRate ?? 0) / 100);
  const haste = Math.round(Number(raw.cd ?? 0) / 10000);
  const mp = Math.round(Number(raw.mp ?? 0) / 10000);
  const ms = Math.round(Number(raw.moveSpeed ?? 0) / 10000);
  const msPct = Math.round(Number(raw.moveRate ?? 0) / 100);
  const penFlat = Math.round(Number(raw.armorPene ?? 0) / 10000);
  const penPct = Math.round(Number(raw.armorPeneRate ?? 0) / 100);
  const mPenFlat = Math.round(Number(raw.magicPene ?? 0) / 10000);
  const mPenPct = Math.round(Number(raw.magicPeneRate ?? 0) / 100);
  const vampPct = Math.round(
    (Number(raw.healthPerAttack ?? 0) + Number(raw.healthPerMagic ?? 0)) / 100,
  );

  if (ad > 0) parts.push(`+${ad} SMCK`);
  if (ap > 0) parts.push(`+${ap} SMPT`);
  if (hp > 0) parts.push(`+${hp} Máu`);
  if (armor > 0) parts.push(`+${armor} Giáp`);
  if (mr > 0) parts.push(`+${mr} Kháng phép`);
  if (asPct > 0) parts.push(`+${asPct}% Tốc đánh`);
  if (critPct > 0) parts.push(`+${critPct}% Chí mạng`);
  if (haste > 0) parts.push(`+${haste} Điểm hồi kỹ năng`);
  if (mp > 0) parts.push(`+${mp} Năng lượng`);
  if (penFlat > 0) parts.push(`+${penFlat} Xuyên giáp`);
  if (penPct > 0) parts.push(`+${penPct}% Xuyên giáp`);
  if (mPenFlat > 0) parts.push(`+${mPenFlat} Xuyên kháng phép`);
  if (mPenPct > 0) parts.push(`+${mPenPct}% Xuyên kháng phép`);
  if (vampPct > 0) parts.push(`+${vampPct}% Hút máu`);
  if (ms > 0) parts.push(`+${ms} Tốc chạy`);
  if (msPct > 0) parts.push(`+${msPct}% Tốc chạy`);

  return parts.length > 0 ? parts.join(', ') : 'Mảnh ghép hoặc hiệu ứng kích hoạt đặc biệt trong Tốc Chiến';
}

const SUPPORT_ITEM_IDS = new Set([
  'echoes-of-helia',
  'harmonic-echo',
  'ardent-censer',
  'staff-of-flowing-water',
  'imperial-mandate',
  'redemption',
  'shurelya-s-battlesong',
  'mikael-s-blessing',
  'protectors-vow',
  'zeke-s-convergence',
  'locket-of-the-iron-solari',
  'relic-shield',
  'bulwark-of-the-mountain',
  'spectral-sickle',
  'black-mist-scythe',
  'ancient-coin',
  'forbidden-idol',
  'bandleglass-mirror',
  'dawncore',
  'whispering-circlet',
]);

function resolveItemGroup(
  itemId: string,
  tier: EncyclopediaItem['tier'],
  curated?: Item,
  raw?: CnEquipRaw,
): EncyclopediaItemGroup {
  if (tier === 'boots' || tier === 'enchant') return 'boots_enchant';
  if (SUPPORT_ITEM_IDS.has(itemId) || raw?.type === 'Support') return 'support';

  const ad = Number(raw?.ad ?? 0);
  const ap = Number(raw?.magicAttack ?? 0);
  const armor = Number(raw?.armor ?? 0);
  const mr = Number(raw?.magicBlock ?? 0);
  const hp = Number(raw?.hp ?? 0);
  const crit = Number(raw?.critRate ?? 0);
  const as = Number(raw?.attackSpeed ?? 0);

  // Kiểm tra trực tiếp theo chỉ số thực tế trước để tuyệt đối không để đồ SMPT hoặc Đỡ đòn lọt vào SMCK!
  if (ap > 0 && ad === 0) {
    return curated?.forClasses[0] === 'support' ? 'support' : 'magic';
  }
  if ((armor > 0 || mr > 0 || hp > 0) && ad === 0 && ap === 0 && crit === 0 && as === 0) {
    return 'defense';
  }
  if (ad > 0 || crit > 0 || as > 0) {
    return 'physical';
  }

  if (curated) {
    if (curated.forClasses[0] === 'support') return 'support';
    if (curated.forClasses[0] === 'magic') return 'magic';
    if (curated.forClasses[0] === 'tank') return 'defense';
    return 'physical';
  }
  switch (raw?.type) {
    case 'Spell':
      return 'magic';
    case 'Defence':
      return 'defense';
    case 'Support':
      return 'support';
    case 'Active':
      return 'boots_enchant';
    default:
      return 'physical';
  }
}

// Mô tả nội tại chi tiết 100% Tiếng Việt cho trang bị đặc trưng Tốc Chiến & Giày/Phù phép
const WR_ITEM_PASSIVES_VI: Record<string, string[]> = {
  'echoes-of-helia': [
    'Nội tại — Hút Hồn: Gây sát thương lên tướng địch tích 1 Mảnh Hồn (tối đa 2). Hồi máu hoặc tạo lá chắn cho đồng minh sẽ tiêu thụ toàn bộ Mảnh Hồn để hồi thêm máu cho đồng minh và bắn sát thương phép lên tướng địch gần nhất.',
  ],
  'harmonic-echo': [
    'Nội tại — Hòa Điệu: Di chuyển và tung kỹ năng giúp tích cộng dồn. Khi đủ 100 điểm, lần hồi máu hoặc tạo khiên kế tiếp cho đồng minh sẽ hồi máu lan sang tối đa 3 đồng minh xung quanh.',
  ],
  'oceanids-trident': [
    'Nội tại — Phá Khiên: Gây sát thương phép lên tướng địch sẽ giảm lượng lá chắn chúng nhận vào (50% với cận chiến / 30% với đánh xa) trong 3 giây.',
  ],
  'infinity-orb': [
    'Nội tại — Kết Liễu: Kỹ năng và sát thương cường hóa gây chí mạng thêm 20% sát thương lên mục tiêu còn dưới 35% máu.',
  ],
  'amaranths-twinguard': [
    'Nội tại — Bền Bỉ: Giao tranh với tướng địch tích cộng dồn mỗi giây (tối đa 5 tầng). Khi đủ 5 tầng nhận thêm kích cỡ, +30% Giáp, +30% Kháng Phép và +20% Kháng Hiệu Ứng cho tới khi rời giao tranh.',
  ],
  'searing-crown': [
    'Nội tại — Thiêu Cháy: Đòn đánh hoặc kỹ năng thiêu đốt mục tiêu gây sát thương phép theo % máu tối đa mỗi giây trong 3 giây.',
  ],
  'mantle-twelfth-hour': [
    'Nội tại — Bảo Hiểm Hoàng Hôn: Khi nhận sát thương khiến máu tụt dưới 35%, hồi mạnh máu theo Máu cộng thêm và tăng tốc chạy cùng kháng làm chậm trong 3 giây.',
  ],
  'yordle-trap': [
    'Nội tại — Cạm Bẫy Yordle: Kéo hoặc khống chế cứng tướng địch sẽ làm lộ diện, giảm mạnh Giáp và Kháng Phép của mục tiêu đồng thời thưởng thêm vàng cho bạn và đồng minh khi hạ gục.',
  ],
  'solari-chargeblade': [
    'Nội tại — Quang Năng: Dùng kỹ năng tích cộng dồn Ánh Sáng (tối đa 3), tăng mạnh tỉ lệ chí mạng; đòn đánh chí mạng tiêu thụ cộng dồn gây thêm sát thương phép.',
  ],
  'crystalline-reflector': [
    'Nội tại — Mảnh Gương: Tung kỹ năng tạo mảnh gương (tối đa 3). Mỗi mảnh chặn sát thương vật lý từ tướng địch và phản lại sát thương phép theo SMPT.',
  ],
  'boots-of-mana': [
    'Nội tại — Hồi Phục: Cộng thêm tốc độ hồi năng lượng cơ bản và xuyên kháng phép phẳng cho Pháp sư.',
  ],
  'boots-gluttonous': [
    'Nội tại — Phàm Ăn: Cung cấp Hút Máu Toàn Phần giúp trụ đường và giao tranh bền bỉ cho Đấu sĩ/Sát thủ.',
  ],
  'boots-plated-steelcaps': [
    'Nội tại — Chặn Đòn: Giảm mạnh sát thương vật lý nhận vào từ đòn đánh thường của kẻ địch.',
  ],
  'boots-mercury-treads': [
    'Nội tại — Kháng Phép & Khống Chế: Giảm sát thương phép nhận vào và rút ngắn thời gian chịu hiệu ứng khống chế cứng.',
  ],
  'boots-berserkers': [
    'Nội tại — Cuồng Nộ: Cung cấp tốc độ đánh và SMCK vượt trội ở đầu trận cho Xạ thủ và tướng đánh tay.',
  ],
  'boots-lucidity': [
    'Nội tại — Khai Sáng: Giảm 15% thời gian hồi Phép bổ trợ và cộng 30 Điểm Hồi Kỹ Năng.',
  ],
  'boots-of-dynamism': [
    'Nội tại — Bộc Phát: Cung cấp Xuyên Giáp phẳng sớm giúp Sát thủ vật lý dồn sát thương chủ lực máu giấy cực đau.',
  ],
  'enchant-stasis': [
    'Kích hoạt — Ngưng Đọng: Hóa vàng bất tử không thể bị chọn làm mục tiêu trong 2.5 giây nhưng không thể di chuyển hay hành động.',
  ],
  'enchant-quicksilver': [
    'Kích hoạt — Khăn Giải Thuật: Hóa giải ngay lập tức mọi hiệu ứng khống chế cứng đang dính trên người và nhận thêm tốc chạy + kháng hiệu ứng thoáng chốc.',
  ],
  'enchant-gargoyle': [
    'Kích hoạt — Thạch Giáp: Nhận ngay lớp lá chắn cực lớn theo Máu tối đa (tăng mạnh hơn nữa khi đứng gần từ 3 tướng địch trở lên).',
  ],
  'enchant-locket': [
    'Kích hoạt — Iron Solari: Tạo lớp lá chắn diện rộng bảo vệ bản thân và toàn bộ đồng minh xung quanh khỏi sát thương sốc.',
  ],
  'enchant-protobelt': [
    'Kích hoạt — Đai Lưng Hextech: Lướt nhanh một đoạn về phía trước và bắn chùm tên lửa phép gây sát thương.',
  ],
  'enchant-repulsor': [
    'Kích hoạt — Đẩy Lùi: Tạo sóng xung kích đẩy văng toàn bộ kẻ địch áp sát xung quanh ra xa và ngắt chiêu lao vào.',
  ],
  'ring-of-revelation': [
    'Mảnh khởi đầu đặc trưng Tốc Chiến (+10 Điểm hồi kỹ năng), dùng để ghép lên Thủy Kiếm và các trang bị phép.',
  ],
  stinger: [
    'Mảnh trung cấp cộng mạnh Tốc Độ Đánh và Điểm Hồi Kỹ Năng, dùng để ghép lên Tam Hợp Kiếm hoặc Lưỡi Gươm Solari.',
  ],
  'cloak-of-agility': [
    'Mảnh chí mạng (+15% Tỉ lệ chí mạng), dùng để ghép lên các trang bị chủ lực như Vô Cực Kiếm, Lời Nhắc Tử Vong, Súng Hải Tặc.',
  ],
};

function parseDDragonPassivesVi(descriptionHtml?: string): string[] {
  if (!descriptionHtml) return [];
  // Bỏ khối <stats>...</stats> vì chỉ số đã hiển thị riêng chuẩn theo Tốc Chiến
  let cleaned = descriptionHtml
    .replace(/<stats>[\s\S]*?<\/stats>/gi, '')
    .replace(/<flavorText>[\s\S]*?<\/flavorText>/gi, '')
    .replace(/<rules>([\s\S]*?)<\/rules>/gi, '\n$1\n')
    .replace(/<passive>([\s\S]*?)<\/passive>/gi, '\n§Nội tại — $1: ')
    .replace(/<active>([\s\S]*?)<\/active>/gi, '\n§Kích hoạt — $1: ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li>/gi, '\n• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\r/g, '');

  // Gom từng khối nội tại/kích hoạt gọn gàng
  const rawBlocks = cleaned
    .split(/\n\s*\n|§/)
    .map((b) => b.replace(/\s+/g, ' ').replace(/:\s*:\s*/g, ': ').trim())
    .filter((b) => b.length >= 12 && !containsChineseCharacters(b));

  // Khử trùng lặp và giới hạn tối đa 4 đoạn gọn gàng
  const unique: string[] = [];
  for (const b of rawBlocks) {
    if (!unique.includes(b)) unique.push(b);
    if (unique.length >= 4) break;
  }
  return unique;
}

const EXTRA_WIKI_ITEM_INFO: Record<
  string,
  {
    cost: number;
    group: EncyclopediaItemGroup;
    statsSummaryVi: string;
    buildFromIds?: string[];
  }
> = {
  'cloak-of-agility': {
    cost: 1000,
    group: 'physical',
    statsSummaryVi: '+15% Tỉ lệ chí mạng (mảnh ghép trang bị chí mạng)',
  },
  stinger: {
    cost: 1200,
    group: 'physical',
    statsSummaryVi: '+35% Tốc độ đánh, +10 Điểm hồi kỹ năng (mảnh ghép Tam Hợp Kiếm)',
    buildFromIds: ['dagger'],
  },
  'sapphire-crystal': {
    cost: 500,
    group: 'magic',
    statsSummaryVi: '+300 Năng lượng tối đa',
  },
  'shimmering-spark': {
    cost: 500,
    group: 'defense',
    statsSummaryVi: '+50 Máu, hiệu ứng cộng dồn sức mạnh phòng thủ cơ bản',
  },
  'nashors-talon': {
    cost: 800,
    group: 'magic',
    statsSummaryVi: '+20 SMCK hoặc +40 SMPT thích ứng (mảnh ghép Nanh Nashor)',
  },
  'ancient-coin': {
    cost: 500,
    group: 'support',
    statsSummaryVi: '+80 Máu, +5 Điểm hồi kỹ năng, nội tại Hỗ trợ nhặt đồng xu nhận vàng & hồi năng lượng',
  },
  'solari-chargeblade': {
    cost: 3000,
    group: 'physical',
    statsSummaryVi: '+30% Tốc đánh, +25% Chí mạng, +20 Điểm hồi kỹ năng, tích tụ sát thương phép chí mạng',
    buildFromIds: ['stinger', 'cloak-of-agility'],
  },
  'crystalline-reflector': {
    cost: 2900,
    group: 'magic',
    statsSummaryVi: '+60 SMPT, +45 Giáp, +15 Điểm hồi kỹ năng, tạo mảnh gương chặn và phản sát thương vật lý',
    buildFromIds: ['seeker-s-armguard', 'fiendish-codex'],
  },
};

export async function buildGameEncyclopedia(params: {
  patch: string;
  curatedItems: Item[];
  curatedRunes: Rune[];
  curatedSpells: SummonerSpell[];
  itemFingerprints: ItemFingerprintsData;
}): Promise<{
  encyclopedia: GameEncyclopediaData;
  runeIconById: Record<string, string>;
  spellIconById: Record<string, string>;
}> {
  const { patch, curatedItems, curatedRunes, curatedSpells, itemFingerprints } = params;

  const [versionsRes, cnEquipRes, cnRuneRes, cnSkillRes] = await Promise.all([
    fetch('https://ddragon.leagueoflegends.com/api/versions.json')
      .then((r) => r.json() as Promise<string[]>)
      .catch(() => ['16.24.1']),
    fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/equip/equip.js')
      .then((r) => r.json() as Promise<{ equipList?: CnEquipRaw[] | Record<string, CnEquipRaw> }>)
      .catch(() => ({ equipList: [] })),
    fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/rune/rune.js')
      .then((r) => r.json() as Promise<{ runeList?: CnRuneRaw[] | Record<string, CnRuneRaw> }>)
      .catch(() => ({ runeList: [] })),
    fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/skill/skill.js')
      .then((r) => r.json() as Promise<{ skillList?: CnSkillRaw[] | Record<string, CnSkillRaw> }>)
      .catch(() => ({ skillList: [] })),
  ]);

  const ddVer = versionsRes[0] ?? '16.24.1';
  const [zhDdItems, viDdItems] = await Promise.all([
    fetch(`https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/zh_CN/item.json`)
      .then((r) => r.json() as Promise<{ data: Record<string, DDragonItemDetailRaw> }>)
      .catch(() => ({ data: {} as Record<string, DDragonItemDetailRaw> })),
    fetch(`https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/item.json`)
      .then((r) => r.json() as Promise<{ data: Record<string, DDragonItemDetailRaw> }>)
      .catch(() => ({ data: {} as Record<string, DDragonItemDetailRaw> })),
  ]);

  const zhNameToViDesc = new Map<string, string>();
  const viNameToViDesc = new Map<string, string>();
  for (const [ddId, zh] of Object.entries(zhDdItems.data ?? {})) {
    const vi = viDdItems.data?.[ddId];
    if (!vi?.description) continue;
    if (zh.name) zhNameToViDesc.set(zh.name.trim(), vi.description);
    if (vi.name) viNameToViDesc.set(vi.name.trim().toLowerCase(), vi.description);
  }

  const rawEquips: CnEquipRaw[] = Array.isArray(cnEquipRes.equipList)
    ? cnEquipRes.equipList
    : Object.values(cnEquipRes.equipList ?? {});
  const equipByIcon = new Map<string, CnEquipRaw>();
  const equipByItemId = new Map<string, CnEquipRaw>();
  for (const e of rawEquips) {
    if (e.iconPath && !isIgnoredCnEquip(String(e.equipId), e.type, e.price)) {
      if (!equipByIcon.has(e.iconPath)) equipByIcon.set(e.iconPath, e);
      const aramEntry = ARAM_EXCLUSIVE_CN_ITEMS[String(e.equipId)];
      if (aramEntry && !equipByItemId.has(aramEntry.itemId)) {
        equipByItemId.set(aramEntry.itemId, e);
      }
    }
  }

  // Bản đồ equipId (CN) -> itemId (HALODAE WR) để giải công thức ghép đồ from[] -> buildFromIds
  const equipIdToItemId = new Map<string, string>();
  const fpByIcon = new Map(itemFingerprints.items.map((fp) => [fp.iconUrl, fp.itemId]));
  for (const e of rawEquips) {
    if (e.iconPath && !isIgnoredCnEquip(String(e.equipId), e.type, e.price)) {
      const mappedId =
        ARAM_EXCLUSIVE_CN_ITEMS[String(e.equipId)]?.itemId ?? fpByIcon.get(e.iconPath);
      if (mappedId) equipIdToItemId.set(String(e.equipId), mappedId);
    }
  }

  const aramMetaByItemId = new Map(
    Object.values(ARAM_EXCLUSIVE_CN_ITEMS).map((m) => [m.itemId, m]),
  );
  const curatedById = new Map(curatedItems.map((i) => [i.id, i]));

  // 1. Toàn bộ trang bị Tốc Chiến chia rõ 2 chế độ: Xếp Hạng vs ARAM / AAA ARAM (S7.1 & E6)
  const items: EncyclopediaItem[] = itemFingerprints.items.map((fp) => {
    const aramMeta = aramMetaByItemId.get(fp.itemId);
    const curated = aramMeta ? undefined : curatedById.get(fp.itemId);
    const raw = equipByItemId.get(fp.itemId) ?? equipByIcon.get(fp.iconUrl);
    const wikiExtra = EXTRA_WIKI_ITEM_INFO[fp.itemId];
    const cost = curated?.cost ?? wikiExtra?.cost ?? (Number(raw?.price ?? 0) || 2000);
    const group =
      aramMeta?.group ?? wikiExtra?.group ?? resolveItemGroup(fp.itemId, fp.tier, curated, raw);
    const statsSummaryVi =
      curated?.statsSummaryVi ?? wikiExtra?.statsSummaryVi ?? formatEquipmentStatsVi(raw);

    const buildFromIds: string[] = wikiExtra?.buildFromIds
      ? [...wikiExtra.buildFromIds]
      : (raw?.from ?? [])
          .map((cnEquipId) => equipIdToItemId.get(String(cnEquipId)))
          .filter((id): id is string => Boolean(id) && id !== fp.itemId);

    const ddHtml =
      (raw?.name ? zhNameToViDesc.get(raw.name.trim()) : undefined) ??
      viNameToViDesc.get(fp.nameVi.trim().toLowerCase());
    const parsedDdPassives = parseDDragonPassivesVi(ddHtml);
    const explicitPassives = WR_ITEM_PASSIVES_VI[fp.itemId];

    let passivesVi: string[];
    if (aramMeta?.passiveVi) {
      passivesVi = [aramMeta.passiveVi];
    } else if (explicitPassives && explicitPassives.length > 0) {
      passivesVi = explicitPassives;
    } else if (parsedDdPassives.length > 0) {
      passivesVi = parsedDdPassives;
    } else if (fp.tier === 'component') {
      passivesVi = [
        'Mảnh trang bị cơ bản cộng chỉ số trực tiếp, dùng để ghép lên các trang bị lớn hơn bên dưới.',
      ];
    } else {
      passivesVi = [
        curated?.counterTipVi ??
          `Trang bị ${fp.nameVi} giúp gia tăng sức mạnh giao tranh theo bộ chỉ số: ${statsSummaryVi}.`,
      ];
    }

    const gameModes = fp.gameModes ?? (fp.aramExclusive ? ['aram'] : ['ranked', 'aram']);

    return {
      itemId: fp.itemId,
      nameVi: fp.nameVi,
      iconUrl: fp.iconUrl,
      cost,
      tier: fp.tier,
      group,
      gameModes,
      ...(fp.aramExclusive ? { aramExclusive: true } : {}),
      statsSummaryVi,
      ...(curated?.counterTipVi ? { counterTipVi: curated.counterTipVi } : {}),
      enemyThreatSignals: fp.enemyThreatSignals,
      buildFromIds,
      buildsIntoIds: [],
      passivesVi,
    };
  });

  // Tính ngược buildsIntoIds (món này ghép lên được những món nào) & combineCost (vàng hợp thành)
  const itemCostMap = new Map(items.map((it) => [it.itemId, it.cost]));
  const intoMap = new Map<string, Set<string>>();
  for (const it of items) {
    if (it.buildFromIds.length > 0) {
      const compCostSum = it.buildFromIds.reduce((s, cid) => s + (itemCostMap.get(cid) ?? 0), 0);
      it.combineCost = Math.max(0, it.cost - compCostSum);
      for (const compId of it.buildFromIds) {
        if (!intoMap.has(compId)) intoMap.set(compId, new Set());
        intoMap.get(compId)!.add(it.itemId);
      }
    }
  }
  for (const it of items) {
    it.buildsIntoIds = Array.from(intoMap.get(it.itemId) ?? []);
  }

  const tierRank: Record<EncyclopediaItem['tier'], number> = {
    completed: 0,
    boots: 1,
    enchant: 2,
    component: 3,
  };
  items.sort((a, b) => tierRank[a.tier] - tierRank[b.tier] || b.cost - a.cost || a.nameVi.localeCompare(b.nameVi, 'vi'));

  // 2. Toàn bộ 55 Ngọc Tái Tổ Hợp Tốc Chiến + gắn icon cho dictionary.runes
  const rawRunes: CnRuneRaw[] = Array.isArray(cnRuneRes.runeList)
    ? cnRuneRes.runeList
    : Object.values(cnRuneRes.runeList ?? {});
  const runeIconById: Record<string, string> = {};
  const runes: EncyclopediaRune[] = [];
  const seenRuneIds = new Set<string>();

  for (const raw of rawRunes) {
    const meta = CN_RUNE_VI_MAP[raw.runeId];
    if (!meta || !raw.iconPath || seenRuneIds.has(meta.id)) continue;
    seenRuneIds.add(meta.id);
    runeIconById[meta.id] = raw.iconPath;
    runes.push({
      id: meta.id,
      cnId: raw.runeId,
      nameVi: meta.nameVi,
      iconUrl: raw.iconPath,
      tree: meta.tree,
      slotLabelVi: meta.slotLabelVi,
      summaryVi: meta.summaryVi,
      detailVi: meta.detailVi,
    });
  }

  // Giữ tương thích nếu có ngọc trong curatedRunes chưa khớp icon
  const fallbackRuneIcon = runes[0]?.iconUrl ?? '';
  for (const cr of curatedRunes) {
    if (!runeIconById[cr.id] && fallbackRuneIcon) {
      runeIconById[cr.id] = fallbackRuneIcon;
    }
  }

  const treeOrder: Record<EncyclopediaRuneTree, number> = {
    keystone: 0,
    domination: 1,
    precision: 2,
    resolve: 3,
    inspiration: 4,
  };
  runes.sort(
    (a, b) =>
      treeOrder[a.tree] - treeOrder[b.tree] ||
      a.slotLabelVi.localeCompare(b.slotLabelVi, 'vi') ||
      a.nameVi.localeCompare(b.nameVi, 'vi'),
  );

  // 3. Toàn bộ 11 Phép Bổ Trợ Tốc Chiến + gắn icon cho dictionary.spells
  const rawSkills: CnSkillRaw[] = Array.isArray(cnSkillRes.skillList)
    ? cnSkillRes.skillList
    : Object.values(cnSkillRes.skillList ?? {});
  const spellIconById: Record<string, string> = {};
  const spells: EncyclopediaSpell[] = [];
  const seenSpellIds = new Set<string>();

  for (const raw of rawSkills) {
    const meta = CN_SPELL_VI_MAP[raw.skillId];
    if (!meta || !raw.iconPath || seenSpellIds.has(meta.id)) continue;
    seenSpellIds.add(meta.id);
    spellIconById[meta.id] = raw.iconPath;
    spells.push({
      id: meta.id,
      cnId: raw.skillId,
      nameVi: meta.nameVi,
      iconUrl: raw.iconPath,
      cooldownSec: meta.cooldownSec,
      modesVi: meta.modesVi,
      summaryVi: meta.summaryVi,
      whenToPickVi: meta.whenToPickVi,
    });
  }

  for (const cs of curatedSpells) {
    if (!spellIconById[cs.id] && cs.iconUrl) {
      spellIconById[cs.id] = cs.iconUrl;
    }
  }

  const spellPriority = [
    'flash',
    'ignite',
    'smite',
    'exhaust',
    'barrier',
    'ghost',
    'heal',
    'cleanse',
    'teleport',
    'mark',
    'clarity',
  ];
  spells.sort(
    (a, b) =>
      (spellPriority.indexOf(a.id) === -1 ? 99 : spellPriority.indexOf(a.id)) -
      (spellPriority.indexOf(b.id) === -1 ? 99 : spellPriority.indexOf(b.id)),
  );

  return {
    encyclopedia: {
      version: 1,
      patch,
      updatedAt: new Date().toISOString(),
      items,
      runes,
      spells,
      basics: GAME_BASICS_SECTIONS_VI,
    },
    runeIconById,
    spellIconById,
  };
}
