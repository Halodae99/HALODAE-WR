# CONVERGE 011 — Báo Cáo Nghiệm Thu Hoàn Tất Quy Trình SDD 9/9 Bước (Bước 9/9 — CONVERGE)

- **Spec:** [011-3d-battle-arena-full-kits-and-item-passives.md](../specs/011-3d-battle-arena-full-kits-and-item-passives.md) (`Q1=A, Q2=A, Q3=A`)
- **Plan / Checklist / Tasks / Analyze / Test Lock:** Đã thông qua đủ **5/5 Cổng duyệt PO** trước khi viết bất kỳ dòng mã nguồn hay cài gói `three` nào.
- **Trạng thái:** **HOÀN TẤT 9/9 BƯỚC SDD & ĐÃ XÁC MINH XANH TOÀN BỘ (`25/25` bộ test · `106/106` ca test PASS · `21/21` SHA-256 khóa bất biến)**

---

## 1. Hạng Mục Đã Bàn Giao Thực Tế

1. **Đồng bộ 720 Công Thức Kỹ Năng Thật (`144 tướng × 5 chiêu P/1/2/3/R`):**
   - Nâng cấp `scripts/sync/adapters/wiki-adapter.ts` kéo 15 lô MediaWiki API (`Template:WR Data <Champion>/I,1,2,3,4`, `&redirects=1`, 4 luồng song song) → lưu đủ `720` `skillKits` vào `public/data/mechanics-wiki.json` (`0` chữ Trung Quốc, giữ nguyên 100% `baseStats`, `fullStats` Lv 1–15 & `loadouts` đã kiểm chứng ở Spec 009).
2. **Hoàn thiện 28 Nội tại Trang bị / Giày / Phù phép & 12 Ngọc Siêu Cấp:**
   - `src/core/combat-sim/effects-registry.ts`, `stat-builder.ts`, `tick-simulator.ts`: bổ sung đầy đủ **+15 nội tại mới** (`Vọng Âm Luden`, `Rìu Đen`, `Nguyệt Đao`, `Vũ Điệu Tử Thần`, `Giáp Tâm Linh`, `Giáp Thiên Nhiên`, `Vương Miện Suy Vong`, `Súng Hải Tặc`, `Giáo Thiên Ly`, `Trái Tim Khổng Thần`, `Khiên Thái Dương`, `Búa Rìu Sát Thần`, `Thú Tượng Thạch Giáp`, `Giày Thép Gai`, `Giày Thủy Ngân`) và **+5 Ngọc Siêu Cấp mới** (`Sẵn Sàng Tấn Công`, `Bước Chân Thần Tốc`, `Thu Thập Hắc Ám`, `Hộ Vệ`, `Tăng Tốc Pha` + `Dư Chấn`).
   - Xử lý trọn vẹn biên lỗi `S3`: chảy máu Vũ Điệu Tử Thần chống vòng lặp vô hạn (`isBleedTick`), Súng Hải Tặc không kết liễu mục tiêu đang `undying` hoặc `stasis`, Rìu Đen tối đa 6 tầng (`-24%` giáp), Giày Thép Gai `-12%` đánh tay, Giày Thủy Ngân `-12%` phép & `-35%` thời lượng CC cứng.
3. **Phân bổ cấp chiêu `Lv 1→15` & 29 Bộ Cơ Chế Tướng Đặc Thù (`src/core/combat-sim/champion-kits.ts`):**
   - `Lv 1..4` không mở Chiêu Cuối (`R = 0`); mở `R` đúng mốc `Lv 5 / 9 / 13`.
   - 29 cơ chế đặc thù hoạt động trực tiếp trong `tick-simulator.ts`: `Tryndamere` R bất tử 5s dùng được cả khi bị choáng, `Kayle`/`Kindred` bất tử, `Yasuo`/`Yone` x2 chí mạng trần `100%` & `Tường Gió` chắn đạn xa, `Aatrox` Q hất tung trục `Z` & R `+25%` SMCK `+40%` hồi máu, `Blitzcrank`/`Thresh`/`Nautilus` kéo thật tọa độ 3D kẹp biên `[60..940]×[60..360]`, `Master Yi` Q miễn chỉ định & E Sát thương Chuẩn, `Vayne` W chuẩn, `Darius`/`Garen` R chuẩn, `Zed` R nổ trễ 3s, `Syndra` R tích cầu, `Ahri` Q boomerang Phép+Chuẩn, `Evelynn` R kết liễu, `Sivir` W nảy & E Khiên Chống Phép, `Lucian` bắn 2 phát, `Shyvana` Hóa Rồng, `Malphite`/`Amumu`/`Orianna`/`Leona` CC AoE, `Soraka`/`Lulu`/`Janna`/`Nami` bảo kê chủ lực.
4. **Sân Đấu Giả Lập Giao Tranh 3D WebGL (`src/features/match-assistant/BattleArena3D.tsx`):**
   - Cài đặt `three` + `@types/three` và tải lười qua `React.lazy` + `Suspense` trong `TacticalSimulatorPanel.tsx` → tách thành chunk riêng `BattleArena3D-*.js` (`149.65 KB gzip`), giữ trang chính khởi động nhanh.
   - 3 chế độ góc nhìn nhanh **`3D Nghiêng` (mặc định) | `3D Trên Cao` | `2D Cổ Điển`**, kéo xoay/zoom camera mượt trên iPad & PC, 16 hiệu ứng VFX 3D trục `Z`, số sát thương 3 màu + nhãn tên chiêu bật/tắt (`Q2=A`), tự lùi mượt về `BattleArena2D` khi tắt/mất WebGL (`webglcontextlost`) & `dispose()` sạch VRAM khi unmount.

---

## 2. Bằng Chứng Xác Minh Thực Tế

| Hạng mục kiểm chứng | Kết quả thực tế |
|---|---|
| `npx tsc --noEmit` | **0 lỗi** (`TSC_EXIT=0`) |
| `npm test` (Vitest toàn dự án) | **25/25 bộ test · 106/106 ca test PASS** (`1.28s`) |
| `npm run build` (Vite + PWA) | **Thành công (`4.50s`)**, tách riêng chunk tải lười `BattleArena3D-*.js` (`149.65 KB gzip`) |
| Kiểm tra ký tự tiếng Trung (`public/data/*.json`) | **`0` ký tự tiếng Trung** trên toàn bộ `11/11` tệp dữ liệu |
| Kiểm tra chuỗi cấm `"0% AI"` (`src/**/*.tsx`) | **`0` lần xuất hiện** |
| Đối chiếu mã băm SHA-256 tệp test đã khóa | **`21/21` khớp tuyệt đối (`MISMATCH = 0`)** |
