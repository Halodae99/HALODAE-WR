# Spec 034 — Hướng Dẫn Tướng Chuẩn WR-Meta PRO (11 Tab + Hero Tương Tác 5 Rank)

## Mục tiêu
Đồng bộ 100% tính năng và giao diện WR-Meta PRO trên trang Hướng Dẫn Tướng (`#/tuong/:id`), hoàn toàn tiếng Việt và miễn phí 100%:

1. **C34.1 — Hero & Thanh Công Cụ PRO:**
   - **Role Switcher ngay trong trang:** 5 nút biểu tượng đường (`Baron / Rừng / Giữa / Rồng / Hỗ Trợ`) cập nhật vai trò trực tiếp ngay trong trang (không điều hướng ra ngoài), tự động mờ/khóa các đường tướng không hỗ trợ.
   - **Dropdown 5 bậc rank Việt:** `Kim Cương`, `Cao Thủ`, `Đại Cao Thủ`, `Thách Đấu`, `Tối Cao` cập nhật trực tiếp cả 6 chỉ số Hero (`Hạng`, `Tỉ lệ thắng`, `Tỉ lệ chọn`, `Tỉ lệ cấm`, `Xu hướng`, `Điểm tướng`) từ `wrmeta-ranked.json`.
   - **6 ô chỉ số Hero có thể bấm:** 5 ô đầu mở modal **Lịch sử 7 ngày** (biểu đồ SVG sparkline + biến động `▲/▼/•` + điểm ngày tương tác); ô thứ 6 mở modal **Giải thích Điểm Tướng** (`Độ tin cậy / Confidence` + `Tín hiệu / Signals`).
2. **C34.2 — 11 Tab Chuẩn WR-Meta PRO:**
   - Mở rộng từ 8 lên đúng **11 tab**: `Trang Bị & Ngọc`, `DNA & Kỹ Năng`, `Bản Vá`, `Khắc Chế`, `Đồ Khắc Chế`, `Combo`, `Mẹo Chơi`, `Mạnh & Yếu`, `Kế Hoạch`, `Bùng Nổ`, `Vòng Rừng` (tự bật khi chọn đường Rừng).
3. **C34.3 — Biểu Đồ Bản Vá (30–90 ngày + 6 mốc 7.3B→7.3I) & Combo 4 Độ Khó Accordion:**
   - Tab `Bản Vá` bổ sung biểu đồ hiệu suất `TỈ LỆ THẮNG / TỈ LỆ CHỌN / TỈ LỆ CẤM` từ `wrmeta-history-30d.json` gắn 6 vạch dọc mốc bản vá `7.3B → 7.3I`.
   - Tab `Combo` nâng cấp thành 4 khung gập (accordion) theo độ khó: `RẤT KHÓ`, `KHÓ`, `TRUNG BÌNH`, `DỄ`.
4. **C34.4 — 3 Tab PRO Mới (`ChampionProGuideTabs.tsx`):**
   - `Kế Hoạch` (`Game Plan`): 3 khối `01 / ĐẦU TRẬN`, `02 / GIỮA TRẬN`, `03 / CUỐI TRẬN` kèm huy hiệu mức mạnh (`MẠNH / TRUNG BÌNH / YẾU`).
   - `Bùng Nổ` (`Power Spikes`): 3 khối mốc bùng nổ theo cấp độ & trang bị cốt lõi thực tế của tướng.
   - `Vòng Rừng` (`Jungle Path`): 3 tuyến dọn rừng đánh số (`ROUTE 01 / 02 / 03`) vẽ trên bản đồ `/assets/maps/timing-map.webp` kèm đường nối SVG nét đứt, điểm `GANK` và khối `04 / CHIẾN THUẬT RỪNG`.
