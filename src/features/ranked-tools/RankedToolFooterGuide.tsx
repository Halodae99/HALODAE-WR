import React from 'react';

export type RankedFooterToolId =
  | 'meta'
  | 'meta-trends'
  | 'meta-shift'
  | 'matchup-prediction'
  | 'analytics'
  | 'statistics'
  | 'top-meta'
  | 'timing-map';

interface FooterGuideSpec {
  eyebrow: string;
  title: string;
  subtitle: string;
  steps: Array<{ num: string; tag: string; heading: string; body: string }>;
  deepTitle: string;
  paragraphs: Array<{ q?: string; a: string }>;
}

const GUIDES: Record<RankedFooterToolId, FooterGuideSpec> = {
  meta: {
    eyebrow: 'HƯỚNG DẪN ĐỌC / BẢNG XẾP HẠNG META',
    title: 'Cách sử dụng Bảng Xếp Hạng Tốc Chiến',
    subtitle: 'Chọn bậc rank và vị trí đường để lọc nhóm tướng S+ / S / A / B mạnh nhất bản vá hiện tại.',
    steps: [
      { num: '01', tag: 'BẬC RANK', heading: 'Chọn đúng bậc rank của bạn', body: 'Kim Cương, Cao Thủ, Đại Cao Thủ, Thách Đấu và Tối Cao có mẫu trận và độ ưu tiên tướng khác nhau.' },
      { num: '02', tag: 'VỊ TRÍ', heading: 'Lọc theo đường muốn leo', body: 'Dùng Tất Cả Đường để xem tổng quan bậc mạnh nhất của từng tướng, hoặc lọc riêng Baron, Rừng, Giữa, Rồng, Hỗ Trợ.' },
      { num: '03', tag: 'CHỈ SỐ', heading: 'Đọc toàn cảnh, không nhìn 1 số', body: 'Kết hợp Bậc Tier, Tỉ lệ thắng, Tỉ lệ chọn và Tỉ lệ cấm để phân biệt tướng mạnh toàn diện với tướng kén tay.' },
      { num: '04', tag: 'HƯỚNG DẪN', heading: 'Mở trang hướng dẫn chi tiết', body: 'Bấm trực tiếp vào ảnh tướng để xem trang bị, bảng ngọc, combo, khắc chế và mẹo đi đường chuẩn bản vá.' },
    ],
    deepTitle: 'Cách phân bậc S+, S, A, B hoạt động',
    paragraphs: [
      { q: 'Điểm sức mạnh tướng được tính thế nào?', a: 'Bậc xếp hạng tổng hợp Tỉ lệ thắng làm trọng tâm cùng Tỉ lệ chọn, áp lực cấm và xu hướng gần nhất theo từng đường và bậc rank.' },
      { q: 'Bậc cao hơn có đảm bảo thắng trận không?', a: 'Bậc Tier là điểm khởi đầu để chọn tướng hợp meta, nhưng kèo đi đường, đội hình 5v5 và độ thông thạo tướng của bạn mới quyết định thắng thua.' },
    ],
  },
  'meta-trends': {
    eyebrow: 'HƯỚNG DẪN ĐỌC / XU HƯỚNG META',
    title: 'Cách đọc biểu đồ Xu Hướng Meta',
    subtitle: 'So sánh lịch sử ngày thật (30 / 60 / 90 ngày) của tối đa 6 tướng bất kỳ trên mọi đường.',
    steps: [
      { num: '01', tag: 'CHỈ SỐ', heading: 'Thắng, Chọn và Cấm', body: 'Chuyển nhanh giữa Tỉ lệ thắng, Tỉ lệ chọn và Tỉ lệ cấm để nhận diện tướng đang tăng sức mạnh hoặc bị cấm nhiều.' },
      { num: '02', tag: 'CHẾ ĐỘ', heading: 'Biến Động (pp) hay Giá Trị (%)', body: 'Chế độ Biến Động lấy mốc ngày đầu tiên làm 0.00 để so tốc độ tăng/giảm; Giá Trị hiển thị phần trăm thực tế.' },
      { num: '03', tag: 'KỲ HẠN', heading: 'Chọn 30, 60 hoặc 90 ngày', body: 'Xem đường đứt dọc đánh dấu các bản vá Patch để biết đợt tăng/giảm sức mạnh tác động ra sao.' },
      { num: '04', tag: 'SO SÁNH', heading: 'Thêm tối đa 6 tướng mọi đường', body: 'Gõ tên bất kỳ tướng nào vào ô Tìm tướng để thêm lên cùng biểu đồ, hoặc bấm dấu × để gỡ bớt.' },
    ],
    deepTitle: 'Ý nghĩa 3 bảng Top 10 biến động mạnh nhất',
    paragraphs: [
      { q: 'Tại sao Tỉ lệ chọn tăng lại quan trọng?', a: 'Khi Tỉ lệ chọn tăng mạnh sau bản vá mà Tỉ lệ thắng vẫn giữ trên 50%, đó thường là dấu hiệu tướng đang trở thành lựa chọn hàng đầu meta.' },
    ],
  },
  'meta-shift': {
    eyebrow: 'HƯỚNG DẪN ĐỌC / BIẾN ĐỘNG BẬC',
    title: 'Cách theo dõi Biến Động Bậc Meta',
    subtitle: 'Đối chiếu trực tiếp sự lên/xuống bậc S+, S, A, B và số hạng thay đổi giữa 2 mốc thời gian.',
    steps: [
      { num: '01', tag: 'SO SÁNH', heading: 'Đối chiếu 2 mốc lịch sử thật', body: 'So sánh bản ghi mới nhất với mốc 7 ngày trước đó để phát hiện tướng đột biến sau bản vá.' },
      { num: '02', tag: 'RANK & ĐƯỜNG', heading: 'Giữ đồng nhất bối cảnh', body: 'Luôn so sánh trong cùng 1 bậc rank và vị trí đường vì 1 tướng có thể tăng mạnh ở Rừng nhưng ổn định ở Baron.' },
      { num: '03', tag: 'BIẾN ĐỘNG', heading: 'Phân biệt Tăng, Giảm và Ổn Định', body: 'Tăng/Giảm thể hiện thay đổi bậc Tier; số hạng (▲/▼ Hạng) thể hiện vị trí tương đối ngay cả khi bậc giữ nguyên.' },
      { num: '04', tag: 'HÀNH ĐỘNG', heading: 'Kiểm tra nguyên nhân tại trang tướng', body: 'Bấm vào tướng đang thăng hạng mạnh để xem ghi chú bản vá và lối lên đồ mới nhất.' },
    ],
    deepTitle: 'Mới Xuất Hiện và Rời Bảng nghĩa là gì?',
    paragraphs: [
      { a: 'Hai chỉ số này phản ánh các tướng vừa đủ lượng mẫu dữ liệu xếp hạng trong kỳ mới hoặc tạm thiếu mẫu ở đường đó — không đồng nghĩa với việc tướng vừa ra mắt hay bị xóa.' },
    ],
  },
  'matchup-prediction': {
    eyebrow: 'HƯỚNG DẪN ĐỌC / DỰ ĐOÁN KÈO 5V5',
    title: 'Cách phân tích đội hình 5v5 & Draft',
    subtitle: 'Mô hình chấm điểm so sánh 2 đội hình theo thang 140 điểm chuẩn WR-Meta (miễn phí không giới hạn).',
    steps: [
      { num: '01', tag: 'CHỌN ĐỘI', heading: 'Chọn tối đa 5 tướng mỗi đội', body: 'Bấm chọn từng tướng trong kho 144 tướng cho Đội Xanh và Đội Đỏ, có thể lọc theo đường hoặc tìm nhanh.' },
      { num: '02', tag: 'BẬC RANK', heading: 'Chọn bậc rank phù hợp', body: 'Điểm sức mạnh bậc Meta được lấy riêng theo từng bậc rank từ Kim Cương đến Tối Cao.' },
      { num: '03', tag: '5 TRỤ CỘT', heading: 'Đọc đủ 5 yếu tố chấm điểm', body: 'Mô hình tách bạch: Sức mạnh bậc (56đ), Độ phủ vai trò (36đ), Khắc chế (20đ), Cộng hưởng (18đ), Đặc điểm đội hình (10đ).' },
      { num: '04', tag: 'QUYẾT ĐỊNH', heading: 'Hiểu đúng điểm ưu thế Draft', body: 'Điểm cao hơn cho thấy lợi thế trên giấy về đội hình — hãy kết hợp kỹ năng đi đường và kiểm soát mục tiêu trong trận.' },
    ],
    deepTitle: 'Cách tính thang điểm 140 chuẩn WR-Meta',
    paragraphs: [
      { a: 'Tổng 140 điểm tối đa gồm 56 điểm Sức Mạnh Bậc Meta, 36 điểm Độ Phủ Vai Trò & Sát Thương, 20 điểm Lợi Thế Khắc Chế, 18 điểm Cộng Hưởng Đồng Minh và 10 điểm Đặc Điểm Đội Hình.' },
    ],
  },
  analytics: {
    eyebrow: 'HƯỚNG DẪN ĐỌC / PHÂN TÍCH & SO SÁNH',
    title: 'Cách so sánh đối đầu 1v1 hai tướng',
    subtitle: 'Đặt 2 tướng bất kỳ cạnh nhau với bậc rank và vị trí đường độc lập trên dữ liệu ngày thật UTC.',
    steps: [
      { num: '01', tag: 'CHỌN TƯỚNG', heading: 'Chọn Tướng A & Tướng B độc lập', body: 'Bạn có thể so 2 tướng cùng đường (VD: Aatrox vs Ambessa Baron) hoặc so cùng 1 tướng ở 2 bậc rank khác nhau.' },
      { num: '02', tag: 'KỲ LỊCH SỬ', heading: 'Chuyển 7 / 14 / 30 ngày thật', body: 'Biểu đồ vẽ trực tiếp từ dữ liệu ghi nhận hằng ngày, hiển thị rõ biến động thực tế từng ngày.' },
      { num: '03', tag: '6 CHỈ SỐ', heading: 'Đổi nhanh 6 tab biểu đồ', body: 'Theo dõi đủ Tỉ Lệ Thắng, Tỉ Lệ Chọn, Tỉ Lệ Cấm, Xu Hướng, Lịch Sử Bậc và Độ Biến Động.' },
      { num: '04', tag: 'ĐỘ BIẾN ĐỘNG', heading: 'Hiểu về tab Độ Biến Động', body: 'Độ biến động đo mức dao động tỉ lệ thắng qua từng ngày: càng thấp chứng tỏ tướng càng ổn định để leo rank dài hạn.' },
    ],
    deepTitle: 'Nguồn dữ liệu lịch sử hằng ngày',
    paragraphs: [
      { a: 'Mọi chấm tròn trên biểu đồ tương ứng với 1 bản ghi xếp hạng thực tế theo ngày UTC, không nội suy bịa số cho các ngày thiếu dữ liệu.' },
    ],
  },
  statistics: {
    eyebrow: 'HƯỚNG DẪN ĐỌC / BẢNG THỐNG KÊ',
    title: 'Cách đọc Bảng Thống Kê tướng Tốc Chiến',
    subtitle: 'So sánh đầy đủ 187 dòng tướng-đường theo đúng bậc rank và vị trí đường.',
    steps: [
      { num: '01', tag: 'BẬC RANK', heading: 'Chọn bậc rank cần tra cứu', body: 'Mỗi bậc rank có bảng thống kê riêng biệt giúp phản ánh đúng sức mạnh thực tế ở mức rank bạn đang đánh.' },
      { num: '02', tag: 'VỊ TRÍ', heading: 'Lọc theo 1 đường hoặc tất cả', body: 'Chế độ Tất Cả Đường tách riêng từng dòng cho tướng đi nhiều đường (VD: Sylas Rừng và Sylas Giữa).' },
      { num: '03', tag: 'SẮP XẾP', heading: 'Sắp xếp đa cột tức thì', body: 'Bấm vào tiêu đề cột Tỉ Lệ Thắng, Tỉ Lệ Chọn, Tỉ Lệ Cấm hoặc Xu Hướng để xếp hạng tăng/giảm.' },
      { num: '04', tag: 'HƯỚNG DẪN', heading: 'Mở nhanh hướng dẫn từng tướng', body: 'Bấm vào tên tướng để xem ngay bộ trang bị, ngọc, khắc chế và mẹo chơi tối ưu.' },
    ],
    deepTitle: 'Giải đáp nhanh về chỉ số thống kê',
    paragraphs: [
      { q: 'Tại sao 1 tướng xuất hiện nhiều lần trong bảng?', a: 'Khi một tướng có đủ lượng trận ở nhiều vị trí (như Baron và Rừng), mỗi đường sẽ được tính thống kê riêng để tránh gộp lệch chỉ số.' },
    ],
  },
  'top-meta': {
    eyebrow: 'HƯỚNG DẪN ĐỌC / TOP META',
    title: 'Cách chọn tướng leo rank ổn định nhất',
    subtitle: 'Phân tách rõ nhóm Best & Reliable (ổn định dài ngày) và Outsiders (điểm thấp / rủi ro cao).',
    steps: [
      { num: '01', tag: 'KỲ HẠN', heading: 'So sánh 7 ngày và 30 ngày', body: 'Cửa sổ 7 ngày phản ánh phong độ ngay sau bản vá; cửa sổ 30 ngày cho thấy độ bền vững dài hạn.' },
      { num: '02', tag: 'BẬC RANK', heading: 'Chọn đúng mức rank đang leo', body: 'Luôn đánh giá trong cùng 1 bậc rank để đảm bảo độ công bằng giữa các tướng.' },
      { num: '03', tag: 'VỊ TRÍ', heading: 'Lọc theo đường tủ của bạn', body: 'Đổi icon đường để cập nhật đồng thời cả danh sách Ổn Định Nhất lẫn Nhóm Rủi Ro.' },
      { num: '04', tag: 'CHỈ SỐ', heading: 'Đọc Điểm, VOL, Xu Hướng & Hiện Diện', body: 'Điểm càng cao + VOL (biến động) càng thấp + Hiện diện dày là lựa chọn leo rank an toàn nhất.' },
    ],
    deepTitle: 'Best & Reliable khác gì với Bảng Xếp Hạng hôm nay?',
    paragraphs: [
      { a: 'Bảng Xếp Hạng phản ánh bản ghi mới nhất, còn Top Meta tổng hợp phong độ xuyên suốt 7–30 ngày để loại bỏ các tướng chỉ đột biến nhất thời 1–2 ngày.' },
    ],
  },
  'timing-map': {
    eyebrow: 'HƯỚNG DẪN ĐỌC / BẢN ĐỒ MỤC TIÊU',
    title: 'Lên kế hoạch vòng rừng & kiểm soát mục tiêu',
    subtitle: 'Nắm chắc 12 mốc thời gian chuẩn Rift Guide Tốc Chiến để cắm mắt và di chuyển trước đối thủ.',
    steps: [
      { num: '01', tag: 'GIAI ĐOẠN', heading: 'Chọn giai đoạn trận đấu', body: 'Chia rõ 4 giai đoạn: Đầu Trận (00:00), Giữa Trận (06:00–07:30), Cuối Trận (11:00–15:00) và Tàn Trận (19:00–25:00).' },
      { num: '02', tag: 'MỐC GIỜ', heading: 'Chọn sự kiện bên cột trái', body: 'Bấm vào từng sự kiện để làm sáng toàn bộ vị trí xuất hiện tương ứng trên bản đồ.' },
      { num: '03', tag: 'VỊ TRÍ', heading: 'Bấm điểm sáng trên bản đồ', body: 'Xem ghi chú chi tiết vị trí Bùa, Hang Sứ Giả, Hang Rồng, Cổng Phép Thuật và Hang Baron.' },
      { num: '04', tag: 'ĐẢO ĐƯỜNG', heading: 'Chuẩn bị trước 30–45 giây', body: 'Đẩy lính lấy thế ưu tiên, biến về mua đồ và kiểm soát tầm nhìn sông trước khi mục tiêu ra.' },
    ],
    deepTitle: 'Các mốc thời gian lớn cần nhớ trong Tốc Chiến',
    paragraphs: [
      { a: 'Sứ Giả Khe Nứt & Rồng Nguyên Tố đầu tiên xuất hiện lúc 06:00, Cổng Phép Thuật mở lúc 07:30, Baron Nashor xuất hiện lúc 11:00, Khiên Nhà Chính vỡ lúc 15:00, Rồng Ngàn Tuổi xuất hiện lúc 19:00 và Trụ bắt đầu cháy từ 25:00.' },
    ],
  },
};

export const RankedToolFooterGuide: React.FC<{ toolId: RankedFooterToolId }> = ({ toolId }) => {
  const g = GUIDES[toolId];
  if (!g) return null;

  return (
    <section className="mt-6 space-y-4 border-t border-[#263036] pt-6 font-mono">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">{g.eyebrow}</div>
          <h2 className="mt-1 text-xl font-black tracking-wide text-white">{g.title}</h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-[#7f8e95]">{g.subtitle}</p>
      </div>

      {/* 4 Numbered Step Cards 01 / 02 / 03 / 04 chuẩn WR-Meta */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {g.steps.map((s) => (
          <div key={s.num} className="rounded border border-[#263036] bg-[#0e1214] p-4">
            <div className="text-[10px] font-black uppercase tracking-widest text-[#1cfb8c]">
              {s.num} / {s.tag}
            </div>
            <h3 className="mt-2 text-sm font-black text-white">{s.heading}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8fa3b0]">{s.body}</p>
          </div>
        ))}
      </div>

      {/* Deep explanation & FAQ box */}
      <div className="rounded border border-[#263036] bg-[#0e1214] p-5">
        <h3 className="text-base font-black text-white">{g.deepTitle}</h3>
        <div className="mt-3 space-y-3">
          {g.paragraphs.map((p, idx) => (
            <div key={idx} className="space-y-1">
              {p.q && <div className="text-xs font-black text-[#1cfb8c]">{p.q}</div>}
              <p className="text-xs leading-relaxed text-[#9eb0b8]">{p.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
