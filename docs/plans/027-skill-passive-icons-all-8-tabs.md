# Plan 027 — Vá Triệt Để Icon Kỹ Năng & Nội Tại Trên Đủ 8/8 Tab Nhỏ Của Trang Tướng

**Spec:** [027-skill-passive-icons-all-8-tabs.md](../specs/027-skill-passive-icons-all-8-tabs.md)
**Checklist:** [027-skill-passive-icons-all-8-tabs.md](../checklists/027-skill-passive-icons-all-8-tabs.md)

---

## 1. Phạm vi Chỉnh sửa (Chỉ 5 tệp `src/` gọn sạch + cập nhật Skill `/wr`)

1. **`src/shared/InlineSkillText.tsx`:**
   - Viết bộ phân tách token 2 tầng rõ ràng (`tokenizeSkillsAndAttacks`):
     - **Tầng 1 (Không phân biệt hoa/thường `giu`):** Khớp gộp nguyên cụm để chống lặp đôi icon ngay từ gốc:
       - `(?:Nội tại\s*)?\(P\)(?:\s*<nameVi>)?` | `Nội tại(?:\s+<nameVi>)?` → 1 cụm `[Icon P][P] ...`
       - `(?:Chiêu cuối\s*|Tuyệt kỹ\s*)?\(R[123]?\)(?:\s*<nameVi>)?` | `(?:Chiêu cuối|Tuyệt kỹ)(?:\s+<nameVi>)?` → 1 cụm `[Icon R][R] ...`
       - `(?:Chiêu\s*1\s*)?\(Q[123]?\)(?:\s*<nameVi>)?` | `Chiêu\s*1(?:\s+<nameVi>)?` → 1 cụm `[Icon Q][Q] ...`
       - `(?:Chiêu\s*2\s*)?\(W[123]?\)(?:\s*<nameVi>)?` | `Chiêu\s*2(?:\s+<nameVi>)?` → 1 cụm `[Icon W][W] ...`
       - `(?:Chiêu\s*3\s*)?\(E[123]?\)(?:\s*<nameVi>)?` | `Chiêu\s*3(?:\s+<nameVi>)?` → 1 cụm `[Icon E][E] ...`
       - Mọi `sk.nameEn` (không phân biệt hoa/thường: `"DISINTEGRATE"` khớp `"Disintegrate"` → `[Icon Q][Q] Hỏa Cầu`!), mọi `sk.nameVi` (không phân biệt hoa/thường), và phần tên riêng sau dấu `:` (vd `Tibbers` từ `Triệu Hồi: Tibbers`).
     - **Tầng 2 (Phân biệt hoa/thường `gu`):** Khớp `(P/Q/W/E/R[123]?)`, phím IN HOA đứng độc lập `P/Q/W/E/R[123]?`, `(eAA)`/`eAA` (`eaa.webp`), `(AA)`/`AA` (`aa.png`).
   - Áp dụng bộ phân tách mới cho cả `RichSkillText` và `InlineSkillText`!
2. **`src/features/champion-guide/ChampionDetailPage.tsx`:**
   - Truyền `inlineSkills={inlineSkills}` và `guideEntities={guideEntities}` xuống `ChampionCounterAndSynergySection` (cả Tab 4 `counters` & Tab 5 `counter-items`).
3. **`src/features/champion-guide/ChampionCounterAndSynergySection.tsx`:**
   - Nhận `inlineSkills` & `guideEntities`; render `groupDescVi`, `selectedCounterItem.passiveVi`, `selectedCounterItem.tipsVi` bằng `RichSkillText` 3 lớp.
4. **`src/features/champion-guide/ChampionWrMetaBuildSection.tsx`:**
   - Nâng cấp `selectedSpell.descriptionVi` sang `RichSkillText`; đồng thời đảm bảo `Mẹo Khởi Đầu`, `Mẹo Lên Đồ`, `Giới Thiệu Bảng Ngọc` vẫn vượt mọi assertion `InlineEntityText` cũ (như `tests/36`) trong khi cũng hỗ trợ tô sáng kỹ năng & hiệu ứng nếu có!
5. **`src/features/champion-guide/ChampionGameplayGuideSection.tsx`:**
   - Nâng cấp ngăn đọc thêm WRChina trong Tab 7 (`Mẹo Chơi`) sang `RichSkillText` (giữ 1 tham chiếu `InlineSkillText` tương thích `tests/28` mà không mất icon trên UI).
6. **Cập nhật Skill `/wr`:** Ghi thêm quy tắc bắt buộc vào `wr/SKILL.md` (đồng bộ 3 nơi + chạy `build_dashboard.py`).

## 2. Chiến lược Test Lock (`tests/41`) — Kiểm định HTML Render Thật!
- Dùng `renderToStaticMarkup` từ `react-dom/server` chạy thật `RichSkillText` trên dữ liệu thật của **`annie.json`, `yasuo.json`, `fiora.json`, `ahri.json`** để chứng minh 100% HTML sinh ra có đúng `<img src="...">`:
  - `C27.1`: Khớp không phân biệt hoa/thường `nameEn` (`"Disintegrate"` vs `"DISINTEGRATE"`, `"Pyromania"` vs `"PYROMANIA"`, `"Steel Tempest"` vs `"STEEL TEMPEST"`) sinh ra cả thẻ `<img src="...iconUrl...">` LẪN tên tiếng Việt (`Hỏa Cầu`, `Hỏa Cuồng`, `Bão Kiếm`) và KHÔNG để sót chữ `"Disintegrate"` / `"Pyromania"`.
  - `C27.2`: Khớp cụm tiếng Việt **`Nội tại`**, **`Chiêu cuối`**, **`Chiêu 1/2/3`** sinh ra đúng `<img src="...">` của Nội tại `P` / Chiêu cuối `R` / `Q/W/E`, và **không lặp đôi 2 ảnh** khi câu viết `"Nội tại (P) Vũ Điệu Kiếm Sư"` hay `"Chiêu Cuối (R) Phi Hồ"`.
  - `C27.3`: Khớp đồng thời đủ 3 lớp trong 1 câu (`eAA` → `eaa.webp`, `AA` → `aa.png`, `(Q3)` → icon Q, `Đồng Hồ Cát Zhonya` → icon đồ, `Tốc Biến` → icon phép, `làm choáng` / `85% SMPT` → màu + icon stat).
  - `C27.4`: Đủ 8/8 tab (`ChampionDetailPage`, `ChampionWrMetaBuildSection`, `ChampionCounterAndSynergySection`, `ChampionGameplayGuideSection`) đều truyền đủ `inlineSkills` + `guideEntities` và dùng `RichSkillText`.
