import type { ChampionQuickGuide } from '../../../src/core/types/index.ts';

// Gói cẩm nang 30 giây biên soạn sâu 100% tiếng Việt cho các tướng phổ biến nhất;
// toàn bộ ~120+ tướng còn lại tự động được sinh khung chuẩn tiếng Việt đầy đủ 7 khối!
export const CURATED_QUICK_GUIDES_VI: Record<string, Partial<ChampionQuickGuide>> = {
  garen: {
    summaryVi: 'Đấu sĩ dễ làm quen nhất Đường Baron — trâu bò, tự hồi máu ngoài giao tranh và kết liễu mục tiêu thấp máu cực gắt bằng Chiêu cuối.',
    difficulty: 'easy',
    skills: [
      { slot: 'P', nameVi: 'Bền Bỉ', roleTagVi: 'Nội tại', plainSummaryVi: 'Rời giao tranh vài giây sẽ tự hồi máu rất nhanh để trụ đường không cần biến về.' },
      { slot: '1', nameVi: 'Đòn Quyết Định', roleTagVi: 'Cơ động', plainSummaryVi: 'Xóa làm chậm, tăng tốc chạy và bổ gây câm lặng khiến địch không kịp bấm chiêu.' },
      { slot: '2', nameVi: 'Lòng Dũng Cảm', roleTagVi: 'Phòng thủ', plainSummaryVi: 'Bật lên ngay lúc địch sắp tung combo để tạo khiên và giảm mạnh sát thương nhận vào.' },
      { slot: '3', nameVi: 'Phán Quyết', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Xoay kiếm liên tục gây sát thương diện rộng và trừ giáp kẻ địch đứng sát mép ngoài.' },
      { slot: 'R', nameVi: 'Công Lý Demacia', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Gọi thanh kiếm khổng lồ gây sát thương chuẩn — địch càng mất nhiều máu, chém càng dễ chết ngay.' },
    ],
    combos: [
      { titleVi: 'Combo trao đổi đi đường', stepsVi: ['Chiêu 1 (Tăng tốc + Câm lặng)', 'Chiêu 3 (Xoay kiếm)', 'Chiêu 2 khi địch đánh trả', 'Lùi về hồi máu'], noteVi: 'Đánh 1 nhịp xong rút ra để Nội tại tự hồi đầy máu rồi tiếp tục ép.' },
      { titleVi: 'Combo dồn chết chủ lực', stepsVi: ['Tốc Biến', 'Chiêu 1 (Câm lặng)', 'Chiêu 3', 'Thiêu Đốt', 'Chiêu cuối kết liễu'], noteVi: 'Nhờ câm lặng từ Chiêu 1, địch không thể Tốc Biến hay bấm Đồng Hồ Cát kịp.' },
    ],
    skillOrder: ['3', '1', '2'],
    spellIds: ['flash', 'ignite'],
    phasesVi: {
      early: ['Đánh đổi ngắn bằng Chiêu 1 + Chiêu 3 rồi lùi ra kích hoạt Nội tại hồi máu.', 'Tận dụng Chiêu 3 dọn lính nhanh khi cần về mua đồ hoặc hỗ trợ Sứ Giả.'],
      mid: ['Đẩy lẻ cánh tạo áp lực trụ vì Garen rất khó bị bắt chết khi có Chiêu 1 + Chiêu 2.', 'Bọc sườn lao thẳng vào Xạ thủ hoặc Pháp sư địch trong giao tranh mục tiêu.'],
      late: ['Đứng tuyến đầu hứng khống chế bằng Chiêu 2 rồi tìm góc kết liễu mục tiêu thấp máu bằng Chiêu cuối.', 'Không đuổi theo tướng quá cơ động một mình khi không có Tốc Biến.'],
    },
    commonMistakesVi: [
      'Bấm Chiêu cuối quá sớm khi địch vẫn còn trên 50% máu dẫn tới thiếu sát thương kết liễu.',
      'Quên bật Chiêu 2 trước lúc hứng combo dồn sát thương của địch.',
      'Chỉ mải xoay Chiêu 3 mà quên đánh thường + Chiêu 1 xóa làm chậm khi truy đuổi.',
    ],
  },
  ahri: {
    summaryVi: 'Pháp sư Đường Giữa siêu cơ động, dễ đánh dễ thích nghi — mạnh ở cấu rỉa an toàn, bắt lẻ bằng Hôn Gió và ra vào giao tranh 3 nhịp lướt.',
    difficulty: 'medium',
    skills: [
      { slot: 'P', nameVi: 'Hút Hồn', roleTagVi: 'Nội tại', plainSummaryVi: 'Hạ lính tích điểm hồi máu, tham gia hạ gục tướng địch hồi lượng máu rất lớn.' },
      { slot: '1', nameVi: 'Quả Cầu Ma Thuật', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Phóng cầu đi gây sát thương phép, kéo cầu về gây sát thương chuẩn xuyên kháng phép.' },
      { slot: '2', nameVi: 'Lửa Hồ Ly', roleTagVi: 'Cơ động', plainSummaryVi: 'Tăng tốc chạy thoáng chốc và bắn 3 ngọn lửa ưu tiên mục tiêu vừa bị đánh hoặc trúng Hôn Gió.' },
      { slot: '3', nameVi: 'Hôn Gió', roleTagVi: 'Khống chế', plainSummaryVi: 'Mê hoặc kẻ địch đầu tiên trúng chiêu khiến chúng tự đi chậm về phía bạn.' },
      { slot: 'R', nameVi: 'Phi Hồ', roleTagVi: 'Cơ động', plainSummaryVi: 'Lướt 3 lần cực cơ động — mỗi điểm hạ gục/hỗ trợ cho thêm 1 lần lướt mới.' },
    ],
    combos: [
      { titleVi: 'Combo cấu rỉa đi đường', stepsVi: ['Đánh thường', 'Chiêu 2 (Tăng tốc)', 'Chiêu 1 (Canh lượt về sát thương chuẩn)'], noteVi: 'Đứng hơi chếch để lượt cầu bay về trúng chuẩn vào người địch.' },
      { titleVi: 'Combo bắt lẻ dồn sát thương', stepsVi: ['Chiêu cuối (Lướt chọn góc)', 'Chiêu 3 (Hôn Gió)', 'Chiêu 1 + Chiêu 2', 'Thiêu Đốt', 'Chiêu cuối lướt né / truy đuổi'], noteVi: 'Có thể bấm Chiêu 3 rồi Tốc Biến ngay để địch không kịp phản xạ.' },
    ],
    skillOrder: ['1', '2', '3'],
    spellIds: ['flash', 'ignite'],
    phasesVi: {
      early: ['Dùng Chiêu 1 vừa ăn lính vừa cấu máu địch, giữ Chiêu 3 để phòng bị Rừng địch gank.', 'Đạt cấp 5 có Chiêu cuối hãy đẩy nhanh đợt lính rồi đảo xuống Đường Rồng tạo lợi thế.'],
      mid: ['Ẩn nấp ở bụi cỏ khu vực Rồng/Baron để rình Hôn Gió bắt lẻ chủ lực địch.', 'Luôn giữ ít nhất 1 nhịp lướt Chiêu cuối để rút lui an toàn.'],
      late: ['Đứng tuyến hai tìm góc Hôn Gió vào mục tiêu hớ hênh hoặc bảo kê Xạ thủ nhà khỏi Sát thủ địch.', 'Tận dụng hồi thêm nhịp lướt khi tham gia hạ gục để càn quét tàn cuộc.'],
    },
    commonMistakesVi: [
      'Tung bừa Chiêu 3 khi đi đường khiến bản thân không còn gì tự vệ nếu bị áp sát.',
      'Lướt thẳng mặt vào giữa 5 người địch ngay nhịp đầu tiên của Chiêu cuối.',
      'Ném Chiêu 1 xong chạy lệch sang ngang làm lượt cầu sát thương chuẩn bay trượt mục tiêu.',
    ],
  },
  malphite: {
    summaryVi: 'Vua mở giao tranh đơn giản mà hiệu quả bậc nhất Tốc Chiến — chơi Đỡ đòn khắc tinh đội hình STVL, hoặc bẻ build SMPT Đường Giữa sốc chết chủ lực trong 1 nút R.',
    difficulty: 'easy',
    skills: [
      { slot: 'P', nameVi: 'Giáp Hoa Cương', roleTagVi: 'Nội tại', plainSummaryVi: 'Tự tạo lớp lá chắn bằng 10% máu tối đa sau vài giây không nhận sát thương.' },
      { slot: '1', nameVi: 'Mảnh Vỡ Địa Chấn', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Ném đá không thể trượt, làm chậm địch và cướp tốc chạy về cho bản thân.' },
      { slot: '2', nameVi: 'Nắm Đấm Sấm Sét', roleTagVi: 'Phòng thủ', plainSummaryVi: 'Tăng rất nhiều giáp thụ động và cường hóa đòn đánh lan diện rộng.' },
      { slot: '3', nameVi: 'Dậm Đất', roleTagVi: 'Khống chế', plainSummaryVi: 'Đập đất gây sát thương theo Giáp/SMPT và giảm cực mạnh tốc độ đánh của địch.' },
      { slot: 'R', nameVi: 'Không Thể Cản Phá', roleTagVi: 'Khống chế', plainSummaryVi: 'Lao thẳng không thể cản phá, hất tung toàn bộ kẻ địch trong vùng ảnh hưởng.' },
    ],
    combos: [
      { titleVi: 'Combo cấu rỉa đi đường', stepsVi: ['Chờ Nội tại tạo khiên', 'Chiêu 1 cấu máu + cướp tốc chạy', 'Lùi về chờ hồi chiêu'], noteVi: 'Đánh cực kỳ khó chịu với các tướng tay ngắn không có hồi phục.' },
      { titleVi: 'Combo mở giao tranh chuẩn sách giáo khoa', stepsVi: ['Chiêu cuối (Hất tung 2+ người hoặc Xạ thủ địch)', 'Chiêu 3 (Giảm tốc đánh)', 'Chiêu 2 + Đánh thường', 'Chiêu 1 giữ chân'], noteVi: 'Chờ đồng minh đứng trong tầm theo sát thương rồi mới bấm Chiêu cuối.' },
    ],
    skillOrder: ['1', '3', '2'],
    spellIds: ['flash', 'ignite'],
    phasesVi: {
      early: ['Chơi an toàn trước cấp 5, dùng Chiêu 1 ăn lính xe hoặc cấu rỉa khi đủ năng lượng.', 'Hạn chế đánh kéo dài khi chưa có Chiêu cuối hoặc chưa lên món Giáp/SMPT đầu tiên.'],
      mid: ['Mỗi lần có Chiêu cuối là một lần ép giao tranh ở Rồng, Sứ Giả hoặc băng trụ bắt Xạ thủ.', 'Nếu địch nhiều Xạ thủ/Đấu sĩ đánh tay, ưu tiên Giáp Gai + Khiên Băng Randuin.'],
      late: ['Đừng bấm Chiêu cuối vào tướng Đỡ đòn địch — hãy nhắm thẳng Xạ thủ & Pháp sư đứng chụm nhau.', 'Giữ góc khuất tầm nhìn khiến đội hình địch luôn phải dè chừng không dám đứng gần nhau.'],
    },
    commonMistakesVi: [
      'Lao Chiêu cuối quá xa đồng minh khiến bản thân chết lẻ mà không ai theo kịp.',
      'Spam Chiêu 1 liên tục từ cấp 1 làm cạn sạch năng lượng trước khi kịp đạt cấp 5.',
      'Đánh Malphite SMPT nhưng lao vào mở giữa 5 người có Đồng Hồ Cát khiến hụt combo rồi bốc hơi.',
    ],
  },
  aatrox: {
    summaryVi: 'Đấu sĩ càn lướt cực mạnh Đường Baron — tung 3 nhát chém hất tung liên hoàn, càng đánh trúng nhiều tướng trong Chiêu cuối càng hút máu bất tử.',
    difficulty: 'medium',
    skills: [
      { slot: 'P', nameVi: 'Đường Kiếm Tuyệt Diệt', roleTagVi: 'Hồi phục', plainSummaryVi: 'Đòn đánh cường hóa định kỳ gây sát thương theo % máu tối đa và hồi máu cực nhiều.' },
      { slot: '1', nameVi: 'Quỷ Kiếm Darkin', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Chém 3 lần liên tiếp — trúng đúng vùng rìa đỏ sẽ hất tung và gây sát thương cực lớn.' },
      { slot: '2', nameVi: 'Xiềng Xích Địa Ngục', roleTagVi: 'Khống chế', plainSummaryVi: 'Bắn xích làm chậm; nếu địch không chạy thoát khỏi ô vuông sẽ bị kéo giật ngược lại.' },
      { slot: '3', nameVi: 'Bộ Pháp Hắc Ám', roleTagVi: 'Cơ động', plainSummaryVi: 'Lướt ngắn (dùng được ngay lúc đang giơ Chiêu 1 để chỉnh tâm vùng đỏ trúng địch).' },
      { slot: 'R', nameVi: 'Chiến Binh Tận Thế', roleTagVi: 'Hồi phục', plainSummaryVi: 'Hóa quỷ tăng cực mạnh SMCK, tốc chạy và hiệu quả hồi máu — hạ gục địch kéo dài thêm thời gian.' },
    ],
    combos: [
      { titleVi: 'Combo cấu máu an toàn', stepsVi: ['Chiêu 1 (Lần 1) + Chiêu 3 lướt lên', 'Chiêu 2 xích giữ chân', 'Chiêu 1 (Lần 2)', 'Chiêu 1 (Lần 3) khi địch bị kéo lại'], noteVi: 'Bí quyết chơi hay Aatrox là luôn ghép Chiêu 3 ngay lúc giơ kiếm Chiêu 1.' },
      { titleVi: 'Combo càn giao tranh tổng', stepsVi: ['Bật Chiêu cuối', 'Chiêu 1 + Chiêu 3 chém trúng nhiều người', 'Đánh thường kích Nội tại', 'Chiêu 1 lần 3 + Tốc Biến hất tung chủ lực'], noteVi: 'Hạ gục 1 mục tiêu sớm giúp kéo dài trạng thái hóa quỷ càn nát giao tranh.' },
    ],
    skillOrder: ['1', '3', '2'],
    spellIds: ['flash', 'ignite'],
    phasesVi: {
      early: ['Tập căn rìa đỏ Chiêu 1 lần 1 & 2 mỗi khi địch bước lên ăn lính.', 'Không đánh tay bo tầm quá sát ở cấp 1–2 khi chưa có Chiêu 3 chỉnh góc.'],
      mid: ['Đây là giai đoạn mạnh nhất của Aatrox — ép giao tranh Rồng và Sứ Giả liên tục khi có Chiêu cuối.', 'Cẩn thận khi địch bắt đầu lên Vết Thương Sâu; ưu tiên đánh trúng nhiều người cùng lúc.'],
      late: ['Đứng góc cánh lao vào cắt đội hình hoặc hất tung chủ lực địch bằng Q3 + Tốc Biến.', 'Chờ khống chế cứng của đối phương xả ra trước khi lao sâu.'],
    },
    commonMistakesVi: [
      'Bấm Chiêu 3 trước rồi mới bấm Chiêu 1 — làm địch dễ né rìa đỏ hơn nhiều so với bấm Q rồi mới E.',
      'Quên xen kẽ đòn đánh thường kích Nội tại để hút lại lượng máu khổng lồ.',
      'Bật Chiêu cuối quá sớm lúc còn cách giao tranh quá xa khiến hết thời gian hóa quỷ.',
    ],
  },
  leesin: {
    summaryVi: 'Thầy Tu Đi Rừng cơ động bậc nhất — làm chủ đầu trận bằng những pha gank bất ngờ và đá chủ lực địch về cho đồng đội bằng Chiêu cuối Nộ Long Cước.',
    difficulty: 'hard',
    skills: [
      { slot: 'P', nameVi: 'Loạn Đả', roleTagVi: 'Nội tại', plainSummaryVi: 'Sau mỗi kỹ năng, 2 đòn đánh thường tiếp theo cực nhanh và hồi lại Nội năng.' },
      { slot: '1', nameVi: 'Sóng Âm / Vô Ảnh Cước', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Bắn sóng âm đánh dấu rồi tái kích hoạt bay thẳng tới kết liễu mục tiêu thấp máu.' },
      { slot: '2', nameVi: 'Hộ Thể / Kiên Định', roleTagVi: 'Cơ động', plainSummaryVi: 'Lướt tự do qua tường (không cần mắt như bản PC!), tạo lá chắn và nhận hút máu.' },
      { slot: '3', nameVi: 'Địa Chấn / Dư Chấn', roleTagVi: 'Khống chế', plainSummaryVi: 'Đập đất lộ diện tàng hình rồi tái kích hoạt làm chậm nặng kẻ địch xung quanh.' },
      { slot: 'R', nameVi: 'Nộ Long Cước', roleTagVi: 'Khống chế', plainSummaryVi: 'Đá văng 1 tướng địch cực mạnh — va vào tướng địch khác sẽ hất tung cả dây chuyền.' },
    ],
    combos: [
      { titleVi: 'Combo gank chuẩn dễ làm quen', stepsVi: ['Chiêu 2 lướt áp sát làm chậm bằng Chiêu 3', 'Đánh thường 2 nhịp', 'Chiêu 1 bắn cận mặt cho chắc trúng', 'Chiêu 1 lần 2 kết liễu'], noteVi: 'Đừng vội bắn Chiêu 1 từ xa dễ trượt — cứ lướt Chiêu 2 tới sát rồi hãy bắn.' },
      { titleVi: 'Combo đá chủ lực về (InSec)', stepsVi: ['Chiêu 1 trúng địch + bay tới', 'Chiêu 2 lướt vòng ra sau lưng địch', 'Chiêu cuối đá ngược về phía đồng đội'], noteVi: 'Đơn giản hơn nữa: bấm Chiêu cuối rồi Tốc Biến ra sau lưng địch ngay lập tức (R → Flash).' },
    ],
    skillOrder: ['1', '2', '3'],
    spellIds: ['flash', 'smite'],
    phasesVi: {
      early: ['Tận dụng tốc độ dọn rừng nhanh và sự cơ động ở cấp 3–5 để gank liên tục tạo lợi thế sớm.', 'Luôn xen kẽ 2 đòn đánh thường sau mỗi chiêu để không bao giờ cạn Nội năng.'],
      mid: ['Kiểm soát chặt Sứ Giả & Rồng; tận dụng lướt tường Chiêu 2 cướp rừng và bắt lẻ người đi đường đơn.', 'Chuyển dần sang 1–2 món bán chống chịu (Vũ Điệu Tử Thần / Móng Vuốt Sterak) để không bị sốc chết.'],
      late: ['Đừng đứng đánh tay đôi với Xạ thủ/Đỡ đòn — nhiệm vụ chính là đá chủ lực địch về hoặc đá sát thủ địch ra xa Xạ thủ nhà.', 'Canh combo Q2 + Trừng Phạt để ăn chắc Baron/Rồng.'],
    },
    commonMistakesVi: [
      'Bấm liên tiếp 2 lần Chiêu 1 bay thẳng vào giữa 5 người địch dù đồng đội không kịp theo.',
      'Xả liên tục hết chiêu không đánh xen kẽ 2 đòn thường làm tụt sạch Nội năng.',
      'Đá kẻ địch chạy thoát về phía trụ địch thay vì đá về hướng đồng đội.',
    ],
  },
  jinx: {
    summaryVi: 'Xạ thủ gánh đội cuối trận cực mạnh — chỉ cần 1 mạng hạ gục hoặc 1 cái trụ nổ là kích hoạt Nội tại tăng tốc bắn điên cuồng càn quét cả bản đồ.',
    difficulty: 'easy',
    skills: [
      { slot: 'P', nameVi: 'Hưng Phấn!', roleTagVi: 'Nội tại', plainSummaryVi: 'Tham gia hạ gục tướng hoặc phá trụ giúp tăng cực mạnh tốc chạy và tốc đánh trong vài giây.' },
      { slot: '1', nameVi: 'Tráo Hàng!', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Đổi giữa Súng Tiểu Liên (bắn nhanh tay đôi/ăn lính) và Súng Phóng Lựu (bắn xa nổ lan giao tranh).' },
      { slot: '2', nameVi: 'Giật Bắn!', roleTagVi: 'Khống chế', plainSummaryVi: 'Bắn tia điện tầm xa làm chậm nặng kẻ địch đầu tiên trúng phải.' },
      { slot: '3', nameVi: 'Lựu Đạn Ma Hỏa!', roleTagVi: 'Khống chế', plainSummaryVi: 'Ném 3 cái bẫy trói chân — cực tốt để chặn đường sát thủ lao vào hoặc bồi thêm sau khống chế đồng minh.' },
      { slot: 'R', nameVi: 'Tên Lửa Đạn Đạo Siêu Khủng Khiếp!', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Bắn tên lửa xuyên toàn bản đồ, bay càng xa sát thương càng to và kết liễu mục tiêu thấp máu.' },
    ],
    combos: [
      { titleVi: 'Combo cấu máu đi đường', stepsVi: ['Bật Súng Phóng Lựu (Chiêu 1) bắn 1–2 phát tầm xa', 'Đổi về Súng Tiểu Liên ăn lính giữ năng lượng'], noteVi: 'Bắn tên lửa khi địch lên ăn lính để cấu máu miễn phí.' },
      { titleVi: 'Combo tự vệ & giao tranh tổng', stepsVi: ['Đặt Chiêu 3 ngay dưới chân mình khi địch lao tới', 'Chiêu 2 làm chậm', 'Bắn Súng Phóng Lựu giữ tầm xa tối đa', 'Chiêu cuối kết liễu khi địch rút chạy'], noteVi: 'Đợi có 1 điểm hạ gục kích Nội tại rồi mới dâng lên truy đuổi.' },
    ],
    skillOrder: ['1', '2', '3'],
    spellIds: ['flash', 'barrier'],
    phasesVi: {
      early: ['Ưu tiên ăn lính an toàn lên sớm mốc 2 món chí mạng; không đánh mạo hiểm khi Hỗ trợ chưa sẵn sàng.', 'Dùng Chiêu 3 đặt nối ngay sau pha khống chế của Hỗ trợ để trói chết mục tiêu.'],
      mid: ['Xoay lên Đường Giữa ăn lính an toàn và bắn phá trụ siêu nhanh bằng Súng Tiểu Liên.', 'Quan sát bản đồ nhỏ tìm góc bắn Chiêu cuối hỗ trợ kết liễu các đường khác.'],
      late: ['Đứng sau lưng tuyến đầu, bắn Súng Phóng Lựu vào mục tiêu gần nhất trong tầm an toàn.', 'Chỉ cần 1 mạng nổ Nội tại Hưng Phấn là bạn có thể bắn nát toàn bộ đội hình địch.'],
    },
    commonMistakesVi: [
      'Để quên Súng Phóng Lựu bắn lính liên tục làm cạn sạch năng lượng sớm.',
      'Bước lên quá gần tuyến đầu đối phương khi không có chiêu lướt chạy trốn.',
      'Ném Chiêu 3 bừa bãi khiến không còn bẫy tự vệ khi Sát thủ địch áp sát.',
    ],
  },
  lulu: {
    summaryVi: 'Hỗ trợ bảo kê số 1 cho Xạ thủ tốc đánh — biến sát thủ địch thành thú bông bất lực, buff tốc đánh + lá chắn và hóa khổng lồ cứu mạng trong tích tắc.',
    difficulty: 'easy',
    skills: [
      { slot: 'P', nameVi: 'Bạn Đồng Hành Pix', roleTagVi: 'Nội tại', plainSummaryVi: 'Chú tiên Pix bắn bồi thêm tia phép mỗi khi bạn (hoặc đồng minh được gắn Pix) đánh thường.' },
      { slot: '1', nameVi: 'Ngọn Thương Ánh Sáng', roleTagVi: 'Khống chế', plainSummaryVi: 'Bắn 2 tia làm chậm cực mạnh từ bản thân và vị trí của Pix.' },
      { slot: '2', nameVi: 'Biến Hóa', roleTagVi: 'Khống chế', plainSummaryVi: 'Đặt vòng phép: đồng minh chạm vào được tăng mạnh tốc chạy & tốc đánh; địch chạm vào bị hóa thú không thể đánh hay tung chiêu!' },
      { slot: '3', nameVi: 'Giúp Nào Pix!', roleTagVi: 'Hỗ trợ', plainSummaryVi: 'Tạo lá chắn dày cho đồng minh (ưu tiên Xạ thủ) hoặc gắn lên địch gây sát thương.' },
      { slot: 'R', nameVi: 'Khổng Lồ Hóa', roleTagVi: 'Hỗ trợ', plainSummaryVi: 'Phóng to đồng minh, cộng ngay lượng máu cực lớn, hất tung toàn bộ kẻ địch xung quanh và làm chậm chúng.' },
    ],
    combos: [
      { titleVi: 'Combo bảo kê Xạ thủ bắn cháy máy', stepsVi: ['Chiêu 3 (Tạo lá chắn lên Xạ thủ)', 'Chiêu 2 (Đặt dưới chân Xạ thủ buff tốc đánh)', 'Chiêu 1 làm chậm địch'], noteVi: 'Giữ khoảng cách phía sau Xạ thủ để luôn kịp cứu.' },
      { titleVi: 'Combo cắt nát Sát thủ lao vào', stepsVi: ['Đặt Chiêu 2 ngay dưới chân Xạ thủ để biến Sát thủ địch thành thú bông', 'Chiêu cuối hóa khổng lồ hất tung địch', 'Chiêu 3 tạo lá chắn + Kiệt Sức'], noteVi: 'Một cú hóa thú + Chiêu cuối đúng lúc đủ làm Sát thủ địch hoàn toàn vô dụng.' },
    ],
    skillOrder: ['3', '2', '1'],
    spellIds: ['flash', 'exhaust'],
    phasesVi: {
      early: ['Cấu rỉa kẻ địch bằng đòn đánh thường + Chiêu 1 khi chúng bước lên ăn lính.', 'Che chắn cho Xạ thủ bằng Chiêu 3 mỗi khi 2 bên trao đổi sát thương.'],
      mid: ['Luôn đi dính sát Xạ thủ hoặc chủ lực xanh nhất đội — tuyệt đối không đi cắm mắt sâu một mình.', 'Ưu tiên Lư Hương Sôi Sục / Vọng Âm Hòa Điệu để khuếch đại sức mạnh chủ lực.'],
      late: ['Giữ chặt Chiêu 2 và Chiêu cuối để chống những tướng lao vào như Lee Sin, Zed, Malphite, Yone.', 'Có thể dùng Chiêu cuối lên Đấu sĩ mở giao tranh của đội mình để hất tung nhiều người.'],
    },
    commonMistakesVi: [
      'Dùng Chiêu 2 bừa bãi để chạy nhanh khiến không còn hóa thú lúc Sát thủ địch lao vào Xạ thủ.',
      'Chờ Xạ thủ gần chết hẳn mới bấm Chiêu cuối — hãy bấm sớm lúc địch vừa áp sát để hất tung ngắt combo địch.',
      'Đứng lên quá cao như tướng chống chịu dẫn tới bị bắt chết đầu tiên trong giao tranh.',
    ],
  },
  yasuo: {
    summaryVi: 'Kiếm khách cơ động bậc nhất với Tường Gió chặn đứng mọi chiêu bay — yếu trước khống chế cứng nhưng cực kỳ bùng nổ khi đạt 2 món chí mạng.',
    difficulty: 'hard',
    skills: [
      { slot: 'P', nameVi: 'Đạo Của Lãng Khách', roleTagVi: 'Nội tại', plainSummaryVi: 'Nhân đôi tỉ lệ chí mạng từ trang bị và tự tích lớp lá chắn khi di chuyển.' },
      { slot: '1', nameVi: 'Bão Kiếm', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Đâm kiếm nhanh — trúng 2 lần sẽ tích Lốc Xoáy hất tung kẻ địch ở lần thứ 3.' },
      { slot: '2', nameVi: 'Tường Gió', roleTagVi: 'Phòng thủ', plainSummaryVi: 'Dựng bức tường chặn đứng hoàn toàn đạn bay và kỹ năng định hướng của địch trong vài giây.' },
      { slot: '3', nameVi: 'Quét Kiếm', roleTagVi: 'Cơ động', plainSummaryVi: 'Lướt xuyên qua lính hoặc tướng địch — ghép cùng Chiêu 1 tạo vòng chém xoay tròn.' },
      { slot: 'R', nameVi: 'Trăn Trối', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Dịch chuyển tới kẻ địch đang bị hất tung, giữ chúng trên không và nhận xuyên giáp lớn sau đó.' },
    ],
    combos: [
      { titleVi: 'Combo trao đổi lướt lính chuẩn', stepsVi: ['Lướt Chiêu 3 qua lính áp sát', 'Chiêu 1 + Đánh thường', 'Lướt Chiêu 3 qua lính khác rút về an toàn'], noteVi: 'Luôn chừa lại 1 con lính phía sau làm đường rút lui.' },
      { titleVi: 'Combo giao tranh hất tung chắc trúng', stepsVi: ['Tích sẵn Lốc (Chiêu 1 lần 3)', 'Chiêu 3 + Chiêu 1 xoay tròn hất tung ngay sát mặt', 'Đánh thường 1 nhịp', 'Chiêu cuối Trăn Trối'], noteVi: 'Nếu đồng minh có hất tung (Malphite, Gragas, Nautilus) hãy chờ họ mở trước.' },
    ],
    skillOrder: ['1', '3', '2'],
    spellIds: ['flash', 'ignite'],
    phasesVi: {
      early: ['Đợi có lá chắn Nội tại mới bước lên trao đổi ngắn qua đợt lính.', 'Giữ Chiêu 2 Tường Gió để chặn đúng kỹ năng khống chế hoặc sát thương chính của đối thủ.'],
      mid: ['Hoàn thành 2 món chí mạng là đạt 100% chí mạng — sức mạnh bùng nổ cực lớn ở giao tranh nhỏ.', 'Cắm mắt sâu khi đẩy đường vì Yasuo rất dễ bị Rừng địch hỏi thăm khi không còn lính lướt về.'],
      late: ['Đừng tự lao đầu vào mở giao tranh trước 5 người; hãy chờ đồng minh hất tung hoặc địch xả hết khống chế.', 'Dựng Tường Gió chia cắt Xạ thủ/Pháp sư địch khỏi giao tranh tổng.'],
    },
    commonMistakesVi: [
      'Thấy ai bị hất tung là bấm Chiêu cuối ngay lập tức kể cả khi địch đang đứng trong trụ cùng 4 người khác.',
      'Lướt hết sạch lính địch khiến bản thân bị kẹt lại không còn đường rút về.',
      'Quên lên Khăn Giải Thuật hoặc đồ chống sốc khi đội địch có nhiều khống chế cứng.',
    ],
  },
  orianna: {
    summaryVi: 'Pháp sư kiểm soát Đường Giữa toàn diện — cấu rỉa tầm xa bằng Quả Cầu, tạo khiên cứu đồng minh và lật kèo cả trận đấu bằng một cú Chiêu cuối hút 3–5 người.',
    difficulty: 'medium',
    skills: [
      { slot: 'P', nameVi: 'Lên Dây Cót', roleTagVi: 'Nội tại', plainSummaryVi: 'Đòn đánh thường gây thêm sát thương phép, càng đánh liên tiếp vào 1 mục tiêu càng đau.' },
      { slot: '1', nameVi: 'Lệnh: Tấn Công', roleTagVi: 'Sát thương chính', plainSummaryVi: 'Điều khiển Quả Cầu bay tới vị trí chỉ định gây sát thương và soi tầm nhìn bụi cỏ.' },
      { slot: '2', nameVi: 'Lệnh: Phát Sóng', roleTagVi: 'Khống chế', plainSummaryVi: 'Phát nổ quanh Quả Cầu — gây sát thương, làm chậm địch và tăng tốc chạy cho đồng minh.' },
      { slot: '3', nameVi: 'Lệnh: Bảo Vệ', roleTagVi: 'Hỗ trợ', plainSummaryVi: 'Gắn Quả Cầu lên bản thân hoặc đồng minh tạo lá chắn kèm tăng Giáp & Kháng phép.' },
      { slot: 'R', nameVi: 'Lệnh: Sóng Âm', roleTagVi: 'Khống chế', plainSummaryVi: 'Hút mạnh toàn bộ kẻ địch quanh Quả Cầu vào giữa và hất tung gây sát thương phép cực lớn.' },
    ],
    combos: [
      { titleVi: 'Combo cấu rỉa đi đường', stepsVi: ['Chiêu 1 đẩy cầu trúng địch', 'Chiêu 2 kích nổ + làm chậm', 'Đánh thường 1–2 phát rồi lùi'], noteVi: 'Có thể để sẵn cầu gần đợt lính địch để thu ngắn quãng đường bay.' },
      { titleVi: 'Combo "Gửi cầu" giao tranh tổng', stepsVi: ['Chiêu 3 gắn cầu lên tướng mở giao tranh (Malphite/Lee Sin/Jarvan)', 'Đợi đồng minh lao vào giữa đội địch', 'Chiêu cuối hút cả đội', 'Chiêu 2 nổ dồn sát thương'], noteVi: 'Đây là combo dễ trúng và tạo đột biến khủng khiếp nhất của Orianna.' },
    ],
    skillOrder: ['1', '2', '3'],
    spellIds: ['flash', 'barrier'],
    phasesVi: {
      early: ['Tận dụng đòn đánh thường Nội tại và Chiêu 1 ép góc lính ngay từ cấp 1.', 'Luôn dùng Chiêu 1 thả cầu kiểm tra bụi sông thay vì tự bước mặt vào cắm mắt.'],
      mid: ['Giữ cầu ở những lối hẹp quanh hang Rồng/Baron khiến địch không dám bước qua.', 'Hoàn thành mốc 2 trang bị SMPT để mỗi cú Q+W lấy nửa cây máu chủ lực địch.'],
      late: ['Đứng cực kỳ an toàn ở tuyến sau, gắn cầu Chiêu 3 lên tuyến đầu hoặc bảo vệ Xạ thủ nhà.', 'Kiên nhẫn giữ Chiêu cuối chờ 2+ mục tiêu quan trọng đứng gần cầu hãy bấm.'],
    },
    commonMistakesVi: [
      'Để quên vị trí Quả Cầu quá xa dẫn tới bấm Chiêu cuối bị giật về ngay người mình và hụt hoàn toàn.',
      'Quên dùng Chiêu 1 soi bụi trước khi đi qua khu vực tối ở rừng.',
      'Bước lên quá gần để đánh thường ở cuối trận và bị sát thủ địch bắt lẻ.',
    ],
  },
  norra: {
    summaryVi: 'Pháp sư / Hỗ trợ độc quyền Tốc Chiến cực kỳ khó chịu — mở cổng dịch chuyển tạo áp lực khắp bản đồ, kiểm soát không gian và cấu rỉa tầm xa linh hoạt.',
    difficulty: 'medium',
    bestLanes: ['mid', 'support'],
    combos: [
      { titleVi: 'Combo cấu rỉa kiểm soát đường', stepsVi: ['Chiêu 1 cấu máu tầm xa', 'Chiêu 2 đặt bẫy/khống chế không gian', 'Đánh thường rồi giữ khoảng cách'], noteVi: 'Tận dụng sải tay dài ép địch khó đứng ăn lính thoải mái.' },
      { titleVi: 'Combo mở góc giao tranh bất ngờ', stepsVi: ['Chiêu 3 chọn vị trí thuận lợi', 'Chiêu cuối tạo đột biến giao tranh', 'Chiêu 2 + Chiêu 1 xả sát thương'], noteVi: 'Luôn thông báo cho đồng minh sẵn sàng theo nhịp trước khi mở góc.' },
    ],
    skillOrder: ['1', '2', '3'],
    spellIds: ['flash', 'ignite'],
    phasesVi: {
      early: ['Cấu rỉa tầm xa ổn định, giữ tầm nhìn sông và tránh bị áp sát bất ngờ.', 'Tận dụng độ linh hoạt để hỗ trợ Rừng ăn Cua Kỳ Cục sớm.'],
      mid: ['Kiểm soát khu vực mục tiêu lớn bằng các kỹ năng khống chế vùng.', 'Phối hợp đảo đường cùng Rừng tạo thế hơn người ở 2 cánh.'],
      late: ['Giữ vị trí tuyến sau an toàn, ưu tiên chia cắt đội hình địch và bảo vệ chủ lực.', 'Chờ sát thủ địch lộ mặt trước khi tiến lên tung combo.'],
    },
    commonMistakesVi: [
      'Đứng quá cao không có tầm nhìn khiến bị bắt lẻ trước khi kịp tung bộ chiêu kiểm soát.',
      'Dùng hết kỹ năng phòng thủ chỉ để dọn lính rồi mất khả năng tự vệ.',
      'Mở góc đánh quá xa khiến đồng minh không kịp phối hợp theo sau.',
    ],
  },
};
