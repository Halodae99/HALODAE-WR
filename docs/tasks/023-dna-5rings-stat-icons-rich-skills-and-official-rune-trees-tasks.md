# TASKS 023 — Danh Sách Đầu Việc Chi Tiết

| Mã | Đầu việc | Tệp đích | Tiêu chí xong |
|---|---|---|---|
| **T23.1** | Viết & xác nhận TDD RED cho `tests/37`, khóa SHA-256 vào manifest | `tests/37-dna-5rings-stat-icons-rich-skills-and-official-rune-trees.test.ts`, `docs/tasks/023-test-lock-manifest.md` | 4/4 test FAIL đúng mục tiêu, chốt SHA-256 |
| **T23.2** | Nhúng đường path SVG gốc từ `wr-meta.com` (`rune-sorcery`, `rune-precision`, `rune-resolve`, `rune-domination`) vào `RuneTreeIconSvg`, bổ sung `WRMETA_STAT_ICON_URLS` (13 icon `.webp` gốc) & `PlaystyleAxisIconSvg` (4 icon) | `src/shared/WrMetaIcons.tsx` | 4/4 đường path SVG gốc + 13 URL stat `.webp` + 4 icon Lối Chơi |
| **T23.3** | Xây `RichSkillText` bọc trên `InlineSkillText` để tự động tô màu & chèn icon chỉ số gốc (`ap.webp`, `ad.webp`, `Heal_power_icon.webp`, `perlevel.webp`, `ar.webp`, `mres.webp`, `ms.webp`) cho Mô Tả & Mẹo Kỹ Năng mà không phá icon `(Q)/(W)/(E)/(R)` | `src/shared/InlineSkillText.tsx` | Nổi bật màu + icon trong cả Mô Tả & Mẹo Kỹ Năng giống Ảnh 2 |
| **T23.4** | Nâng 2 Radar DNA lên 5 vòng `[0.2, 0.4, 0.6, 0.8, 1]`, gắn 10 icon chỉ số `.webp` + 4 icon `PlaystyleAxisIconSvg` (3 xanh `#1cfb8c`, Độ Khó `#ff1c5c`), dùng `RichSkillText` + icon `cdr.webp`/`Mana.webp`, và chỉnh vòng đầu nhánh Bảng Ngọc đơn dày `h-6 w-6` | `src/features/champion-guide/ChampionWrMetaBuildSection.tsx` | Khớp 100% 6 ảnh đối chiếu của chủ dự án |
| **T23.5** | Chạy `tsc --noEmit`, `37/37` Vitest, `npm run build`, xác minh `33/33` khóa SHA-256, viết `converge`, push & xác minh GitHub Actions `conclusion=success` + live HTTP 200 | `docs/tasks/023-dna-5rings-stat-icons-rich-skills-and-official-rune-trees-converge.md` | 37/37 PASS, 33/33 lock nguyên vẹn, CI `success` & live HTTP 200 |
