# PLAN 030 — Trọn Bộ 9 Công Cụ Xếp Hạng (`RANKED TOOLS`) & 5 Bậc Rank Việt Nam

## 1. Kiến Trúc Mô-đun Sạch (Tách Lõi Tính Toán Khỏi Giao Diện)
1. **`src/shared/constants-vi.ts`:**
   - Cập nhật `RANK_TIERS_VI` sang đúng 5 bậc rank tiếng Việt: `Kim Cương`, `Cao Thủ`, `Đại Cao Thủ`, `Thách Đấu`, `Tối Cao`.
2. **`src/core/ranked-tools/index.ts` (Pure TypeScript Engine — Dễ Unit Test 100%):**
   - `computeWrMetaChampionScore({ winRate, pickRate, banRate, trend })`: công thức khớp ngược WR-Meta (`R² = 0.9784`).
   - `gradeWrMetaTier(score)`: phân bậc `S+ / S / A / B / C` khớp ngưỡng WR-Meta.
   - `buildEnrichedRankedRows(meta, lane, rankTier)`: chuẩn hóa toàn bộ dòng dữ liệu từ `meta-cn.json` kèm `championScore`, `tier`, `trend`.
   - `computeMetaShiftRows(meta, lane, rankTier)`: tính chuyển bậc `up / down / same` và delta Win/Pick/Ban giữa snapshot hiện tại & trước đó.
   - `computeMetaTrendSeries(meta, championIds, lane, rankTier)`: dựng chuỗi điểm lịch sử 7 mốc gần nhất cho biểu đồ so sánh tối đa 6 tướng + Top tăng/giảm mạnh nhất.
   - `predictTeamMatchup5v5({ blueIds, redIds, matchups, meta, championMap, rankTier })`: mô hình dự đoán Draft 5v5 dùng dữ liệu thật 144 tướng (`counterScore`, `synergyScore`, `roleCoverageScore`, `tierStrengthScore`, `blueWinProbPct`, `laneBreakdowns`).
   - `computeTopMetaReliability(meta, lane, rankTier)`: phân loại Tướng Ổn Định (Reliable Top Picks) vs Tướng Rủi Ro Thấp Điểm.
   - `WILD_RIFT_TIMING_MAP_EVENTS`: danh sách 12 sự kiện mục tiêu chuẩn Rift Guide chia 4 giai đoạn (`early`, `mid`, `late`, `end`) kèm tọa độ `(xPct, yPct)` trên bản đồ & mốc giây/chu kỳ hồi sinh.
3. **Giao Diện (`src/features/ranked-tools/`):**
   - `RankedToolsPage.tsx` (bộ định tuyến + thanh chuyển nhanh 9 công cụ + bộ lọc chung 5 đường × 5 bậc rank VN) kết nối gọn 8 view mới:
     - `StatisticsView.tsx` (Bảng Thống Kê sắp xếp đa cột)
     - `MetaTrendsView.tsx` (Biểu đồ SVG so sánh tối đa 6 tướng + Top Climbers/Decliners)
     - `MetaShiftView.tsx` (Biến Động Bậc ▲/▼/=)
     - `TopMetaView.tsx` (Phân Tích Top Meta — Ổn Định vs Rủi Ro)
     - `AnalyticsView.tsx` (So sánh 1-1 hai tướng cùng đường & rank)
     - `MatchupPredictionView.tsx` (Dự Đoán Kèo 5v5 Blue vs Red)
     - `TierMakerView.tsx` (Tự Xếp Hạng kéo-thả/bấm chọn + Nạp Tier List + Xuất PNG Canvas)
     - `TimingMapView.tsx` (Bản Đồ Mục Tiêu tương tác 4 giai đoạn + chấm phát sáng trên SVG bản đồ Tốc Chiến)
   - Nâng cấp `MetaPage.tsx` hiển thị đủ 5 bậc rank VN mới (`Kim Cương · Cao Thủ · Đại Cao Thủ · Thách Đấu · Tối Cao`) + điểm `Champion Score` chuẩn WR-Meta.
   - Cập nhật `src/app/AppLayout.tsx` (nhóm sidebar **`CÔNG CỤ XẾP HẠNG`** với đủ 9 mục chuẩn biểu tượng neon WR-Meta) và `src/app/App.tsx` (thêm route `/ranked-tools/:tool`).
4. **Khóa Test Bất Biến (`tests/44-ranked-tools-suite-and-vn-ranks.test.ts`):**
   - **C30.1:** 5 bậc rank trong `constants-vi.ts` đúng chuẩn `Kim Cương`, `Cao Thủ`, `Đại Cao Thủ`, `Thách Đấu`, `Tối Cao`.
   - **C30.2:** Công thức `computeWrMetaChampionScore` khớp `R² >= 0.95` trên 143 mẫu WR-Meta thật & `predictTeamMatchup5v5` tính đủ 4 trụ cột trả về xác suất hợp lệ `20..80%`.
   - **C30.3:** `WILD_RIFT_TIMING_MAP_EVENTS` phủ đủ 4 giai đoạn (`early`, `mid`, `late`, `end`) với tọa độ hợp lệ `(0..100)` và 0 chữ Trung.
   - **C30.4:** `App.tsx`, `AppLayout.tsx` và `src/features/ranked-tools/` có đủ 9/9 công cụ Ranked Tools, 100% tiếng Việt, 0 khóa PRO giả, 0 chuỗi `"0% AI"`.
