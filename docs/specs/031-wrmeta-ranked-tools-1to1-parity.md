# Spec 031 — Đồng Bộ 100% Dữ Liệu Thật Patch 7.3I & Giao Diện 1:1 Chuẩn WR-Meta Cho 9 Công Cụ Xếp Hạng

## 1. Mục tiêu
Khắc phục triệt để toàn bộ sai lệch về **dữ liệu** (đang dùng bản CN cũ 2026-12-29) và **giao diện** giữa 9 trang Ranked Tools của `HALODAE-WR` và `https://wr-meta.com/`, giữ 100% Tiếng Việt, 100% miễn phí (0 khóa PRO), 5 bậc rank Tốc Chiến VN (`Kim Cương`, `Cao Thủ`, `Đại Cao Thủ`, `Thách Đấu`, `Tối Cao`), Tactical Dark HUD.

## 2. Yêu cầu bắt buộc (Acceptance Criteria)
- **C31.1 — Dữ liệu thật Patch 7.3I (`public/data/wrmeta-ranked.json`) & Bản đồ thật (`public/assets/maps/timing-map.webp`):**
  - Đồng bộ 100% từ trang công khai của `wr-meta.com`: `statistics` (`187` dòng ở Kim Cương, Top #1 Skarner Rừng `55.9%`), `metaGrid` (`S+/S/A/B`), `metaShift` (`up: 53, down: 20, stable: 65, new: 3, dropped: 0`), `topMeta` (`7d` & `30d`, Mid 7d #1 Hwei), `trendsByLane` (lịch sử ngày thật `30/60/90` ngày kèm mốc Patch `7.3H`/`7.3I` + 3 bảng Top 10).
  - Không chứa `game.gtimg.cn` hay chữ Trung Quốc (`\u4E00-\u9FFF`).
  - File ảnh bản đồ thật `public/assets/maps/timing-map.webp` tồn tại (> 10 KB).
- **C31.2 — Timing Map 12 mốc chuẩn Patch 7.3I / Rift Guide:**
  - `WILD_RIFT_TIMING_MAP_EVENTS` chứa đúng **12 mốc thời gian & tọa độ phần trăm `(x, y)`** chuẩn WR-Meta: `00:00` (Bắt đầu trận), `06:00` (Bùa Đỏ/Xanh nâng cấp bậc 1, Sứ Giả Khe Nứt, Rồng Nguyên Tố), `06:05` (Mục tiêu chiến lược), `07:30` (Cổng Phép Thuật kích hoạt), `11:00` (Baron Nashor, Bùa bậc 2), `11:15` (Lính Xe Công Thành), `15:00` (Vỡ khiên Nhà Chính), `19:00` (Rồng Ngàn Tuổi), `25:00` (Trụ bắt đầu cháy).
  - Bố cục chuẩn WR-Meta: **Trái** = danh sách sự kiện theo 4 giai đoạn (`Đầu Trận / Giữa Trận / Cuối Trận / Tàn Trận`), **Phải** = ảnh bản đồ địa hình thật `assets/maps/timing-map.webp` + chú giải 4 màu + điểm đánh dấu tương tác + tooltip nổi.
- **C31.3 — Ảnh chân dung tướng 100% & Huy hiệu bậc lục giác (không còn ô chữ 2 ký tự `MO`/`SE`):**
  - Toàn bộ 9 công cụ hiển thị ảnh chân dung tướng `<img>` thật (từ `wrmeta-ranked.json` hoặc `dictionary.json`), huy hiệu bậc `S+ / S / A / B` kiểu lục giác.
  - `TierListPage` (`#/meta`) hỗ trợ **chế độ Lưới Bậc chuẩn WR-Meta (`S+ / S / A / B`)** làm mặc định (có nút chuyển sang Bảng chi tiết) + dữ liệu thật `wrmeta-ranked.json`.
  - `TierMakerView`: đủ **144/144 tướng** kèm ảnh chân dung, kéo-thả (drag-and-drop), đổi tên bảng, Undo/Redo, lọc theo nhóm tướng, và nút **Xuất Ảnh PNG**.
- **C31.4 — Chuẩn UI/UX WR-Meta cho 5 công cụ phân tích còn lại:**
  - `StatisticsView`: 4 thẻ KPI Dẫn Đầu trên cùng (`Thắng Cao Nhất`, `Cấm Nhiều Nhất`, `Tăng Nhanh Nhất`, `Chọn Nhiều Nhất`) + bảng 187 dòng mặc định sắp xếp theo Tỉ Lệ Thắng.
  - `MetaShiftView`: 5 thẻ KPI (`Tăng / Giảm / Ổn Định / Mới Xuất Hiện / Rời Bảng`) + bố cục 2 cột `Tăng Hạng` vs `Tụt Hạng` kèm `▲/▼ Bậc` và `▲/▼ Hạng`.
  - `MetaTrendsView`: Chọn `30 / 60 / 90 ngày`, `Biến Động / Giá Trị`, biểu đồ SVG lịch sử ngày thật có đường dọc đánh dấu mốc Patch, và **3 bảng Top 10** (`Tăng Tỉ Lệ Thắng`, `Giảm Tỉ Lệ Thắng`, `Tăng Tỉ Lệ Chọn`).
  - `TopMetaView`: Chọn `7 Ngày / 30 Ngày`, 2 cột `Top Leo Rank Ổn Định` vs `Nhóm Rủi Ro / Điểm Thấp` có đủ huy hiệu bậc, `ĐIỂM`, `BIẾN ĐỘNG`, `XU HƯỚNG`, `HIỆN DIỆN`.
  - `MatchupPredictionView`: Bảng Draft 2 đội `ĐỘI XANH (0/5)` vs `ĐỘI ĐỎ (0/5)` dạng ô ảnh, kho chọn **144 ảnh tướng** có tìm kiếm + lọc 6 đường, nút `Đổi Đội / Xóa / Phân Tích`, mô hình **5 trụ cột 140 điểm** (`56 / 36 / 20 / 18 / 10`).
  - `AnalyticsView`: Bộ chọn Rank & Đường độc lập cho Tướng A / Tướng B + **biểu đồ SVG lịch sử 6 tab** (`Tỉ Lệ Thắng`, `Tỉ Lệ Chọn`, `Tỉ Lệ Cấm`, `Xu Hướng`, `Lịch Sử Bậc`, `Độ Biến Động`).
