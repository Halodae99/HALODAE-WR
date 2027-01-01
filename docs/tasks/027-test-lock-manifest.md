# TEST LOCK MANIFEST 027 — Vá Triệt Để Icon Kỹ Năng & Nội Tại Trên Đủ 8/8 Tab Nhỏ

- **Ngày khóa:** 2027-01-01
- **Spec:** `docs/specs/027-skill-passive-icons-all-8-tabs.md`
- **File test bị khóa (IMMUTABLE):** `tests/41-skill-passive-icons-all-8-tabs.test.ts`
- **SHA-256:** `19C03A79F5FB652A6191EE641F64C557AEC4AC563475ADDFDC8A4DABA3B3EEE1`
- **Lệnh kiểm thử TDD RED:** `npx vitest run tests/41-skill-passive-icons-all-8-tabs.test.ts --pool=forks`
- **Kết quả TDD RED xác thực (`3 failed | 1 passed`):**
  - `C27.1` **RED (FAILED):** `RichSkillText` không bắt `Disintegrate`, `Pyromania`, `Summon: Tibbers`, `Tibbers`, `Steel Tempest`, `Last Breath` (do `nameEn` trong JSON là chữ HOA `DISINTEGRATE` mà regex đang phân biệt hoa/thường `'gu'`).
  - `C27.2` **RED (FAILED):** Cụm tiếng Việt `"nội tại"`, `"chiêu 1"`, `"chiêu 2"`, `"chiêu 3"`, `"chiêu cuối"` chưa gắn `<img>` kỹ năng/nội tại và chưa chống lặp đôi icon.
  - `C27.3` **GREEN (PASSED — Baseline regression guard):** Kết hợp đủ 3 lớp `Q3` + `eAA` + `AA` + Trang bị/Phép + Hiệu ứng.
  - `C27.4` **RED (FAILED):** `ChampionCounterAndSynergySection.tsx` (Tab 5 Đồ Khắc Chế / Tab 4 Khắc Chế), `selectedSpell.descriptionVi` (Tab 1), và ngăn phụ WRChina (Tab 7) chưa dùng `RichSkillText` với đủ `inlineSkills` & `guideEntities`.

## Cam Kết Bất Biến
Tuyệt đối **KHÔNG sửa** `tests/41-skill-passive-icons-all-8-tabs.test.ts` hay bất kỳ file khóa `tests/01..40` nào trong suốt Bước 8–9. Sau khi hoàn thành Bước 8, SHA-256 của `tests/41` phải khớp 100% và toàn bộ **41/41 suites** phải PASS, kèm đồng bộ toàn bộ quy tắc mới vào skill **`wr`** (cả 3 thư mục `.gemini`, `.agents`, `.claude` + rebuild dashboard `SKILL\index.html`).
