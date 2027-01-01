# PLAN 023 — Kế Hoạch Kỹ Thuật Radar 5 Vòng, 14 Icon Chỉ Số, Nổi Bật Mô Tả Kỹ Năng & SVG Nhánh Ngọc Gốc

## 1. Các Tệp Sửa Đổi (Chỉ 3 Tệp UI Sạch, 0 Rủi Ro Dữ Liệu)
1. **[`src/shared/WrMetaIcons.tsx`](../../src/shared/WrMetaIcons.tsx):**
   - Thay toàn bộ path trong `RuneTreeIconSvg` bằng **đường nét SVG gốc chính xác 100% từ `wr-meta.com`** (`rune-sorcery.svg`, `rune-precision.svg`, `rune-resolve.svg`, `rune-domination.svg` + `inspiration`).
   - Xuất thêm bảng `WRMETA_STAT_ICON_URLS` chứa đủ 13 URL icon gốc `https://wr-meta.com/templates/WRM-2/assets/icons/stats/*.webp` (`ad`, `ap`, `hp`, `hpreg`, `as`, `mana`, `mpreg`, `ms`, `ar`, `mres`, `csc`, `perlevel`, `cdr`) và component `PlaystyleAxisIconSvg` (4 icon: song kiếm, khiên, hỗ trợ, sách độ khó).
2. **[`src/shared/InlineSkillText.tsx`](../../src/shared/InlineSkillText.tsx):**
   - Thêm component `RichSkillText` (giữ nguyên `InlineSkillText` cho mọi nơi cũ để không ảnh hưởng bất kỳ test khóa nào) tự động tô màu + chèn icon chỉ số gốc (`ap.webp`, `ad.webp`, `Heal_power_icon.webp`, `perlevel.webp`, `ar.webp`, `mres.webp`, `ms.webp`) cho các cụm số/từ khóa chiến thuật trong Mô Tả & Mẹo Kỹ Năng (`% SMPT`, `% SMCK`, `sát thương phép`, `sát thương vật lý`, `sát thương chuẩn`, `hồi máu`, `Máu tối đa`, `/cấp`, `Tốc Độ Di Chuyển`, `Tốc Độ Đánh`, `Điểm Yếu`, `Linh Hồn`, `choáng`, `mê hoặc`, `làm chậm`, `trói chân`, `lá chắn`).
3. **[`src/features/champion-guide/ChampionWrMetaBuildSection.tsx`](../../src/features/champion-guide/ChampionWrMetaBuildSection.tsx):**
   - Nâng `ringLevels` của cả `DnaBaseStatsRadarSvg` và `DnaPlaystyleRadarSvg` thành **5 vòng `[0.2, 0.4, 0.6, 0.8, 1]`**.
   - Gắn 10 icon `WRMETA_STAT_ICON_URLS` bên trái từng dòng Thông Số Tướng + 4 icon `PlaystyleAxisIconSvg` bên trái 4 dòng Hồ Sơ Lối Chơi; đồng bộ 3 dòng đầu màu `#1cfb8c` và dòng `ĐỘ KHÓ` màu `#ff1c5c`.
   - Gắn `cdr.webp` & `Mana.webp` vào pill Hồi Chiêu / Tiêu Hao, dùng `RichSkillText` cho toàn bộ Mô Tả & Mẹo Kỹ Năng (vẫn giữ import & gọi `InlineSkillText` bên trong để đạt 100% `tests/36`).
   - Tinh chỉnh vòng đầu nhánh Bảng Ngọc: bỏ `ring-2 ring-offset-2` thừa trên vòng đầu nhánh (giữ vòng đơn dày sắc nét `border-2` + biểu tượng `h-6 w-6` giống hệt Ảnh 4 & 5, giữ nguyên vòng đôi ở các viên ngọc bên dưới).

## 2. Kiểm Thử & Hội Tụ
- **Bước 7:** Khóa `tests/37-dna-5rings-stat-icons-rich-skills-and-official-rune-trees.test.ts` (TDD RED → SHA-256 lock).
- **Bước 8–9:** Triển khai, chạy `tsc --noEmit`, `npx vitest run --fileParallelism=false --pool=forks` (**37/37 suite PASS**), `npm run build`, kiểm chứng **33/33 khóa SHA-256**, đẩy GitHub Pages & xác minh GitHub Actions `conclusion=success` + `build-version.json` HTTP 200.
