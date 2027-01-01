# SPEC 030 — Trọn Bộ 9 Công Cụ Xếp Hạng (`RANKED TOOLS`) & Chuẩn Hóa 5 Bậc Rank Việt Nam

- **Ngày tạo:** 2027-01-01
- **Trạng thái:** Cổng duyệt 1/2 (Chờ duyệt Plan & Checklist)
- **Nguồn đối chiếu:** Nhóm `RANKED TOOLS` của `wr-meta.com` (9 công cụ) + Dữ liệu thật `public/data/meta-cn.json` (927 dòng × 5 bậc rank), `public/data/matchups.json` (144 tướng), `public/data/champions/*.json` (144 tướng)
- **Phạm vi:** `src/shared/constants-vi.ts`, `src/core/ranked-tools/index.ts`, `src/features/ranked-tools/` (bộ giao diện 9 công cụ), `src/features/meta/MetaPage.tsx`, `src/app/AppLayout.tsx`, `src/app/App.tsx`, và đồng bộ quy tắc mới vào skill **`wr`**.

## 1. Chuẩn Hóa 5 Bậc Rank Tiếng Việt (Bắt Buộc Trên Toàn App)
Cập nhật nhãn hiển thị 5 bậc rank chuẩn Tốc Chiến Việt Nam trong `RANK_TIERS_VI` (`src/shared/constants-vi.ts`) và mọi màn hình:
| Khóa dữ liệu (`RankTierId`) | Nhãn hiển thị mới (Chuẩn VN) |
| --- | --- |
| `diamond_plus` | **Kim Cương** |
| `master_plus` | **Cao Thủ** |
| `challenger_plus` | **Đại Cao Thủ** |
| `sovereign` | **Thách Đấu** |
| `legendary` | **Tối Cao** |

## 2. Công Thức Tính `Champion Score` Khớp Ngược WR-Meta (`R² = 0.9784`)
Khớp hồi quy tuyến tính từ toàn bộ **143 mẫu WR-Meta thật** trong `public/data/champions/*.json`:
- `championScore = clamp(0, 100, round(40.326 + 6.751 * (winRate - 50) + 0.657 * pickRate + 0.265 * banRate + 0.547 * trend))` (sai số trung bình chỉ `1.56` điểm, `R² = 0.9784`).
- Ngưỡng phân bậc chuẩn WR-Meta: **`S+` (`>= 64`) · `S` (`55..63`) · `A` (`34..54`) · `B` (`20..33`) · `C` (`< 20`)**.

## 3. Yêu Cầu Nghiệp Vụ — Đủ 9/9 Công Cụ `RANKED TOOLS` (100% Miễn Phí, 0 Khóa PRO)
1. **AC30.1 — Nhóm Sidebar `CÔNG CỤ XẾP HẠNG` (9 mục):** Hiển thị đầy đủ 9 công cụ gọn gàng trên thanh sidebar trái chuẩn WR-Meta Tactical Dark HUD (giống hệt ảnh menu `RANKED TOOLS` của người dùng, 100% tiếng Việt, không gắn khóa PRO):
   1. `Bảng Xếp Hạng` (`#/meta`) — Tier List nâng cấp dùng `Champion Score` chuẩn WR-Meta + 5 bậc rank VN.
   2. `Tự Xếp Hạng` (`#/ranked-tools/tier-maker`) — Tier List Maker (`S+/S/A/B/C/D`), nạp sẵn từ Tier List hiện tại theo đường & bậc rank, thêm/chuyển/xóa tướng, xuất ảnh PNG.
   3. `Xu Hướng Meta` (`#/ranked-tools/meta-trends`) — So sánh tối đa 6 tướng trên biểu đồ SVG + Top Tăng Mạnh Nhất / Giảm Mạnh Nhất.
   4. `Biến Động Bậc` (`#/ranked-tools/meta-shift`) — So sánh snapshot theo ngày: Thăng Hạng ▲, Tụt Hạng ▼, Giữ Nguyên = kèm chênh lệch Win/Pick/Ban.
   5. `Dự Đoán Kèo 5v5` (`#/ranked-tools/matchup-prediction`) — Chọn đội hình 5v5 Xanh vs Đỏ, tính điểm dự đoán từ 4 trụ cột thật (Khắc chế `matchups.json` + Cộng hợp đồng minh + Phủ vai trò + Điểm Tier Meta) → thanh % tỉ lệ thắng & phân tích 5 kèo đi đường.
   6. `Phân Tích & So Sánh` (`#/ranked-tools/analytics`) — So sánh đối đầu 2 tướng cùng đường & bậc rank (Win/Pick/Ban/Score/Trend + radar đối chiếu + lịch sử).
   7. `Bảng Thống Kê` (`#/ranked-tools/statistics`) — Bảng đầy đủ 144 tướng lọc theo 5 đường × 5 bậc rank VN, sắp xếp mọi cột (`Win%`, `Pick%`, `Ban%`, `Xu Hướng`, `Điểm Tướng`, `Tier`), tìm nhanh & mở thẳng trang tướng.
   8. `Phân Tích Top Meta` (`#/ranked-tools/top-meta`) — Tướng Leo Rank Ổn Định (điểm cao, bền bỉ 7–30 ngày) vs Tướng Rủi Ro / Điểm Thấp theo từng đường & bậc rank.
   9. `Bản Đồ Mục Tiêu` (`#/ranked-tools/timing-map`) — Bản đồ Tốc Chiến tương tác 4 giai đoạn (*Đầu Trận · Giữa Trận · Cuối Trận · Tàn Trận*) với chấm phát sáng tọa độ & mốc giây xuất hiện chuẩn Rift Guide (Bùa, Cua, Rồng, Sứ Giả, Baron, Rồng Ngàn Tuổi, Khiên Trụ).
2. **AC30.2 — Ghi Vĩnh Viễn Quy Tắc Spec 030 Vào Skill `wr`:** Đồng bộ 3 thư mục (`.gemini`, `.agents`, `.claude`) + rebuild `SKILL\index.html`.
3. **AC30.3 — Ràng Buộc Không Phá Vỡ:** 0 sửa `tests/01..43`, 0 chữ Trung, 0 `game.gtimg.cn`, 0 chuỗi `"0% AI"`, **44/44 bộ test PASS**, `tsc --noEmit` 0 lỗi, `npm run build` xanh, GitHub Actions `conclusion=success` + live `build-version.json` HTTP 200.
