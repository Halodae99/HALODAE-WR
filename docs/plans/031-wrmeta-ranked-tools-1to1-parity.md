# Plan 031 — Đồng Bộ Dữ Liệu Thật & UI/UX 1:1 WR-Meta Cho 9 Công Cụ Xếp Hạng

1. **Data Layer (`public/data/wrmeta-ranked.json`, `public/assets/maps/timing-map.webp`, `src/core/ranked-tools/types.ts`, `src/core/ranked-tools/index.ts`):**
   - Dùng `scripts/sync/sync-wrmeta-ranked.mjs` (đã chạy sinh `public/data/wrmeta-ranked.json` 1.28 MB, Patch 7.3I).
   - Cập nhật `WILD_RIFT_TIMING_MAP_EVENTS` sang đúng 12 mốc thời gian & tọa độ `(x, y)` từ WR-Meta.
   - Bổ sung kiểu `WrMetaRankedData` + helper `loadWrMetaRankedData()` (hoặc truyền qua `DataContext`) và hàm tính mô hình 5 trụ cột 140 điểm (`predictDraft5Pillar140`).
2. **DataContext (`src/shared/DataContext.tsx`):**
   - Tải song song `data/wrmeta-ranked.json` vào `wrmetaRanked` (fallback null an toàn nếu offline).
3. **UI Components:**
   - `src/features/ranked-tools/RankedShared.tsx`: `HexTierBadge` (huy hiệu lục giác `S+/S/A/B`), `ChampPortrait` (luôn dùng ảnh `<img>`, không dùng ô chữ 2 ký tự).
   - `src/features/meta/TierListPage.tsx`: Chế độ mặc định **Lưới Bậc `S+ / S / A / B`** dùng ảnh tướng & `wrmetaRanked.metaGrid` (có nút chuyển sang Bảng chi tiết + giữ nguyên tab `Hay & Độc Lạ` / `Sổ Tay`).
   - `src/features/ranked-tools/RankedDataViews.tsx`: Nâng cấp `StatisticsView` (4 KPI leaders + 187 rows), `MetaTrendsView` (30/60/90d + Change/Value + real SVG chart with patch markers + 3 Top-10 tables), `MetaShiftView` (5 KPI cards + 2-column Rising/Falling with tier & position deltas), `TopMetaView` (7d/30d + Tier hex + Score/Vol/Trend/Presence), `AnalyticsView` (independent rank/role per champ + 6-tab SVG history chart).
   - `src/features/ranked-tools/RankedInteractiveViews.tsx`: Nâng cấp `MatchupPredictionView` (visual TEAM A / TEAM B 5-slot portrait draft + 144-champ portrait pool + 5-pillar 140-pt model), `TierMakerView` (144/144 portraits + drag-and-drop + editable title + Undo/Redo + class filter + Export PNG canvas), `TimingMapView` (Left: 4-phase event list; Right: real `assets/maps/timing-map.webp` + 4-color legend + interactive markers + floating tooltip).
   - `src/features/ranked-tools/RankedToolsPage.tsx`: Truyền `wrmetaRanked` thật xuống tất cả view.
4. **Skill `wr` & Verification:**
   - Cập nhật `wr` (`.gemini`, `.agents`, `.claude`) + build dashboard.
   - Chạy `tsc --noEmit`, `tests/45` + toàn bộ **45/45 bộ test**, `npm run build`, deploy và kiểm tra bản live.
