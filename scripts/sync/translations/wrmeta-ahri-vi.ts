import type {
  ChampionDetailComboEntry,
  ChampionDetailPatchSection,
  ChampionDetailTipsSection,
} from '../../../src/core/types/champion-detail-file.ts';

/**
 * Từ điển dịch chuẩn 100% công dụng trang bị, ngọc, phép bổ trợ dùng chung
 * cho tất cả các trang tướng cào từ wr-meta.com (giữ nguyên 100% số liệu gốc).
 */
export interface SharedItemDetailVi {
  shortEffectVi: string;
  statsVi?: string[];
  passiveVi?: string;
  tipsVi?: string;
  cost?: number;
}

export interface SharedRuneDetailVi {
  shortTagVi: string;
  shortDescVi: string;
  detailDescVi: string;
  tipsVi?: string;
}

export interface SharedSpellDetailVi {
  cooldownText: string;
  descriptionVi: string;
}

export const SHARED_SPELL_DETAIL_VI: Record<string, SharedSpellDetailVi> = {
  flash: {
    cooldownText: '150 giây',
    descriptionVi:
      'Dịch chuyển tức thời một khoảng ngắn về phía trước hoặc theo hướng chỉ định để mở giao tranh, né kỹ năng hoặc thoát thân.',
  },
  ignite: {
    cooldownText: '100 giây',
    descriptionVi:
      'Thiêu đốt tướng địch mục tiêu, gây 72–380 sát thương chuẩn trong 5 giây và áp dụng 60% Vết Thương Sâu làm giảm mạnh hồi máu và hồi phục.',
  },
  barrier: {
    cooldownText: '120 giây',
    descriptionVi:
      'Tạo lá chắn bảo vệ bản thân hấp thụ lượng sát thương lớn trong 2 giây, chống dồn sát thương cực hiệu quả.',
  },
  exhaust: {
    cooldownText: '100 giây',
    descriptionVi:
      'Làm kiệt sức tướng địch, giảm 35% tốc độ di chuyển và giảm 40% sát thương chúng gây ra trong 2.5 giây.',
  },
  cleanse: {
    cooldownText: '110 giây',
    descriptionVi:
      'Xóa bỏ mọi hiệu ứng khống chế bất lợi (bao gồm bùa hại phép) trên bản thân và miễn nhiễm khống chế trong 0.25 giây.',
  },
  heal: {
    cooldownText: '130 giây',
    descriptionVi:
      'Hồi máu cho bản thân và tướng đồng minh thấp máu nhất ở gần, đồng thời tăng tốc độ di chuyển trong thoáng chốc.',
  },
  ghost: {
    cooldownText: '100 giây',
    descriptionVi:
      'Tăng mạnh tốc độ di chuyển và cho phép đi xuyên vật thể trong 8 giây, hỗ trợ thả diều hoặc truy đuổi cực tốt.',
  },
  smite: {
    cooldownText: '15 giây',
    descriptionVi:
      'Gây sát thương chuẩn cực lớn lên quái rừng và mục tiêu lớn (Rồng/Baron), tăng khả năng dọn rừng và tranh chấp mục tiêu.',
  },
};

export const SHARED_ITEM_DETAIL_VI: Record<string, SharedItemDetailVi> = {
  amplifyingtome: {
    cost: 500,
    shortEffectVi: 'Tăng Sức Mạnh Phép Thuật khởi đầu',
    statsVi: ['+20 Sức Mạnh Phép Thuật'],
    tipsVi: 'Món khởi đầu chuẩn cho pháp sư để tăng sát thương cấu rỉa và lên sớm trang bị cốt lõi đầu tiên.',
  },
  trinketwardingtotem: {
    shortEffectVi: 'Cắm mắt tàng hình kiểm soát tầm nhìn',
    passiveVi:
      'Đặt một mắt tàng hình soi sáng khu vực xung quanh trong 90 giây. Bấm nhanh sẽ ưu tiên đặt mắt vào bụi cỏ gần nhất (Hồi chiêu: 1 giây).',
    tipsVi: 'Giữ tầm nhìn hai bên bụi sông để tránh bị rừng địch hỏi thăm khi đẩy đường.',
  },
  blackfiretorch: {
    cost: 2800,
    shortEffectVi: 'Gây sát thương đốt liên tục & cộng dồn SMPT',
    statsVi: ['+80 Sức Mạnh Phép Thuật', '+500 Năng Lượng Tối Đa', '+20 Điểm Hồi Kỹ Năng'],
    passiveVi:
      'Ngọn Lửa Tai Ương: Gây sát thương kỹ năng thiêu đốt kẻ địch 20 + 2% SMPT sát thương phép mỗi giây trong 3 giây (40 + 2% lên quái). Hắc Hỏa: Mỗi tướng địch hoặc quái chịu hiệu ứng đốt giúp bạn tăng 4% SMPT.',
    tipsVi:
      'Món đồ hoàn hảo cho pháp sư gây sát thương kỹ năng liên tục và diện rộng. Càng nhiều mục tiêu bị đốt cùng lúc bạn càng được cộng nhiều SMPT, tăng mạnh tốc độ dọn lính và sát thương giao tranh.',
  },
  bootsofmana: {
    cost: 1200,
    shortEffectVi: 'Tăng SMPT, Xuyên Phép & Hồi Năng Lượng',
    statsVi: [
      '+25 Sức Mạnh Phép Thuật',
      '+8 Xuyên Kháng Phép',
      '+75% Hồi Năng Lượng',
      '+45 Tốc Độ Di Chuyển',
    ],
    passiveVi:
      'Cân Bằng: Tướng không dùng Năng Lượng nhận thêm 50% Hồi Máu cơ bản. Đè Đường: Đòn đánh và kỹ năng kích hoạt gây thêm 18 sát thương chuẩn lên lính.',
    tipsVi:
      'Đôi giày tuyệt vời giúp pháp sư tăng mạnh sát thương phép đầu trận nhờ Xuyên Phép, hồi Năng Lượng dồi dào để tung chiêu liên tục và dọn lính nhanh vượt trội.',
  },
  spellslingersshoes: {
    shortEffectVi: 'Giày T3: Tăng mạnh Xuyên Phép & sát thương lên lính',
    statsVi: [
      '+35 Sức Mạnh Phép Thuật',
      '+18 Xuyên Kháng Phép',
      '+8% Xuyên Kháng Phép',
      '+100% Hồi Năng Lượng',
      '+45 Tốc Độ Di Chuyển',
    ],
    passiveVi:
      'Cân Bằng: Tướng không dùng Năng Lượng nhận thêm 50% Hồi Máu cơ bản. Đè Đường: Đòn đánh và kỹ năng kích hoạt gây thêm 18 sát thương chuẩn lên lính.',
    tipsVi:
      'Bản nâng cấp Giày T3 mạnh nhất cho pháp sư dồn sát thương: vừa bổ sung thêm 8% Xuyên Kháng Phép vừa tối ưu lượng hồi năng lượng và tốc độ đẩy đường giữa–cuối trận.',
  },
  lichbane: {
    cost: 2800,
    shortEffectVi: 'Đòn đánh thường sau tung chiêu gây thêm sát thương phép',
    statsVi: ['+100 Sức Mạnh Phép Thuật', '+10 Điểm Hồi Kỹ Năng', '+6% Tốc Độ Di Chuyển'],
    passiveVi:
      'Kiếm Phép: Sau khi tung kỹ năng, đòn đánh kế tiếp trong vòng 10 giây gây thêm sát thương phép bằng 75% SMCK cơ bản + 50% SMPT (Hồi chiêu: 1.5 giây). Giảm sát thương lên công trình.',
    tipsVi:
      'Cực hợp với tướng xen kẽ đòn đánh thường giữa các lần tung chiêu như Ahri. Mỗi cú lướt Phi Hồ (R) + đánh thường lập tức kích Kiếm Phép giúp dồn chết mục tiêu máu giấy và đẩy trụ nhanh.',
  },
  rabadonsdeathcap: {
    cost: 3400,
    shortEffectVi: 'Khuếch đại tối đa tổng Sức Mạnh Phép Thuật',
    statsVi: ['+130 Sức Mạnh Phép Thuật'],
    passiveVi: 'Quá Tải: Tăng tổng Sức Mạnh Phép Thuật thêm 30%.',
    tipsVi:
      'Trang bị khuếch đại sát thương tối thượng cho mọi pháp sư. Không chỉ cộng lượng SMPT khổng lồ mà còn nhân thêm 30% tổng SMPT, đẩy mạnh toàn bộ sát thương kỹ năng lẫn lượng hồi máu theo SMPT.',
  },
  zhonyashourglass: {
    cost: 3300,
    shortEffectVi: 'Kích hoạt Ngưng Đọng bất tử 2.5 giây',
    statsVi: ['+40 Giáp', '+110 Sức Mạnh Phép Thuật'],
    passiveVi:
      'Ngưng Đọng (Kích hoạt): Trở nên bất tử và không thể bị chỉ định trong 2.5 giây, nhưng không thể di chuyển, tấn công hay dùng chiêu (Hồi chiêu: 90 giây).',
    tipsVi:
      'Kết hợp lượng SMPT cao với Giáp và kích hoạt Ngưng Đọng cứu mạng cực kỳ giá trị. Giúp bạn câu giờ chờ hồi chiêu Phi Hồ (R) hoặc chặn đứng combo dồn sát thương từ sát thủ địch.',
  },
  voidstaff: {
    cost: 3000,
    shortEffectVi: 'Xuyên Kháng Phép theo phần trăm (%)',
    statsVi: ['+95 Sức Mạnh Phép Thuật', '+40% Xuyên Kháng Phép'],
    passiveVi:
      'Hư Không Gõ Cửa: Sát thương phép bỏ qua 40% Kháng Phép của mục tiêu, duy trì sức sát thương ổn định ngay cả trước đội hình chống chịu nhiều Kháng Phép.',
    tipsVi:
      'Lựa chọn số 1 khi đội địch lên nhiều Kháng Phép. 40% Xuyên Kháng Phép giúp các kỹ năng của bạn vẫn gây sát thương ổn định ngay cả lên dàn chống chịu trâu bò nhất.',
  },
  cryptbloom: {
    cost: 3000,
    shortEffectVi: 'Xuyên Kháng Phép & tạo vòng hồi máu khi hạ gục tướng',
    statsVi: ['+70 Sức Mạnh Phép Thuật', '+30% Xuyên Kháng Phép', '+15 Điểm Hồi Kỹ Năng'],
    passiveVi:
      'Trở Lại Từ Cõi Chết: Khi tham gia hạ gục tướng địch trong vòng 3 giây sau khi gây sát thương, một vòng hào quang hồi máu nổ ra tại vị trí mục tiêu chữa lành cho bản thân và đồng minh xung quanh.',
    tipsVi:
      'Kết hợp Xuyên Kháng Phép với khả năng hỗ trợ giao tranh tổng: mỗi khi kẻ địch bạn vừa gây sát thương bị hạ gục, một vòng hồi máu nổ ra chữa lành cho đồng minh xung quanh.',
  },
  cosmicdrive: {
    cost: 2900,
    shortEffectVi: 'Gây sát thương kỹ năng giúp tăng Tốc Độ Di Chuyển',
    statsVi: ['+250 Máu', '+75 Sức Mạnh Phép Thuật', '+30 Điểm Hồi Kỹ Năng', '+5% Tốc Độ Di Chuyển'],
    passiveVi:
      'Vũ Điệu Ma Pháp: Gây sát thương phép hoặc sát thương chuẩn lên tướng địch giúp tăng mạnh Tốc Độ Di Chuyển tạm thời, hỗ trợ thả diều, đảo góc và tung kỹ năng liên tục.',
    tipsVi:
      'Cung cấp Máu, Điểm Hồi Kỹ Năng và độ cơ động vượt trội. Gây sát thương phép/chuẩn lên tướng địch giúp tăng tốc chạy tạm thời, dễ dàng thả diều, giữ vị trí và tung chiêu liên tục.',
  },
  hextechroketbelt: {
    cost: 2700,
    shortEffectVi: 'Kích hoạt lướt ngắn & bắn loạt tên lửa diện rộng',
    statsVi: ['+70 Sức Mạnh Phép Thuật', '+300 Máu Tối Đa', '+15 Điểm Hồi Kỹ Năng'],
    passiveVi:
      'Siêu Thanh (Kích hoạt): Lướt một đoạn ngắn về phía trước và phóng loạt tên lửa phép gây sát thương phép diện rộng theo hình nón.',
    tipsVi:
      'Bổ sung SMPT, Máu cùng khả năng lướt ngắn tiến gần hoặc đổi vị trí tức thì trong giao tranh, đồng thời phóng loạt tên lửa gây sát thương phép diện rộng — rất hợp pháp sư cơ động cần góc mở Hôn Gió (E).',
  },
  bansheesveil: {
    cost: 3000,
    shortEffectVi: 'Tạo Khiên Phép chặn hoàn toàn 1 kỹ năng địch',
    statsVi: ['+105 Sức Mạnh Phép Thuật', '+40 Kháng Phép'],
    passiveVi:
      'Hủy Diệt: Tạo một Khiên Phép chặn kỹ năng đầu tiên của kẻ địch (Hồi chiêu: 30 giây).',
    tipsVi:
      'Bảo vệ mạnh trước đội hình sát thương phép và các tướng phụ thuộc 1 kỹ năng mở đầu khống chế/bắt lẻ, giúp bạn an toàn hơn khi bọc sườn giao tranh.',
  },
  morellonomicon: {
    cost: 2600,
    shortEffectVi: 'Sát thương phép áp dụng Vết Thương Sâu cắt hồi máu',
    statsVi: ['+90 Sức Mạnh Phép Thuật', '+150 Máu'],
    passiveVi:
      'Hận Thù Của Morello: Gây sát thương phép lên tướng địch áp dụng Vết Thương Sâu làm giảm mạnh hiệu quả hồi máu và hồi phục của chúng.',
    tipsVi:
      'Trang bị khắc chế trực tiếp các tướng hồi máu và hút máu mạnh. Mọi sát thương phép bạn gây ra đều áp dụng Vết Thương Sâu làm giảm mạnh lượng hồi phục của đội địch.',
  },
  malignance: {
    cost: 2700,
    shortEffectVi: 'Tối ưu lối chơi xoay quanh Chiêu Cuối (R)',
    statsVi: ['+75 Sức Mạnh Phép Thuật', '+400 Năng Lượng Tối Đa', '+20 Điểm Hồi Kỹ Năng'],
    passiveVi:
      'Khinh Miệt & Màn Sương Căm Hận: Tăng Điểm Hồi Kỹ Năng cho Chiêu Cuối; gây sát thương bằng Chiêu Cuối tạo vùng lửa hắc ám đốt sát thương phép và giảm Kháng Phép mục tiêu.',
    tipsVi:
      'Trang bị dành cho tướng xoay quanh chiêu cuối: cộng SMPT, Xuyên Phép, Năng Lượng và Điểm Hồi Kỹ Năng, đồng thời nội tại Khinh Miệt giảm hồi chiêu cuối và tạo vùng đốt phép giảm Kháng Phép mục tiêu.',
  },
  stormsurge: {
    cost: 2900,
    shortEffectVi: 'Dồn sát thương phép kích nổ tia sét diện rộng',
    statsVi: ['+90 Sức Mạnh Phép Thuật', '+15 Xuyên Kháng Phép', '+5% Tốc Độ Di Chuyển'],
    passiveVi:
      'Cuồng Phong Tụ Hội: Gây lượng sát thương lớn lên tướng địch trong thời gian ngắn sẽ đánh dấu và kích nổ tia sét gây sát thương phép diện rộng kèm tăng tốc chạy.',
    tipsVi:
      'Trang bị bùng nổ cực mạnh cho pháp sư sát thủ dồn một nhịp combo, giúp kết liễu chủ lực máu giấy và lan sát thương trong giao tranh.',
  },
  infinityorb: {
    cost: 2900,
    shortEffectVi: 'Kỹ năng chí mạng lên mục tiêu thấp máu',
    statsVi: ['+85 Sức Mạnh Phép Thuật', '+15 Xuyên Kháng Phép', '+5% Tốc Độ Di Chuyển'],
    passiveVi:
      'Chấm Dứt: Kỹ năng và sát thương cường hóa gây chí mạng thêm 20% sát thương phép lên kẻ địch còn dưới 35% Máu.',
    tipsVi:
      'Gia tăng sức kết liễu dứt điểm cho pháp sư dồn sát thương, đảm bảo tiễn mục tiêu thấp máu lên bảng ngay sau chuỗi combo.',
  },
  mercurystreads: {
    cost: 1200,
    shortEffectVi: 'Tăng Kháng Phép, Máu & 30% Kháng Hiệu Ứng',
    statsVi: ['+150 Máu Tối Đa', '+25 Kháng Phép', '+30% Kháng Hiệu Ứng', '+45 Tốc Độ Di Chuyển'],
    tipsVi:
      'Giảm đáng kể sát thương phép nhận vào đồng thời rút ngắn thời gian bị mê hoặc/choáng nhờ Kháng Hiệu Ứng — lựa chọn hàng đầu khi đối đầu pháp sư có khống chế cứng.',
  },
  forceofnature: {
    cost: 2800,
    shortEffectVi: 'Cộng dồn Kháng Phép cực cao & Tốc Độ Di Chuyển',
    statsVi: ['+400 Máu Tối Đa', '+60 Kháng Phép', '+5% Tốc Độ Di Chuyển'],
    passiveVi:
      'Hấp Thụ: Chịu sát thương kỹ năng từ tướng địch cho 1 cộng dồn Kiên Định trong 7 giây (tối đa 4 tầng). Khi đủ tầng nhận thêm +6% Tốc Độ Di Chuyển và +70 Kháng Phép.',
    tipsVi:
      'Kết hợp lượng Máu, Kháng Phép cộng dồn cực lớn và Tốc Chạy, là tấm lá chắn tốt nhất cho Đấu Sĩ/Chống Chịu trước đội hình nhiều sát thương phép.',
  },
  mawofmalmortius: {
    cost: 3000,
    shortEffectVi: 'Chuyển hóa sát thương chịu vào thành Khiên Phép & Hút Máu Toàn Phần',
    statsVi: ['+55 SMCK', '+45 Kháng Phép', '+10 Điểm Hồi Kỹ Năng'],
    passiveVi:
      'Bảo Hiểm Ma Pháp: Khi nhận sát thương phép khiến máu tụt xuống dưới 35%, nhận Khiên Phép hấp thụ sát thương phép và +10% Hút Máu Toàn Phần cho tới hết giao tranh.',
    tipsVi:
      'Trang bị chống sốc phép tuyệt vời cho Đấu Sĩ/Xạ Thủ/Sát Thủ vật lý, ngăn hoàn toàn khả năng bị pháp sư dồn chết trong 1 combo.',
  },
  kaenicrookern: {
    cost: 2800,
    shortEffectVi: 'Tự tạo Khiên Phép dày khi ngoài giao tranh',
    statsVi: ['+350 Máu Tối Đa', '+100% Hồi Máu', '+85 Kháng Phép'],
    passiveVi:
      'Khắc Tinh Ma Thuật: Sau 12 giây không nhận sát thương phép, nhận Khiên Phép hấp thụ 50–150 + 14% Máu tối đa.',
    tipsVi:
      'Khắc chế cực mạnh các pháp sư cấu rỉa và dồn sát thương phép nhờ lớp khiên phép tự hồi và chỉ số Kháng Phép cơ bản cao nhất trò chơi.',
  },
  quicksilversash: {
    shortEffectVi: 'Kích hoạt giải mọi hiệu ứng khống chế',
    passiveVi:
      'Khăn Giải Thuật (Kích hoạt): Xóa bỏ ngay mọi hiệu ứng khống chế đang chịu và miễn nhiễm khống chế trong 0.25 giây. Kiên Định (Nội tại): Khi hiệu ứng kết thúc, nhận 30% Kháng Hiệu Ứng.',
    tipsVi:
      'Hóa giải ngay lập tức cú Hôn Gió (E) của Ahri để không bị kéo đi và tránh toàn bộ lượng sát thương dồn phía sau.',
  },
  seekersarmguard: {
    cost: 1200,
    shortEffectVi: 'Ngưng Đọng sơ cấp — chống sốc sát thương sớm',
    statsVi: ['+20 Giáp', '+35 Sức Mạnh Phép Thuật'],
    passiveVi:
      'Ngưng Đọng (Kích hoạt): Bất tử và không thể bị chỉ định trong 2.5 giây (Hồi chiêu: 120 giây).',
    tipsVi: 'Mảnh ghép giá rẻ giúp pháp sư có ngay kích hoạt Ngưng Đọng từ sớm để sống sót qua các pha dồn chiêu cuối.',
  },
  mercurialscimitar: {
    shortEffectVi: 'Giải khống chế kèm SMCK, Hút Máu & Kháng Phép',
    statsVi: ['+45 SMCK', '+12% Hút Máu', '+40 Kháng Phép'],
    passiveVi:
      'Khăn Giải Thuật (Kích hoạt): Xóa bỏ mọi hiệu ứng khống chế và miễn nhiễm khống chế trong 0.25 giây.',
    tipsVi: 'Trang bị hoàn chỉnh cho Xạ Thủ và Đấu Sĩ vật lý vừa cần giải Hôn Gió (E) vừa cần Kháng Phép và Hút Máu.',
  },
  edgeofnight: {
    cost: 3000,
    shortEffectVi: 'Tạo Khiên Phép chặn 1 kỹ năng cho tướng Sát Lực',
    statsVi: ['+250 Máu Tối Đa', '+50 SMCK', '+12 Xuyên Giáp'],
    passiveVi:
      'Hủy Diệt: Tạo Khiên Phép chặn kỹ năng đầu tiên của kẻ địch, tự hồi lại khi rời giao tranh (Hồi chiêu: 35 giây).',
    tipsVi: 'Giúp Sát Thủ vật lý lao vào mà không sợ bị chặn ngang bằng Hôn Gió (E).',
  },
  seryldasgrudge: {
    cost: 3100,
    shortEffectVi: 'Xuyên Giáp % và làm chậm kẻ địch bằng kỹ năng',
    statsVi: ['+50 SMCK', '+35% Xuyên Giáp', '+15 Điểm Hồi Kỹ Năng'],
    passiveVi:
      'Băng Giá: Kỹ năng gây sát thương và đòn đánh cường hóa làm chậm 30% tốc chạy trong 1 giây lên kẻ địch dưới 60% máu.',
    tipsVi: 'Hạn chế độ cơ động và khả năng thả diều của mục tiêu khi máu xuống thấp.',
  },
  rylaiscrystalscepter: {
    cost: 2700,
    shortEffectVi: 'Kỹ năng phép làm chậm kẻ địch liên tục',
    statsVi: ['+350 Máu Tối Đa', '+65 Sức Mạnh Phép Thuật'],
    passiveVi:
      'Băng Giá: Kỹ năng gây sát thương làm chậm kẻ địch 30% trong 0.75 giây.',
    tipsVi: 'Giúp pháp sư kiểm soát khoảng cách tốt hơn và kìm hãm các tướng cơ động.',
  },
  iceborngauntlet: {
    cost: 2900,
    shortEffectVi: 'Đòn đánh sau tung chiêu tạo vùng băng làm chậm diện rộng',
    statsVi: ['+300 Máu Tối Đa', '+50 Giáp', '+250 Năng Lượng Tối Đa', '+30 Điểm Hồi Kỹ Năng'],
    passiveVi:
      'Kiếm Phép: Sau khi tung chiêu, đòn đánh kế tiếp gây sát thương vật lý diện rộng bằng 100% SMCK cơ bản + 25% Giáp cộng thêm và tạo vùng băng làm chậm.',
    tipsVi: 'Khóa chân mục tiêu cơ động cực tốt cho Đấu Sĩ/Chống Chịu.',
  },
  stridebreaker: {
    shortEffectVi: 'Lướt ngắn chém vòng làm chậm 40% kẻ địch xung quanh',
    statsVi: ['+400 Máu Tối Đa', '+40 SMCK', '+25% Tốc Độ Đánh'],
    passiveVi:
      'Sóng Xung Kích (Kích hoạt): Lướt một đoạn ngắn gây 100% SMCK sát thương vật lý xung quanh và làm chậm 40% trong 3 giây.',
    tipsVi: 'Giúp Đấu Sĩ cận chiến áp sát và bám dính các tướng cơ động cao.',
  },
  cleanse: {
    shortEffectVi: 'Phép bổ trợ xóa mọi hiệu ứng khống chế tức thì',
    statsVi: ['Hồi chiêu: 110 giây'],
    passiveVi:
      'Xóa bỏ mọi hiệu ứng khống chế bất lợi (bao gồm bùa hại phép như Hôn Gió, Thiêu Đốt) trên bản thân và miễn nhiễm khống chế trong 0.25 giây.',
    tipsVi:
      'Cực kỳ giá trị khi đi đường giữa hoặc chơi Xạ Thủ đối đầu Ahri — hóa giải ngay cú Hôn Gió (E) để sống sót qua toàn bộ combo dồn sát thương.',
  },
  exhaust: {
    shortEffectVi: 'Phép bổ trợ giảm 35% tốc chạy & 40% sát thương địch',
    statsVi: ['Hồi chiêu: 100 giây'],
    passiveVi:
      'Làm kiệt sức tướng địch mục tiêu trong 2.5 giây, giảm 35% tốc độ di chuyển và giảm 40% tổng sát thương chúng gây ra.',
    tipsVi:
      'Chặn đứng pha lao vào bằng Phi Hồ (R) dồn sát thương của sát thủ/pháp sư cơ động, làm chậm nhịp rút lui của đối phương.',
  },
  barrier: {
    shortEffectVi: 'Phép bổ trợ tạo lá chắn hấp thụ sát thương lớn trong 2 giây',
    statsVi: ['Hồi chiêu: 120 giây'],
    passiveVi:
      'Tạo lá chắn bảo vệ bản thân hấp thụ lượng sát thương lớn trong 2 giây.',
    tipsVi: 'Chống sốc sát thương mạnh ở giai đoạn đi đường và giao tranh sớm.',
  },
  ignite: {
    shortEffectVi: 'Phép bổ trợ gây sát thương chuẩn & 60% Vết Thương Sâu',
    statsVi: ['Hồi chiêu: 100 giây'],
    passiveVi:
      'Thiêu đốt tướng địch gây 72–380 sát thương chuẩn trong 5 giây và áp dụng 60% Vết Thương Sâu giảm mạnh hồi máu.',
    tipsVi: 'Khắc chế khả năng hồi máu từ nội tại Trộm Tinh Hoa và các tướng hồi phục mạnh.',
  },
};

export const SHARED_RUNE_DETAIL_VI: Record<string, SharedRuneDetailVi> = {
  electrocute: {
    shortTagVi: 'Dồn Sát Thương',
    shortDescVi: 'Đánh trúng tướng địch 3 đòn/kỹ năng liên tiếp sẽ kích nổ thêm sát thương thích ứng.',
    detailDescVi:
      'Trong vòng 3 giây, đánh trúng cùng một tướng địch bằng 3 đòn đánh thường hoặc kỹ năng sẽ giáng thêm 60–210 + 10% SMCK cộng thêm + 5% SMPT sát thương thích ứng (Hồi chiêu: 20–13 giây).',
  },
  darkharvest: {
    shortTagVi: 'Sát Thương Cộng Thêm · Cộng Dồn Hồn',
    shortDescVi: 'Gây thêm sát thương lên kẻ địch thấp máu và thu thập linh hồn vĩnh viễn.',
    detailDescVi:
      'Gây sát thương lên tướng địch thấp máu sẽ kích nổ thêm sát thương thích ứng và thu thập 1 Linh Hồn giúp tăng vĩnh viễn sát thương về sau.',
    tipsVi:
      'Ngọc Siêu Cấp này giúp kết liễu mục tiêu thấp máu cực mạnh và càng đánh càng khỏe nhờ cộng dồn Linh Hồn. Rất hợp lối chơi sát thủ lăn cầu tuyết dựa vào tham gia hạ gục liên tục.',
  },
  manaflowband: {
    shortTagVi: 'Tăng Năng Lượng Tối Đa',
    shortDescVi: 'Tăng vĩnh viễn Năng Lượng tối đa mỗi khi tung kỹ năng trúng tướng địch.',
    detailDescVi:
      'Đánh trúng tướng địch bằng kỹ năng hoặc đòn đánh cường hóa giúp tăng vĩnh viễn 30 Năng Lượng tối đa (tối đa +300 Năng Lượng).',
  },
  transcendence: {
    shortTagVi: 'Giảm Hồi Chiêu Kỹ Năng',
    shortDescVi: 'Càng lên cấp càng nhận nhiều Điểm Hồi Kỹ Năng và hoàn trả thời gian hồi chiêu.',
    detailDescVi:
      'Nhận thưởng theo mốc cấp: Cấp 1 nhận +5 Điểm Hồi Kỹ Năng; Cấp 5 nhận thêm +5 Điểm Hồi Kỹ Năng; Cấp 9, sau khi kỹ năng cơ bản trúng mục tiêu sẽ giảm 8% thời gian hồi chiêu (Hồi chiêu: 8 giây).',
  },
  scorch: {
    shortTagVi: 'Kỹ Năng Gây Thêm Sát Thương Đốt',
    shortDescVi: 'Tung kỹ năng trúng tướng địch sẽ đốt thêm sát thương phép.',
    detailDescVi:
      'Gây sát thương lên tướng địch bằng kỹ năng sẽ thiêu đốt chúng, gây thêm 21–49 sát thương phép sau 1 giây (Hồi chiêu: 8 giây).',
  },
  coupdegrace: {
    shortTagVi: 'Tăng Sát Thương Lên Địch Thấp Máu',
    shortDescVi: 'Gây thêm sát thương lên tướng địch còn ít máu để kết liễu dứt điểm.',
    detailDescVi:
      'Các đòn đánh và kỹ năng của bạn gây thêm 8% sát thương thích ứng lên tướng địch có dưới 40% Máu.',
  },
  boneplating: {
    shortTagVi: 'Chống Dồn Sát Thương',
    shortDescVi: 'Giảm mạnh sát thương từ 3 đòn đánh/kỹ năng kế tiếp của tướng địch.',
    detailDescVi:
      'Sau khi nhận sát thương từ tướng địch, 3 kỹ năng hoặc đòn đánh tiếp theo của chúng trong 1.5 giây sẽ bị giảm lượng sát thương đáng kể.',
    tipsVi:
      'Rất hữu ích khi đi đường gặp các tướng sát thủ dồn sát thương mạnh (như Zed, Fizz, Yasuo), giúp bạn trụ đường an toàn và không bị sốc chết bất ngờ.',
  },
  suddenimpact: {
    shortTagVi: 'Xuyên Giáp / Xuyên Phép Sau Khi Lướt',
    shortDescVi: 'Kích hoạt sau khi lướt, dịch chuyển hoặc thoát tàng hình để tăng sát thương.',
    detailDescVi:
      'Sau khi rời tàng hình hoặc sử dụng kỹ năng lướt/dịch chuyển (như Phi Hồ R hay Tốc Biến), gây sát thương lên tướng địch trong vòng 4 giây sẽ gây thêm sát thương chuẩn/xuyên kháng.',
    tipsVi:
      'Cực kỳ hợp với tướng có nhiều nhịp lướt như Ahri, tăng mạnh lượng sát thương dồn ngay khi lao vào bắt chủ lực địch.',
  },
  cutdown: {
    shortTagVi: 'Tăng Sát Thương Lên Địch Đầy Máu',
    shortDescVi: 'Gây thêm sát thương lên tướng địch đang có lượng máu cao.',
    detailDescVi:
      'Gây thêm sát thương thích ứng lên tướng địch có lượng máu lớn hơn hoặc đang giữ tỷ lệ máu cao, hỗ trợ cấu rỉa và mở giao tranh hiệu quả hơn.',
    tipsVi:
      'Lựa chọn thay thế tốt khi đối đầu đội hình nhiều tướng máu cao hoặc muốn tối ưu sát thương mở đầu pha cấu rỉa.',
  },
};

export const COUNTER_GROUP_DESC_VI: Record<string, string> = {
  'MAGIC RESIST': 'Kháng Phép giúp bạn sống sót qua lượng sát thương phép dồn của vị tướng này.',
  'CLEANSE OR BLOCK SPELLS': 'Các trang bị và phép giúp hóa giải khống chế hoặc chặn đứng kỹ năng bất lợi.',
  'REDUCE MOBILITY': 'Các trang bị và phép giúp làm chậm, kìm hãm độ cơ động của vị tướng này.',
  ARMOR: 'Giáp giúp giảm mạnh lượng sát thương vật lý và đòn đánh thường phải gánh chịu.',
  'REDUCE HEALING': 'Vết Thương Sâu làm giảm mạnh lượng hồi máu và hút máu của đối thủ.',
  'REDUCE SHIELDS': 'Phá hủy nhanh các lớp lá chắn bảo kê của đối phương.',
  'REDUCE ATTACK SPEED': 'Giảm tốc độ đánh của các tướng chủ lực dựa vào đòn đánh thường.',
  PENETRATION: 'Xuyên Giáp và Xuyên Phép giúp đục xuyên dàn chống chịu dày.',
  'HEALTH DAMAGE': 'Sát thương theo % Máu tối đa giúp hạ gục nhanh các tướng nhiều máu.',
  'GAIN A SHIELD': 'Tạo lớp lá chắn hấp thụ sát thương khi bị dồn combo.',
};

export interface CuratedWrMetaChampionVi {
  itemStartTipVi: string;
  itemCoreTipVi: string;
  runeIntroVi: string;
  abilities: Record<
    'P' | '1' | '2' | '3' | 'R',
    {
      descriptionVi: string;
      tipsVi: string[];
    }
  >;
  combos: ChampionDetailComboEntry[];
  tipsSections: ChampionDetailTipsSection[];
  strengthsVi: string[];
  weaknessesVi: string[];
  patchSectionsByVersion: Record<string, ChampionDetailPatchSection[]>;
}

/**
 * Bản dịch chuẩn xác 100% tiếng Việt Tốc Chiến cho tướng mẫu Ahri (https://wr-meta.com/1-ahri.html).
 * Giữ nguyên 100% số liệu gốc từ trang WR-Meta, 0 bịa đặt, 0 câu sót tiếng Anh.
 */
export const CURATED_WRMETA_VI: Record<string, CuratedWrMetaChampionVi> = {
  ahri: {
    itemStartTipVi:
      'Khởi đầu trận đấu với Sách Cũ (+20 SMPT). Tiếp theo hãy để ý xem độ cơ động hiện tại đã đủ an toàn hay chưa để quyết định bước mua đồ tiếp theo: nếu bạn gặp khó khi né kỹ năng địch hoặc muốn đảo đường sớm sang hai cánh, hãy lên Giày Thường ngay từ giai đoạn đầu.',
    itemCoreTipVi:
      'Về bộ trang bị cốt lõi, bạn nên hoàn thành Đuốc Lửa Đen (gây sát thương đốt & cộng dồn SMPT) làm món lớn đầu tiên, kế đến là Giày Năng Lượng (tăng SMPT, Xuyên Kháng Phép và Hồi Năng Lượng — đôi khi lên giày trước món đầu vẫn tốt hơn để tăng mạnh độ cơ động), và mảnh ghép cốt lõi thứ ba là Kiếm Tai Ương (đòn đánh sau khi tung chiêu gây thêm sát thương phép). Sau đó hãy nâng cấp giày lên Giày Pháp Sư T3 (gây thêm sát thương lên lính & tăng Xuyên Phép). Ba món trang bị cuối mang tính tình huống: bạn có thể dùng lộ trình mẫu bên dưới hoặc xoay đồ tùy theo thế trận thực tế.',
    runeIntroVi:
      'Về bảng ngọc, chọn Sốc Điện (đánh trúng 3 đòn/kỹ năng liên tiếp gây thêm sát thương thích ứng) làm Ngọc Siêu Cấp; nhánh chính Pháp Thuật gồm Dải Băng Năng Lượng (tăng Năng Lượng tối đa khi tung chiêu trúng tướng địch), Thăng Tiến Sức Mạnh (nhận thêm Điểm Hồi Kỹ Năng theo cấp và hoàn trả hồi chiêu) cùng Thiêu Rụi (kỹ năng đốt thêm sát thương phép); nhánh phụ Chuẩn Xác lấy Nhát Chém Ân Huệ (tăng sát thương lên tướng địch thấp máu). Bên dưới bạn có thể bấm nút ⇄ để xem các ngọc thay thế phù hợp từng kèo.',
    abilities: {
      P: {
        descriptionVi:
          'Nhận 1 điểm cộng dồn Hút Hồn mỗi khi kỹ năng của Ahri trúng mục tiêu. Khi đạt 3 điểm cộng dồn, kỹ năng kế tiếp trúng kẻ địch sẽ hồi cho cô 40 (+30 ở cấp 4) + 20% SMPT Máu. Nếu một tướng địch từng chịu sát thương từ Ahri bị hạ gục trong vòng 3 giây, cô hấp thụ tinh hoa của chúng để hồi 80 (80/120/160/200 + 35% SMPT) Máu.',
        tipsVi: [
          'Ahri tích 1 điểm cộng dồn Hút Hồn mỗi khi kỹ năng trúng đích; khi tích đủ 3 điểm cộng dồn, kỹ năng kế tiếp trúng kẻ địch sẽ lập tức hồi máu cho cô.',
          'Bên dưới thanh năng lượng của Ahri có thanh chỉ báo số điểm cộng dồn Nội tại — hãy để ý thanh này để tận dụng đúng nhịp hồi máu khi trao đổi chiêu. Mỗi khi tham gia hạ gục tướng địch trong vòng 3 giây sau khi gây sát thương, Ahri sẽ hút tinh hoa và hồi lượng máu lớn.',
        ],
      },
      '1': {
        descriptionVi:
          'Phóng ra một quả cầu ma thuật gây 40 (40/75/110/145 + 45% SMPT) sát thương phép trên đường bay đi, sau đó thu quả cầu về gây 40 (40/75/110/145 + 45% SMPT) sát thương chuẩn trên đường bay về.',
        tipsVi: [
          'Cách dùng (Q) Quả Cầu Ma Thuật hiệu quả nhất là căn trúng mục tiêu ở tầm tối đa: địch lập tức ăn trọn cả 2 lượt sát thương (phép + chuẩn) cùng lúc và gần như không kịp né.',
          '(Q) Quả Cầu Ma Thuật cũng là công cụ dọn lính chính của Ahri — hãy chỉnh góc ném vừa dọn đàn lính vừa cấu rỉa tướng địch trên cùng đường thẳng để tối ưu năng lượng.',
        ],
      },
      '2': {
        descriptionVi:
          'Triệu hồi 3 ngọn lửa hồ ly tự động truy tìm kẻ địch gần nhất, gây 40 (40/75/110/145 + 35% SMPT) sát thương phép và tăng cho Ahri 45% Tốc Độ Di Chuyển giảm dần trong 1.5 giây. Kẻ địch trúng nhiều ngọn lửa cùng lúc chịu 30% sát thương từ các ngọn lửa thứ hai trở đi. Lửa hồ ly ưu tiên tướng bị trúng Hôn Gió (E), kế đến là mục tiêu vừa bị đánh thường.',
        tipsVi: [
          '(W) Lửa Hồ Ly ưu tiên nhắm tướng địch trúng (E) Hôn Gió trước tiên, sau đó là mục tiêu vừa bị đánh thường và cuối cùng là kẻ địch gần nhất — hãy đánh thường hoặc trúng E trước khi bấm W để dồn đúng mục tiêu.',
          'Kích hoạt (W) Lửa Hồ Ly còn cho lượng Tốc Độ Di Chuyển tức thì giảm dần theo thời gian, cực kỳ hiệu quả để áp sát căn góc hôn gió, thả diều hoặc né chiêu định hướng.',
        ],
      },
      '3': {
        descriptionVi:
          'Ahri tung nụ hôn gió gây 60 (60/100/140/180 + 50% SMPT) sát thương phép và mê hoặc kẻ địch đầu tiên trúng chiêu, buộc chúng bước chậm về phía Ahri trong 1.4/1.6/1.8/2 giây.',
        tipsVi: [
          '(E) Hôn Gió là một trong những kỹ năng khống chế đơn mục tiêu nguy hiểm nhất Tốc Chiến. Không chỉ khóa cứng đối thủ mà còn kéo chúng tự bước về phía Ahri, mở đường cho cô và toàn đội tung trọn bộ kỹ năng không thể trượt.',
        ],
      },
      R: {
        descriptionVi:
          'Ahri lướt tới trước và bắn ra tia sét tinh hoa vào tối đa 3 kẻ địch gần nhất, gây 60 (60/90/120 + 35% SMPT) sát thương phép. Trong thời gian Phi Hồ hoạt động, nếu Ahri hút tinh hoa tướng địch bằng Nội tại Hút Hồn, thời gian tái kích hoạt Phi Hồ được kéo dài tới 10 giây và cô nhận thêm 1 lượt lướt (tối đa tích trữ 3 lượt). Tầm lướt tăng theo cấp chiêu và tia sét ưu tiên tướng địch.',
        tipsVi: [
          'Phi Hồ (R) cho phép Ahri lướt theo mọi hướng tối đa 3 lần trước khi vào hồi chiêu; mỗi mạng tham gia hạ gục trong lúc R đang kích hoạt sẽ cộng thêm 1 lượt lướt mới và kéo dài thời gian dùng lại lên tới 10 giây.',
          '(R) Phi Hồ là chìa khóa tạo nên lối đánh vừa hổ báo vừa an toàn của Ahri: cho phép cô lướt vào bọc sườn kết hợp (E) Hôn Gió dồn chết chủ lực mất cảnh giác rồi lướt thoát ra khỏi giao tranh trong chớp mắt.',
        ],
      },
    },
    combos: [
      {
        tierVi: 'Combo 1 / Khó',
        titleVi: 'Ahri All-In Chuẩn (Giao Tranh Kéo Dài)',
        steps: ['Q', 'W', 'R1', 'E', 'AA', 'AA', 'R2', 'AA', 'R3', 'AA', 'Q'],
        introVi: 'Dùng chuỗi combo này để All-In hạ gục dứt điểm đối thủ trong một pha giao tranh kéo dài.',
        detailVi:
          'Ném trước (Q) Quả Cầu Ma Thuật để cấu máu và mở cơ hội All-In. Bật (W) Lửa Hồ Ly kết hợp lướt (R1) Phi Hồ áp sát để tung chuẩn xác (E) Hôn Gió. Đánh thường 2 nhịp (AA → AA) trong lúc địch bị mê hoặc. Tiếp tục lướt (R2) + đánh thường (AA), dùng (R3) chọn góc + đánh thường (AA), rồi kết liễu mục tiêu bằng cú (Q) tiếp theo ngay khi vừa hồi.',
      },
    ],
    tipsSections: [
      {
        indexLabel: '01 / ĐI ĐƯỜNG',
        titleVi: 'Đi Đường Khi Đối Đầu Ahri',
        bulletsVi: [
          'Khi (E) Hôn Gió của Ahri đang hồi chiêu, cô gần như không có công cụ tự vệ nào ngoại trừ phải xả Chiêu Cuối. Hãy chủ động ép giao tranh ngay thời điểm cô vừa ném trượt E.',
          'Đứng chếch bên ngoài đàn lính nhưng vẫn đủ gần nó: điều này ép Ahri phải chọn giữa việc dùng (Q) Quả Cầu Ma Thuật để đẩy lính hoặc cấu máu bạn, đồng thời giúp bạn dễ bước nấp sau lính để né (E) Hôn Gió.',
          'Ahri cực kỳ mong manh khi mất Chiêu Cuối — hãy khai thác tối đa khoảng thời gian hồi chiêu cuối khá lâu của cô ở giai đoạn đầu trận.',
        ],
      },
      {
        indexLabel: '02 / CHIẾN THUẬT',
        titleVi: 'Chiến Thuật Khắc Chế Ahri',
        bulletsVi: [
          'Chỉ cần bạn lên sớm Kháng Phép và né được (E) Hôn Gió, Ahri gần như không đủ sát thương để dồn chết bạn trong một combo.',
          'Ahri rất thích đảo đường ngay sau cấp 5 khi mở khóa (R) Phi Hồ. Hãy báo hiệu ngay lập tức cho đồng đội khi cô biến mất khỏi đường giữa và di chuyển theo hỗ trợ hoặc đẩy cao lính ép cô phải quay về thủ trụ.',
          'Vì Ahri rất yếu khi không có Chiêu Cuối, hãy tìm cách dụ cô xả R trước rồi gọi Rừng lên gank kết liễu. Giữ thế lính gần phía trụ nhà bạn sẽ giúp đồng đội đi rừng dễ tiếp cận hơn nhiều.',
        ],
      },
      {
        indexLabel: '03 / MỐC BÙNG NỔ SỨC MẠNH',
        titleVi: 'Mốc Bùng Nổ Sức Mạnh Của Ahri',
        bulletsVi: [
          'Giai đoạn đầu trận trước cấp 5, Ahri tương đối yếu — hãy chủ động cấu rỉa và trao đổi chiêu sớm để chiếm lợi thế đường ngay từ đầu.',
          'Từ cấp 5 trở đi, Ahri sở hữu khả năng truy đuổi và bắt lẻ cực mạnh nhờ Chiêu Cuối (R) Phi Hồ.',
          'Đừng cố ở lại đường khi thấp máu vì cô rất dễ lướt vào dứt điểm và tạo thế lăn cầu tuyết. Ngay khi Ahri hoàn thành món trang bị lớn đầu tiên, lượng sát thương và tốc độ đẩy đường của cô tăng vọt — cần tôn trọng ngưỡng dồn sát thương All-In của cô.',
        ],
      },
    ],
    strengthsVi: [
      'Nội tại Hút Hồn mang lại khả năng hồi phục bền bỉ ngay trên đường, giúp Ahri trụ vững ngay cả ở những kèo đấu khó chịu nhất.',
      'Nhờ (E) Hôn Gió kết hợp với (R) Phi Hồ, Ahri có khả năng bắt lẻ mục tiêu sai vị trí cực kỳ nguy hiểm xuyên suốt từ đầu đến cuối trận để mở rộng chênh lệch vàng.',
      'Độ cơ động trong giao tranh tổng rất đáng gờm: Chiêu Cuối cho phép cô bọc sườn đội hình địch, hạ gục chủ lực rồi lướt thoát ra an toàn trước khi đối phương kịp giữ chân.',
    ],
    weaknessesVi: [
      'Rất dễ bị hạ gục khi (R) Phi Hồ đang hồi chiêu — cần chơi lùi an toàn và tránh lao lên mở pha mạo hiểm trong lúc chưa có Chiêu Cuối.',
      'Sở hữu nhiều kỹ năng định hướng khiến Ahri đòi hỏi độ chính xác cao hơn nhiều pháp sư khác; đặc biệt đường đạn (E) Hôn Gió khá hẹp nên dễ bị né nếu tung vội.',
      'Khá chật vật khi gặp đội hình nhiều khống chế cứng (CC): dù có độ cơ động để né chiêu, Ahri vẫn bị hạn chế góc lướt và thường phải đợi đối phương xả hết khống chế mới dám dùng (R) Phi Hồ lao vào.',
    ],
    patchSectionsByVersion: {
      '7.3': [
        {
          headingVi: 'Chỉ số cơ bản',
          linesVi: [
            'Sát thương chí mạng: 175% → 200%.',
            'Giới hạn tốc độ đánh: 2.5 → 3 đòn/giây.',
            'Hệ số tốc độ đánh (AS Ratio): 0.625.',
            'Tốc độ đánh cơ bản: 0.625.',
            'Tốc độ đánh cộng thêm cơ bản: 0.2.',
            'Tốc độ đánh mỗi cấp: 0.02.',
          ],
        },
      ],
      '7.0C': [
        {
          headingVi: '(W) Lửa Hồ Ly',
          linesVi: [
            'Tối ưu cơ chế chọn mục tiêu của (W) Lửa Hồ Ly: sau khi đánh dấu kẻ địch bằng đòn đánh thường hoặc (E) Hôn Gió, các ngọn lửa hồ ly sẽ tập trung chuẩn xác hơn và ít bị tản sang mục tiêu khác.',
          ],
        },
        {
          headingVi: '(E) Hôn Gió',
          linesVi: [
            'Tối ưu thao tác thi triển của (E) Hôn Gió, giúp Ahri thực hiện chuỗi combo Hôn Gió + Tốc Biến (E – Flash) mượt mà và tạo nhiều pha đột biến hơn.',
          ],
        },
      ],
      '6.1D': [
        {
          headingVi: 'Chỉ số cơ bản',
          linesVi: ['Máu cơ bản: 600 → 630.'],
        },
        {
          headingVi: '(Q) Quả Cầu Ma Thuật',
          linesVi: [
            'Sát thương lượt phóng đi: 40/75/110/145 + 40% SMPT → 40/75/110/145 + 45% SMPT.',
            'Sát thương chuẩn lượt thu về: 40/75/110/145 + 40% SMPT → 40/75/110/145 + 45% SMPT.',
          ],
        },
        {
          headingVi: '(W) Lửa Hồ Ly',
          linesVi: [
            '[Mới] Tạm thời tăng tầm tìm kiếm mục tiêu của Lửa Hồ Ly khi đòn đánh thường hoặc Hôn Gió trúng tướng địch hoặc quái khủng.',
            '[Điều chỉnh] Lửa Hồ Ly sẽ phóng ra nhanh hơn khi đã khóa mục tiêu.',
          ],
        },
      ],
      '6.1': [
        {
          headingVi: 'Chỉ số cơ bản',
          linesVi: ['Tốc độ di chuyển: 345 → 355.'],
        },
      ],
      '6.0': [
        {
          headingVi: 'Chỉ số cơ bản',
          linesVi: [
            'Máu cơ bản: 530 → 600.',
            'Máu mỗi cấp: 105 → 120.',
            'Giáp cơ bản: 30 → 34.',
            'Giáp mỗi cấp: 3.9 → 4.5.',
            'Kháng phép cơ bản: 30 → 36 · Kháng phép mỗi cấp: 0.8 → 1.2.',
          ],
        },
      ],
      '5.2B': [
        {
          headingVi: '(Q) Quả Cầu Ma Thuật',
          linesVi: [
            'Sát thương phép lượt đi: 35/70/105/140 + 35% SMPT → 40/75/110/145 + 40% SMPT.',
            'Sát thương chuẩn lượt về: 35/70/105/140 + 35% SMPT → 40/75/110/145 + 40% SMPT.',
          ],
        },
        {
          headingVi: '(W) Lửa Hồ Ly',
          linesVi: [
            'Hồi chiêu: 9/8/7/6 giây → 8/7/6/5 giây.',
            'Sát thương: 40/75/110/145 + 30% SMPT → 45/80/115/150 + 35% SMPT.',
          ],
        },
      ],
      '4.4': [
        {
          headingVi: 'Chỉ số cơ bản',
          linesVi: ['Tốc độ di chuyển: 340 → 345.'],
        },
      ],
      '4.3C': [
        {
          headingVi: '(P) Hút Hồn',
          linesVi: [
            'Hồi máu khi tham gia hạ gục: 70/110/150/190 + 30% SMPT → 80/120/160/200 + 35% SMPT.',
          ],
        },
        {
          headingVi: '(W) Lửa Hồ Ly',
          linesVi: ['Tốc độ di chuyển cộng thêm: 40% → 45%.'],
        },
      ],
    },
  },
};
