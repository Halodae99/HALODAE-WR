# TASKS — SPEC 017: Vá 7 Lỗi Trực Quan & Khớp Pixel 100% `wr-meta.com/1-ahri.html`

## Nhóm 1 — Schema & Dữ Liệu Ảnh 100% Từ `wr-meta.com` (Xóa Sạch `game.gtimg.cn`)
- **T1:** Cập nhật `src/core/types/champion-detail-file.ts` thêm `ChampionDetailHeroMetaStats`, `heroRolesVi?: string[]`, `heroMetaStats?: ChampionDetailHeroMetaStats`, `matchupAvatarMap?: Record<string, string>`.
- **T2:** Cập nhật `scripts/sync/adapters/wrmeta-detail-adapter.ts`:
  - Đảo thứ tự ưu tiên ảnh 100% sang `wrIcon || fromDict?.iconUrl || ''` cho `resolveItemRef`, `resolveRuneRef`, `resolveSpellRef`.
  - Ở `parseWrMetaAbilities`, bóc icon kỹ năng trực tiếp từ `#wrm2-ability-tab-P/Q/W/E/R img` (ảnh AVIF/WEBP gốc trên `wr-meta.com`, bỏ hẳn `game.gtimg.cn`).
  - Ở `extractMatchupPanelIds`, bóc thêm `img[src]` của từng tướng đối thủ/đồng minh (`https://wr-meta.com/uploads/...`) lưu vào `matchupAvatarMap`.
  - Bóc `.champ-profile-stats` (Hạng, Tỉ lệ thắng, Tỉ lệ chọn, Tỉ lệ cấm, Xu hướng, Điểm tướng) và vai trò thật từ `.champ-profile-hero` (`Assassin` → `Sát Thủ`, `Mage` → `Pháp Sư`, v.v.).
- **T3:** Chạy đồng bộ lại Lô 0 (`ahri,fiora,leesin,jinx,thresh`) xác nhận `ahri.json` có **0 URL `game.gtimg.cn`**.

## Nhóm 2 — Hệ Token CSS Tactical Dark HUD & `InlineEntityText`
- **T4:** Cập nhật `src/index.css` thêm bộ biến `:root` gốc từ `wr-meta.com` (`--wrm2-canvas: #0c0f10`, `--wrm2-panel: #0e1214`, `--wrm2-panel2: #12181b`, `--wrm2-line: #263036`, `--wrm2-line-strong: #43515a`, `--wrm2-mint: #1cfb8c`, `--wrm2-cyan: #60f0ff`, `--wrm2-red: #ff1c5c`, `--wrm2-yellow: #ffbc00`, `--wrm2-green: #2bff65`) và lớp `.wrm2-grid-header` vẽ nền lưới kỹ thuật 24px mảnh.
- **T5:** Tạo `src/shared/InlineEntityText.tsx` gắn icon 16×16 nội tuyến + tên màu nổi bật cho từng trang bị/ngọc xuất hiện trong `MẸO KHỞI ĐẦU`, `MẸO LÊN ĐỒ` và đoạn mở đầu `BẢNG NGỌC`.

## Nhóm 3 — Vá Toàn Bộ 7 Lỗi Trực Quan Trên UI
- **T6:** Cập nhật `src/features/champion-guide/ChampionDetailPage.tsx`:
  - Dựng Hero Header chuẩn `.champ-profile-hero`: splash nền rõ nét, đủ vai trò (`heroRolesVi`), **khối 6 ô chỉ số Meta thật (`heroMetaStats`)** bên phải, dải **5 icon kỹ năng dùng ảnh `wr-meta.com`** — bấm vào mở **thẻ xem nhanh kỹ năng ngay dưới Hero (`heroQuickSkillIdx`)** có nút chuyển sang xem Video ở tab DNA.
  - Thanh 8 tab ngang dùng đường viền `#263036` + thanh phát quang `#1cfb8c` + nền `.wrm2-grid-header`.
- **T7:** Cập nhật `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`:
  - Đảo ưu tiên ảnh `item.iconUrl || dictIt?.iconUrl`, `rn.iconUrl || dictRn?.iconUrl`, `sp.iconUrl || dictSp?.iconUrl` (không bao giờ để `game.gtimg.cn` ghi đè ảnh `wr-meta.com`!).
  - Đổi cụm 4 nhóm trang bị từ `lg:grid-cols-4` sang dải ngang cân đối (`flex flex-wrap xl:flex-nowrap`) chia tỉ lệ theo số món — **hết 100% lỗi rớt dòng `Kiếm Tai Ương` và dấu `+` lơ lửng**.
  - Dùng `<InlineEntityText />` cho `MẸO KHỞI ĐẦU`, `MẸO LÊN ĐỒ`, `runeIntroVi`.
  - Bảng `Thứ Tự Nâng Kỹ Năng`: đủ 5 hàng (`P, Q, W, E, R`) có icon kỹ năng nét, kẻ lưới dọc `#263036`, mỗi phím có khung viền màu riêng (`Q` `#ffbc00`, `W` `#60f0ff`, `E` `#2bff65`, `R` `#ff1c5c`).
  - Tab `DNA & Kỹ Năng`: đặt `01 / CHỈ SỐ CƠ BẢN` và `02 / HỒ SƠ LỐI CHƠI` (kèm điểm `100/100`, `33/100`, `67/100`) **2 cột song song (`lg:grid-cols-12`)**.
- **T8:** Cập nhật `src/features/champion-guide/ChampionCounterAndSynergySection.tsx`:
  - Đảo ưu tiên ảnh `it.iconUrl || dictIt?.iconUrl` cho Đồ Khắc Chế và `wm.matchupAvatarMap?.[champ.id] || champ.avatarUrl` cho thẻ chân dung tướng Kèo Khắc Chế & Cộng Hợp (hết 100% ô đen/vỡ ảnh!).
- **T9:** Cập nhật `src/shared/Layout.tsx` dùng nền chuẩn `--wrm2-canvas` / `#0a0e13` (bảo toàn khóa `tests/30`) và ẩn nhãn bản vá cũ `7.0c` khi bị lệch bản mới.

## Nhóm 4 — Kiểm Định & Chụp Xác Minh Trực Quan Bản Live
- **T10:** Chạy `npx tsc --noEmit`, `npm test` (31/31 PASS), `npm run build`, 0 CJK, 0 `"0% AI"`, **27/27 khóa SHA-256 nguyên vẹn**.
- **T11:** Viết báo cáo hội tụ Spec 017, đẩy GitHub, kiểm tra GitHub Actions `success`, kiểm tra trực tiếp bản live đảm bảo **0 ảnh lỗi `game.gtimg.cn`**.
