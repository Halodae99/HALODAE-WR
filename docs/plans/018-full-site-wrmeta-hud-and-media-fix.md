# PLAN 018 — Kiến Trúc & Kế Hoạch Triển Khai Đồng Bộ WR-Meta Tactical Dark HUD Toàn Trang

## 1. Hệ thống Token & Utility CSS Toàn Cục (`src/index.css`)
- Bổ sung các lớp tái sử dụng toàn trang trong `src/index.css`:
  - `.wrm2-panel`: nền `#0e1214`, viền `1px solid #263036`, góc sắc nét `rounded`.
  - `.wrm2-panel-elevated`: nền `#12181b`, viền `1px solid #263036`.
  - `.wrm2-sidebar-rail`: đường ray dọc phát sáng neon `linear-gradient(180deg, rgba(28,251,140,0.12) 0%, #1cfb8c 30%, #34f5a1 60%, rgba(28,251,140,0.15) 100%)` với `box-shadow: 0 0 14px rgba(28,251,140,0.55)`.
  - `.wrm2-hex-badge`: `clip-path: polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)` cho huy hiệu Hạng `S+/S/A/B/C`.
  - `.wrm2-tab-rail`: thanh gạch chân phát sáng xanh neon chạy ngang đáy dải tab.

## 2. Global Shell Chuẩn `wr-meta.com` (`src/shared/Layout.tsx`, `src/App.tsx`, `src/shared/ChampionAvatar.tsx`)
- **Desktop (`lg+`):** Sidebar trái cố định rộng `228px` (`fixed inset-y-0 left-0 z-40`), gồm:
  - Brand Header `HALODAE WR` (`#1cfb8c`) + badge `TỐC CHIẾN`
  - Nhóm `KHÁM PHÁ`: `Vào Trận` (`/`), `Hướng Dẫn Tướng` (`/tuong`), `Bách Khoa` (`/bach-khoa`)
  - Nhóm `XẾP HẠNG & CÔNG CỤ`: `Meta & Độc Lạ` (`/meta`), `Giải Trí Random` (`/random`), `Đồng Bộ Dữ Liệu` (`/dong-bo`)
  - Cột phải Sidebar có đường ray dọc `.wrm2-sidebar-rail` (giữ `#0a0e13` & `#34f5a1` tương thích `tests/30`)
  - Đáy Sidebar: nút mở Modal `Góp ý sau trận` + trạng thái kết nối kho dữ liệu
- **Top Utility Bar (`56px`, sticky):**
  - Breadcrumb động hiển thị đường dẫn thực (`HALODAE WR / VÀO TRẬN`, `HALODAE WR / HƯỚNG DẪN TƯỚNG / AHRI`, `HALODAE WR / META`, ...)
  - Ô tìm kiếm nhanh toàn cục (hiện cả tướng với avatar mới sắc nét + trang bị)
  - Nút nhanh `Góp ý` và `Đồng bộ`
- **Mobile (`< lg`):** Topbar gọn + Drawer trượt từ trái khi bấm nút menu + thanh điều hướng đáy 5 mục chuẩn `#0c0f10` / `#1cfb8c`.
- **`src/App.tsx`:** Thêm `<Route path="/trong-tran" element={<MatchAssistantPage />} />` và `<Route path="*" element={<MatchAssistantPage />} />`; đồng bộ màn hình Loading & Error sang Tactical Dark HUD.
- **`src/shared/ChampionAvatar.tsx`:** Đổi sang khung vuông góc sắc nét (`rounded border-[#263036] bg-[#12181b]`) + fallback chữ cái neon `#1cfb8c`.

## 3. Đồng Bộ Ảnh Sạch 0 `game.gtimg.cn` (`scripts/sync/adapters/wrmeta-media-catalog.ts` & `scripts/sync/run-sync.ts`)
- Tạo module `scripts/sync/adapters/wrmeta-media-catalog.ts`:
  - Quét `https://wr-meta.com/meta/` + `https://wr-meta.com/` lấy ảnh chân dung gốc `.avif`/`.webp` cho 144 tướng (có map alias cho `monkeyking -> wukong`, `nunu -> nunuampwillump`, và fallback Riot Data Dragon `16.24.1` cho mọi trường hợp hiếm như `veigar`).
  - Quét `https://wr-meta.com/items/` lấy 241 ảnh trang bị gốc `.avif`/`.webp` (chuẩn hóa tên tiếng Anh bỏ tiền tố `"Wild Rift Items: "` + bảng alias đầy đủ cho 62 trang bị `dictionary.json` & toàn bộ trang bị Xếp Hạng `game-encyclopedia.json`).
  - Dùng Riot Data Dragon `16.24.1` (`item.json`, `summoner.json`, `runesReforged.json`) + `wr-meta.com/uploads/` cho 11/11 Phép bổ trợ, 55/55 Ngọc và các trang bị ARAM/mảnh còn lại sao cho **0 URL `game.gtimg.cn`** trong `dictionary.json` và **0 URL `game.gtimg.cn`** trên 100% trang bị Xếp Hạng + Phép bổ trợ + Ngọc chính của `game-encyclopedia.json`!
- Tích hợp vào `scripts/sync/run-sync.ts` và chạy cập nhật trực tiếp `public/data/dictionary.json` + `public/data/game-encyclopedia.json`.

## 4. Tinh Chỉnh 5 Điểm Cuối Trang Chi Tiết Tướng (`ChampionDetailPage.tsx`, `ChampionWrMetaBuildSection.tsx`)
- Tăng độ sáng Splash Art Hero (`opacity-50` + gradient ngang tinh tế giữ rõ mặt tướng bên phải).
- Rút gọn tiêu đề Hero về **1 dòng** ở 1280px: `<span class="text-[#1cfb8c]">{NAME}</span> — HƯỚNG DẪN LÊN ĐỒ`.
- Thay ô Tier vuông bằng huy hiệu **lục giác `.wrm2-hex-badge`** viền/nền vàng phát sáng; khối 6 chỉ số meta chuyển bán trong suốt (`bg-[#0c0f10]/55 backdrop-blur-sm`) trên nền Splash Art.
- Bổ sung dải line phát sáng xanh neon chạy dưới đáy thanh 8 tab ngang.
- Trong `ChampionWrMetaBuildSection.tsx`, đặt `items-start` cho từng cột nhóm Build và cố định chiều cao khối icon để nhãn 2 dòng không làm xô lệch hàng.

## 5. Lột Xác Toàn Bộ Các Trang & Panel Còn Lại (100% WR-Meta Tactical Dark HUD)
1. **Nhóm Vào Trận (`src/features/match-assistant/`):**
   - `MatchAssistantPage.tsx`: Header `.wrm2-grid-header`, nút chuyển `Cấm / Chọn` vs `Trong Trận (Counter)` sắc nét, thẻ đội hình & chọn đường nền `#0e1214` viền `#263036`, bỏ toàn bộ `bg-slate-900/950`, `bg-indigo-*`, `rounded-2xl`, `rounded-3xl`, giữ nguyên `Xem đủ mọi hệ`, `onAutoMatrixChange`, `ScorecardCharts`.
   - `ScreenshotScannerPanel.tsx`: Khung upload & trạng thái quét ảnh chuẩn HUD đen `#0e1214` viền nét đứt `#263036` / `#1cfb8c`.
   - `TacticalSimulatorPanel.tsx`, `BattleArena2D.tsx`, `BattleArena3D.tsx`, `StaticScorecardView.tsx`, `ScorecardCharts.tsx`, `EquippedItemTile.tsx`: Đồng bộ khung điều khiển, bảng xếp hạng kịch bản, thẻ chỉ số 5 trục & bảng đồ đang cầm về `#0c0f10` / `#0e1214` / `#12181b` / `#263036` / `#1cfb8c`.
   - `PostMatchFeedbackBox.tsx`: Đổi nút nổi góc màn hình từ tím tròn sang nút HUD vuông sắc nét `#0e1214` viền `#1cfb8c/50` và đổi modal góp ý giữa màn hình sang Tactical Dark HUD.
2. **Trang Meta (`src/features/meta-lab/MetaLabPage.tsx`):**
   - Header `.wrm2-grid-header`, chuyển thanh nút chọn đường/rank sang bộ lọc mảnh vuông sắc nét giống bảng Tier List WR-Meta, huy hiệu Hạng `.wrm2-hex-badge`, bảng nền `#0e1214` có hover sáng `#12181b`, hiển thị 100% ảnh đại diện tướng sắc nét.
3. **Trang Danh Sách Tướng (`src/features/champion-guide/ChampionCatalogPage.tsx`):**
   - Nâng cấp header lên `.wrm2-grid-header` & token `--wrm2-*` (giữ `#0a0e13` & `#34f5a1` tương thích `tests/30`), hiển thị đầy đủ 144/144 chân dung tướng từ WR-Meta không còn 1 ô đen nào.
4. **Trang Bách Khoa (`src/features/encyclopedia/EncyclopediaPage.tsx`):**
   - Header `.wrm2-grid-header`, thanh chuyển `Chế Độ Xếp Hạng` / `ARAM` và 4 tab (`Trang Bị / Bảng Ngọc / Phép / Cơ Bản`) kiểu neon tab bar WR-Meta, lưới thẻ đồ/ngọc/phép nền `#0e1214` viền `#263036`, modal/panel chi tiết mảnh ghép sắc nét.
5. **Trang Random (`src/features/fun-random/FunRandomPage.tsx`) & Đồng Bộ (`src/features/sync-center/SyncCenterPage.tsx`):**
   - Header `.wrm2-grid-header`, card `#0e1214` viền `#263036`, nút bấm & badge mono chuẩn Tactical Dark HUD.
