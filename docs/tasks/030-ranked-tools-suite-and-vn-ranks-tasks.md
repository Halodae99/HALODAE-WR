# TASKS 030 — Trọn Bộ 9 Công Cụ Xếp Hạng (`RANKED TOOLS`) & 5 Bậc Rank Việt Nam

1. **T30.1 (Chuẩn hóa 5 bậc rank VN):** Cập nhật `RANK_TIERS_VI` trong `src/shared/constants-vi.ts` sang đúng 5 bậc rank Việt Nam: `Kim Cương`, `Cao Thủ`, `Đại Cao Thủ`, `Thách Đấu`, `Tối Cao` (giữ nguyên `RankTierId` để không vỡ `tests/03`, `tests/34`).
2. **T30.2 (Lõi tính toán `src/core/ranked-tools/index.ts`):** Viết trọn bộ hàm thuần TypeScript (`computeWrMetaChampionScore` khớp `R² = 0.9784`, `gradeWrMetaTier`, `buildEnrichedRankedRows`, `computeMetaShiftRows`, `computeMetaTrendSeries`, `predictTeamMatchup5v5`, `computeTopMetaReliability`, `WILD_RIFT_TIMING_MAP_EVENTS`).
3. **T30.3 (Giao diện 8 công cụ mới trong `src/features/ranked-tools/` + nâng cấp `MetaPage.tsx`):**
   - `RankedToolsPage.tsx` (khung điều hướng 9 công cụ + bộ lọc 5 đường × 5 bậc rank VN)
   - `StatisticsView.tsx` (Bảng Thống Kê sắp xếp đa cột)
   - `MetaTrendsView.tsx` (Biểu đồ SVG so sánh tối đa 6 tướng + Top Tăng/Giảm mạnh nhất)
   - `MetaShiftView.tsx` (Biến Động Bậc ▲/▼/=)
   - `TopMetaView.tsx` (Tướng Ổn Định Đáng Leo Rank vs Tướng Rủi Ro)
   - `AnalyticsView.tsx` (So sánh đối đầu 1-1 hai tướng cùng đường & rank)
   - `MatchupPredictionView.tsx` (Dự Đoán Kèo 5v5 Blue vs Red với 4 trụ cột thật)
   - `TierMakerView.tsx` (Tự Xếp Hạng kéo-thả/bấm chọn + Nạp Tier List + Xuất PNG)
   - `TimingMapView.tsx` (Bản Đồ Mục Tiêu tương tác 4 giai đoạn *Đầu · Giữa · Cuối · Tàn trận*)
4. **T30.4 (Gắn Sidebar & Route):** Cập nhật `src/app/AppLayout.tsx` (nhóm sidebar **`CÔNG CỤ XẾP HẠNG`** đủ 9 mục chuẩn biểu tượng neon) và `src/app/App.tsx` (route `/ranked-tools/:tool`).
5. **T30.5 (Đồng bộ Skill `wr` & Dashboard):** Ghi quy tắc Spec 030 (5 bậc rank VN + trọn bộ 9 Ranked Tools + công thức `Champion Score` `R² = 0.9784`) vào skill `wr` (3 thư mục `.gemini`, `.agents`, `.claude` + `build_dashboard.py`).
6. **T30.6 (Kiểm thử & Deploy sống):** `tsc --noEmit`, **44/44 bộ test PASS**, `npm run build`, SHA-256 `tests/44`, `git diff --stat tests/` sạch, commit + push `origin/main`, xác thực CI `conclusion=success` + live `build-version.json` HTTP 200.
