# Tasks 027 — Vá Triệt Để Icon Kỹ Năng & Nội Tại Trên Đủ 8/8 Tab Nhỏ + Cập Nhật Skill `/wr`

| ID | Nhiệm vụ | Tệp đích | Checklist |
|---|---|---|---|
| **T27.1** | Viết bộ phân tách 2 tầng (`giu` không phân biệt HOA/thường cho `nameEn`, `nameVi`, `Nội tại`, `Chiêu cuối`/`Tuyệt kỹ`, `Chiêu 1/2/3`, tên sau dấu `:` + `gu` phân biệt HOA cho `(P/Q/W/E/R[123]?)`, `AA`, `eAA`), chống lặp đôi icon liền nhau | `src/shared/InlineSkillText.tsx` | C27.1, C27.2, C27.3 |
| **T27.2** | Truyền `inlineSkills` + `guideEntities` xuống `ChampionCounterAndSynergySection` (Tab 4 & 5) và dùng `RichSkillText` cho mô tả nhóm khắc chế & chi tiết đồ khắc chế | `src/features/champion-guide/ChampionDetailPage.tsx`, `src/features/champion-guide/ChampionCounterAndSynergySection.tsx` | C27.4 |
| **T27.3** | Nâng cấp `selectedSpell.descriptionVi` (Tab 1) & ngăn đọc thêm WRChina (Tab 7) sang `RichSkillText` 3 lớp (giữ tương thích `tests/28`, `tests/36`) | `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`, `src/features/champion-guide/ChampionGameplayGuideSection.tsx` | C27.4 |
| **T27.4** | Ghi đầy đủ các lưu ý & quy chuẩn Spec 027 vào Skill `/wr` (`SKILL.md` + `references/asset-urls-and-checklists.md`), đồng bộ cả 3 thư mục (`.gemini`, `.agents`, `.claude`) và chạy `build_dashboard.py` | `C:\Users\HaloDae\.gemini\config\skills\wr\SKILL.md` (+ `.agents`, `.claude`, `index.html`) | C27.5 |
| **T27.5** | Chạy `tsc`, 41/41 bộ test Vitest, `npm run build`, SHA-256 lock check, viết Converge 027, push `main` và xác nhận GitHub Actions `success` + live `build-version.json` HTTP 200 | `docs/tasks/027-...-converge.md` | C27.5 |
