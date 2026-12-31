# CONVERGE REPORT — SPEC 017: Khớp Pixel & UI/UX Tactical Dark HUD 100% Với `wr-meta.com/1-ahri.html`

**Ngày hoàn tất:** 2026-12-31  
**Trạng thái:** **HOÀN TẤT 9/9 BƯỚC SDD · TẤT CẢ 5 CỔNG DUYỆT ĐẠT · 31/31 BỘ TEST PASS (125/125) · 27/27 KHÓA SHA-256 NGUYÊN VẸN · 0 URL `game.gtimg.cn`**

---

## 1. Vá Dứt Điểm Toàn Bộ 7 Lỗi Trực Quan Bắt Được Trên Bản Live

1. **V1 — Xóa vĩnh viễn lỗi vỡ ảnh `ERR_BLOCKED_BY_ORB` (`game.gtimg.cn`):**
   - `public/data/champions/ahri.json`: **`AHRI_GTIMG_COUNT = 0`** — 100% 5 kỹ năng, 2 phép bổ trợ, trang bị khởi đầu/cốt lõi/giày/6 món + 6 món thay thế (`.wrm2-legacy-item-tip-heading`), 5 ngọc + 4 ngọc thay thế (gồm cả `Đốn Hạ`), 16/16 đồ khắc chế, và 27/27 ảnh chân dung tướng trong Kèo Khắc Chế / Cộng Hợp đều dùng ảnh AVIF/WEBP gốc từ `https://wr-meta.com/uploads/...`.
   - Đảo ưu tiên ảnh trên UI (`ChampionWrMetaBuildSection.tsx`, `ChampionCounterAndSynergySection.tsx`) dùng `item.iconUrl` / `wm.matchupAvatarMap` trước mọi fallback cũ.
2. **V2 — Hàng 4 cụm trang bị thẳng tắp 1 hàng ngang:**
   - Bỏ chia đều `lg:grid-cols-4`, thay bằng dải flex cân đối theo số lượng món (`xl:flex-nowrap`, `1.7 : 2 : 3.2 : 2`) — 3 món Cốt Lõi (`Đuốc Lửa Đen + Giày Năng Lượng + Kiếm Tai Ương`) nằm thẳng hàng không còn rớt dòng hay dư dấu `+`.
3. **V3 — Hero Header chuẩn `.champ-profile-hero`:**
   - Hiển thị đủ vai trò thật (`Sát Thủ` · `Pháp Sư`), bảng **6 ô chỉ số Meta thật** bên phải (`HẠNG A` · `50.77%` Thắng · `5.40%` Chọn · `0.34%` Cấm · `-6.00%` Xu hướng · `45` Điểm tướng · `Kim Cương+`), bỏ nhãn lệch `Bản 7.0c` trên Header.
   - Bấm vào **5 icon kỹ năng `[P][Q][W][E][R]`** trên Hero mở ngay **hộp xem nhanh kỹ năng tại chỗ** (kèm nút `Xem video & mẹo` sang Tab DNA).
4. **V4 — Icon đồ/ngọc 16×16 nội tuyến trong câu TIPS (`src/shared/InlineEntityText.tsx`):**
   - Toàn bộ `MẸO KHỞI ĐẦU`, `MẸO LÊN ĐỒ` và đoạn mở đầu `BẢNG NGỌC` hiển thị icon nhỏ + màu nổi bật ngay trước tên từng trang bị/ngọc y hệt `wr-meta.com`.
5. **V5 — Bảng Thứ Tự Nâng Kỹ Năng 5 hàng & viền màu từng phím:**
   - Có đủ hàng Nội tại `P` trên cùng + 4 hàng `Q/W/E/R`, kẻ lưới dọc `#263036`, khung viền màu chuẩn (`Q` vàng `#ffbc00`, `W` cyan `#60f0ff`, `E` xanh `#2bff65`, `R` đỏ `#ff1c5c`).
6. **V6 — Tab DNA & Kỹ Năng 2 cột song song:**
   - Đặt `01 / CHỈ SỐ CƠ BẢN` (10 chỉ số kéo Lv 1→15) song song cạnh `02 / HỒ SƠ LỐI CHƠI` (4 trục điểm `.../100`).
7. **V7 — Hệ Token CSS Tactical Dark HUD gốc của `wr-meta.com` (`src/index.css`):**
   - Khai báo chuẩn `:root` (`--wrm2-canvas: #0c0f10`, `--wrm2-panel: #0e1214`, `--wrm2-line: #263036`, `--wrm2-mint: #1cfb8c`, `--wrm2-red: #ff1c5c`, `--wrm2-yellow: #ffbc00`, `--wrm2-cyan: #60f0ff`), nền lưới kỹ thuật 24px `.wrm2-grid-header` và thanh sáng neon `.wrm2-neon-tab-active`.

---

## 2. Bằng Chứng Kiểm Định Tự Động

| Hạng mục kiểm tra | Kết quả thực tế |
|---|---|
| Đồng bộ Lô 0 (5 tướng: `ahri, fiora, jinx, leesin, thresh`) | **PASS** — `5/5 OK`, `0` cảnh báo, `AHRI_GTIMG_COUNT = 0` |
| TypeScript (`npx tsc --noEmit`) | **PASS** — `0` lỗi |
| Unit & Regression Tests (`npm test`) | **PASS** — **`31/31` bộ test · `125/125` test PASS** (gồm `tests/31` 3/3 PASS) |
| Production Build + PWA (`npm run build`) | **PASS** — Vite built in `5.71s`, `BattleArena3D` tách riêng (`589.49 kB`), `sw.js` & `build-version.json` sinh đầy đủ |
| Kiểm tra 0 chữ Trung Quốc (`public/data/**/*.json`) | **PASS** — `18` tệp JSON, **`0` ký tự CJK** |
| Kiểm tra 0 chuỗi `"0% AI"` (`src/**/*.tsx`) | **PASS** — `28` tệp TSX, **`0` vi phạm** |
| Toàn vẹn 27 tệp Test Khóa SHA-256 (`docs/tasks/017-test-lock-manifest.md`) | **PASS** — **`27/27` tệp khớp tuyệt đối (`MISMATCHES: 0`)** |
