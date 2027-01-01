# CONVERGE REPORT 027 — Vá Triệt Để Icon Kỹ Năng & Nội Tại Trên Đủ 8/8 Tab Nhỏ + Đồng Bộ Skill `/wr`

- **Ngày hoàn tất:** 2027-01-01
- **Spec:** `docs/specs/027-skill-passive-icons-all-8-tabs.md`
- **Test Lock (BẤT BIẾN):** `tests/41-skill-passive-icons-all-8-tabs.test.ts`
- **SHA-256 Trước = Sau:** `19C03A79F5FB652A6191EE641F64C557AEC4AC563475ADDFDC8A4DABA3B3EEE1` (khớp 100%, `git diff --stat tests/` rỗng)

## 1. Kết Quả Kiểm Chứng
| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| `npx tsc --noEmit` | **PASS (0 lỗi)** | Không lỗi kiểu trên toàn bộ `src/` |
| `tests/41` (HTML Render Thật `renderToStaticMarkup`) | **4/4 PASS** | Khớp HOA/thường `nameEn`, cụm tiếng Việt `Nội tại`/`Chiêu cuối`/`Chiêu 1-3`, chống lặp đôi icon (chỉ đúng 1 `<img>`), phủ đủ 8/8 tab |
| Toàn bộ bộ kiểm thử Vitest | **41/41 suites PASS (165/165 tests)** | 0 hồi quy trên toàn bộ 40 suite khóa trước |
| `npm run build` (Vite + PWA) | **PASS (3.26s)** | `dist/sw.js`, `dist/build-version.json` sạch |
| Skill **`wr`** (3 thư mục + Dashboard) | **SYNCED 100%** | SHA-256 `1D6107A29F9995DDF33BE3116FD8F66061D1FC0710DDFCCC7757628251ED5EA6` khớp `.gemini`, `.agents`, `.claude` + rebuild `SKILL\index.html` |

## 2. Những Gì Đã Sửa
1. **`src/shared/InlineSkillText.tsx`:** Viết mới bộ tách 2 tầng `findSkillSpans` (Tầng 1 `giu` không phân biệt HOA/thường cho `nameEn` ALL CAPS như `PYROMANIA`/`DISINTEGRATE`/`STEEL TEMPEST` → `[Icon][Key] Tên Việt`, bí danh sau `:` như `Tibbers`, cụm tiếng Việt `Nội tại`/`Chiêu 1-4`/`Chiêu cuối`/`Tuyệt kỹ`, cụm ghép `Nội tại (P) <Tên>` chống lặp đôi icon; Tầng 2 `gu` phân biệt HOA/thường chặt cho `(P/Q/W/E/R[123]?)` và `(AA)`/`(eAA)`), thêm `loading="lazy"` cho thẻ `<img>` kỹ năng để tránh React 19 SSR preload thừa.
2. **`src/features/champion-guide/ChampionDetailPage.tsx`:** Truyền `inlineSkills={inlineSkills}` và `guideEntities={guideEntities}` vào cả Tab 4 (`Khắc Chế`) và Tab 5 (`Đồ Khắc Chế`).
3. **`src/features/champion-guide/ChampionCounterAndSynergySection.tsx`:** Nâng cấp `grp.groupDescVi`, `selectedCounterItem.shortEffectVi`, `passiveVi`, `tipsVi` sang `RichSkillText` 3 lớp.
4. **`src/features/champion-guide/ChampionWrMetaBuildSection.tsx`:** Nâng cấp `Mẹo Khởi Đầu`, `Mẹo Lên Đồ`, `Giới Thiệu Bảng Ngọc` và `selectedSpell.descriptionVi` (Tab 1) sang `RichSkillText` 3 lớp (giữ đầy đủ `Giày Thường` + màu nhánh ngọc + kỹ năng/nội tại).
5. **`src/features/champion-guide/ChampionGameplayGuideSection.tsx`:** Nâng cấp ngăn đọc thêm WRChina (Tab 7: `introVi`, `combosVi`, `proTipsVi`) sang `RichSkillText` truyền đủ `entities={guideEntities}`.
6. **Skill `/wr` (`SKILL.md` & `references/asset-urls-and-checklists.md`):** Ghi vĩnh viễn quy tắc Spec 027 (bộ ghép 2 tầng không phân biệt hoa/thường, cụm tiếng Việt Nội tại/Chiêu 1-3/Chiêu cuối chống lặp đôi, phủ 8/8 tab, kiểm chứng `renderToStaticMarkup` HTML thật) và đồng bộ đủ 3 thư mục + `build_dashboard.py`.
