# PLAN — SPEC 017: Vá 7 Lỗi Trực Quan & Khớp 100% Thiết Kế Tactical Dark HUD của `wr-meta.com`

## 1. Kiến Trúc Dữ Liệu & Hết Sạch Vỡ Ảnh (`src/core/types/`, `scripts/sync/`)
1. **`src/core/types/champion-detail-file.ts`:**
   - Thêm vào `ChampionDetailWrMetaBlock`:
     - `heroRolesVi?: string[]` (VD `['Sát Thủ', 'Pháp Sư']` đọc thật từ `.champ-profile-hero`).
     - `heroMetaStats?: { tier: string; winRateText: string; pickRateText: string; banRateText: string; trendText: string; championScoreText: string; rankLabelVi?: string }`.
     - `matchupAvatarMap?: Record<string, string>` (ánh xạ `championId -> https://wr-meta.com/uploads/...` cho 100% thẻ chân dung Kèo Khắc Chế / Cộng Hợp không dùng `game.gtimg.cn`).
2. **`scripts/sync/adapters/wrmeta-detail-adapter.ts`:**
   - **Đảo thứ tự ưu tiên ảnh 100% sang `wr-meta.com`:**
     - `resolveItemRef`: `iconUrl: wrIcon || fromDict?.iconUrl || ''` (không dùng `game.gtimg.cn` khi WR-Meta đã có ảnh AVIF/WEBP thật!).
     - `resolveRuneRef`: `iconUrl: wrIcon || fromDict?.iconUrl || ''`.
     - `resolveSpellRef`: `iconUrl: wrIcon || fromDict?.iconUrl || ''`.
     - `parseWrMetaAbilities`: đọc ảnh kỹ năng trực tiếp từ `#wrm2-ability-tab-P/Q/W/E/R img` (hoặc `.champ-profile-hero` skill icon `https://wr-meta.com/uploads/posts/...avif`) thay vì ảnh `game.gtimg.cn` từ `quickGuides`/`mechanics`.
     - `extractMatchupPanelIds`: bóc luôn ảnh chân dung `img[src]` của từng tướng đối thủ/đồng minh (`https://wr-meta.com/uploads/...`) lưu vào `matchupAvatarMap`.
   - Bóc `.champ-profile-stats` (`tier` từ `img[alt*="tier"]` hoặc text, `WIN RATE`, `PICK RATE`, `BAN RATE`, `TREND`, `CHAMPION SCORE`) và vai trò thật (`Assassin`, `Mage`, `Fighter`, `Tank`, `Marksman`, `Support`) từ `.champ-profile-hero`.
   - Chạy lại `npx tsx scripts/sync/build-champion-batch.ts --champs=ahri,fiora,leesin,jinx,thresh` để làm sạch ảnh cho toàn bộ Lô 0.

## 2. Hệ Thống Thiết Kế Tactical Dark HUD (`src/index.css` & `src/shared/`)
1. **`src/index.css`:**
   - Nhúng đầy đủ biến CSS gốc từ `wr-meta.com` (`--wrm2-canvas: #0c0f10`, `--wrm2-panel: #0e1214`, `--wrm2-panel2: #12181b`, `--wrm2-line: #263036`, `--wrm2-line-strong: #43515a`, `--wrm2-mint: #1cfb8c`, `--wrm2-cyan: #60f0ff`, `--wrm2-red: #ff1c5c`, `--wrm2-yellow: #ffbc00`, `--wrm2-green: #2bff65`).
   - Tạo lớp `.wrm2-grid-header` vẽ nền lưới kỹ thuật 24px mảnh giống hệt header khối của `wr-meta.com`.
2. **`src/shared/InlineEntityText.tsx` (Mới):**
   - Component nhỏ render đoạn TIPS (`itemStartTipVi`, `itemCoreTipVi`, `runeIntroVi`) có **icon 16×16 nội tuyến** + tên màu nổi bật ngay trước tên từng món đồ/ngọc (`Sách Cũ`, `Đuốc Lửa Đen`, `Giày Năng Lượng`, `Kiếm Tai Ương`, `Giày Pháp Sư T3`, `Sốc Điện`, `Dải Băng Năng Lượng`, `Thăng Tiến Sức Mạnh`, `Thiêu Rụi`, `Nhát Chém Ân Huệ`).

## 3. Vá Toàn Bộ 7 Lỗi Trực Quan Trên UI (`src/features/champion-guide/` & `src/shared/Layout.tsx`)
1. **`ChampionDetailPage.tsx`:**
   - Hero Header: Hiện ảnh splash rõ nét, đủ vai trò thật (`Sát Thủ / Pháp Sư`), **bảng 6 ô chỉ số Meta thật bên phải** (`HẠNG`, `TỈ LỆ THẮNG`, `TỈ LỆ CHỌN`, `TỈ LỆ CẤM`, `XU HƯỚNG`, `ĐIỂM TƯỚNG`), và **5 icon kỹ năng dùng ảnh `wr-meta.com`** — bấm vào mở **thẻ tooltip xem nhanh kỹ năng ngay trong Hero** (không văng mất khỏi tab đang xem, kèm nút `Xem video & mẹo chi tiết →` chuyển sang Tab DNA).
   - Thanh 8 tab ngang có vạch sáng phát quang `#1cfb8c` + viền hairline `#263036`.
2. **`ChampionWrMetaBuildSection.tsx`:**
   - **Ưu tiên dùng `item.iconUrl` / `rn.iconUrl` / `sp.iconUrl` (ảnh `wr-meta.com`) TRƯỚC `itemMap`/`runeMap`/`spellMap` (`game.gtimg.cn`)!**
   - **Hàng 4 cụm trang bị (`Phép Bổ Trợ · Khởi Đầu · Cốt Lõi · Giày`)** dùng bố cục flex cân đối trên 1 hàng ngang (`xl:flex-row xl:flex-nowrap`) — hết hoàn toàn lỗi rớt dòng `Kiếm Tai Ương` và dấu `+` lơ lửng!
   - Dùng `<InlineEntityText />` cho `MẸO KHỞI ĐẦU`, `MẸO LÊN ĐỒ` và mở đầu `BẢNG NGỌC`.
   - **Bảng `Thứ Tự Nâng Kỹ Năng`:** Đủ 5 hàng (`P, Q, W, E, R`) kèm icon kỹ năng `wr-meta.com`, lưới kẻ dọc `#263036`, mỗi phím có khung viền màu riêng (`Q` vàng `#ffbc00`, `W` cyan `#60f0ff`, `E` xanh `#2bff65`, `R` đỏ `#ff1c5c`).
   - **Tab `DNA & Kỹ Năng`:** Đặt khối `01 / CHỈ SỐ CƠ BẢN` (trái, 7 cột) và khối `02 / HỒ SƠ LỐI CHƠI` (phải, 5 cột, hiển thị điểm `100/100`, `33/100`, `67/100`) **2 cột song song** trên desktop y hệt `wr-meta.com`.
3. **`ChampionCounterAndSynergySection.tsx`:**
   - Ưu tiên dùng `item.iconUrl` (ảnh `wr-meta.com`) cho **100% Đồ Khắc Chế** (hết sạch ô đen/trống!) và `wm.matchupAvatarMap?.[champ.id] || champ.avatarUrl` cho ảnh chân dung tướng trong Kèo Khắc Chế & Cộng Hợp!
4. **`Layout.tsx`:**
   - Đồng bộ nền `#0c0f10` (giữ token `#0a0e13` & `#34f5a1` tương thích khóa `tests/30`) và ẩn nhãn bản vá cũ lệch (`Bản 7.0c`) nếu trên trang chi tiết đã có bản vá mới hơn hoặc đổi sang đồng bộ bản vá mới nhất.

## 4. Test Khóa Mới (`tests/31-wrmeta-pixel-parity-and-no-gtimg-icons.test.ts`)
- Không sửa bất kỳ tệp nào trong 26 tệp test khóa (`tests/01..30`).
- Viết mới & khóa SHA-256 `tests/31-wrmeta-pixel-parity-and-no-gtimg-icons.test.ts` (TDD RED trước khi code) kiểm tra:
  1. **0% ảnh `game.gtimg.cn` trong `ahri.json`:** 5/5 `abilities`, tất cả `coreItems`/`exampleFullBuild`/`runes`/`counterItemGroups` đều dùng `https://wr-meta.com/...` (hết vĩnh viễn lỗi `ERR_BLOCKED_BY_ORB`).
  2. **Hero đủ 6 chỉ số Meta thật & 2 vai trò (`Sát Thủ`, `Pháp Sư`)** trong `ahri.json` và `ChampionDetailPage.tsx`.
  3. **Giao diện chuẩn `wr-meta.com`:** có `InlineEntityText`, có `wrm2-grid-header`, bảng nâng chiêu có đủ hàng `P` + màu viền riêng từng phím (`#ffbc00`, `#60f0ff`, `#ff1c5c`), Hero bấm chiêu mở thẻ xem nhanh tại chỗ (`heroQuickSkillIdx`), và không chia `grid-cols-4` gây vỡ hàng Cốt Lõi.
