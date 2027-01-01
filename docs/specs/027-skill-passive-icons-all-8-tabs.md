# Spec 027 — Vá Triệt Để Lỗi Nhận Diện Icon Kỹ Năng & Nội Tại Trên Đủ 8/8 Tab Nhỏ Của Trang Tướng

**Mã Spec:** `027`
**Trạng thái:** Chờ duyệt Gate 1 (Spec + Plan + Checklist)
**Tuân thủ:** `docs/constitution.md`, Skill `/wr` (`C:\Users\HaloDae\.gemini\config\skills\wr\SKILL.md`), bảo toàn 36/36 file test đã khóa (`tests/01..40`).

---

## 1. 4 Nguyên nhân gốc vừa bắt được tại hiện trường

Qua kiểm tra trực tiếp `src/shared/InlineSkillText.tsx`, `ChampionCounterAndSynergySection.tsx`, `ChampionWrMetaBuildSection.tsx`, `ChampionGameplayGuideSection.tsx` và dữ liệu thực `annie.json`, `yasuo.json`, `fiora.json`, `ahri.json`:

1. **Lỗi cờ Regex phân biệt hoa/thường (`'gu'` thiếu `'i'`) làm trượt 100% tên kỹ năng tiếng Anh trên 144 tướng:**
   - Trong dữ liệu WR-Meta của cả 144 tướng, `ab.nameEn` lưu **IN HOA TOÀN BỘ** (`"PYROMANIA"`, `"DISINTEGRATE"`, `"INCINERATE"`, `"MOLTEN SHIELD"`, `"SUMMON: TIBBERS"`, `"STEEL TEMPEST"`, `"LAST BREATH"`).
   - Trong khi văn bản hướng dẫn viết dạng Title Case (`"Pyromania"`, `"Disintegrate"`, `"Steel Tempest"`, `"Last Breath"`). Do `InlineSkillText.tsx` chạy `new RegExp(..., 'gu')` phân biệt hoa/thường nên **KHÔNG KHỚP ĐƯỢC BẤT KỲ TÊN CHIÊU TIẾNG ANH NÀO** (và cũng trượt luôn tên chiêu tiếng Việt khi viết chữ thường trong câu!).
2. **Chưa ghép icon cho các cụm từ chỉ Nội Tại & Kỹ Năng bằng tiếng Việt:**
   - Văn bản hướng dẫn tiếng Việt của cả 144 tướng gọi rất nhiều cụm như **`Nội tại`** / **`nội tại`** (Annie 4 lần, Fiora 3 lần, Yasuo 1 lần, Ahri 1 lần), **`Chiêu cuối`** / **`chiêu cuối`** / **`tuyệt kỹ`** (Ahri 6 lần, Yasuo 4 lần, Fiora 2 lần), **`Chiêu 1`** / **`Chiêu 2`** / **`Chiêu 3`** — nhưng `RichSkillText` hoàn toàn chưa gắn icon `[Icon P][P]` cho `Nội tại`, `[Icon R][R]` cho `Chiêu cuối` hay `[Icon Q/W/E]` cho `Chiêu 1/2/3`!
3. **Còn 3 tab nhỏ / vùng chữ trong trang tướng CHƯA dùng `RichSkillText` 3 lớp:**
   - **Tab 5 (`Đồ Khắc Chế` — `ChampionCounterAndSynergySection.tsx`):** `groupDescVi`, `selectedCounterItem.passiveVi`, `selectedCounterItem.tipsVi` vẫn là chữ trắng trơn (chưa có `inlineSkills` + `guideEntities` + `RichSkillText`).
   - **Tab 1 (`Trang Bị & Ngọc` — `ChampionWrMetaBuildSection.tsx`):** `Mẹo Khởi Đầu`, `Mẹo Lên Đồ`, `Giới Thiệu Bảng Ngọc`, và hộp `selectedSpell.descriptionVi` chưa dùng `RichSkillText` 3 lớp (nên nếu nhắc `Nội tại` / `Chiêu cuối` / hiệu ứng trong 3 đoạn intro hay phép bổ trợ thì không hiện icon kỹ năng & hiệu ứng).
   - **Tab 7 (`Mẹo Chơi` — ngăn gập đọc thêm WRChina trong `ChampionGameplayGuideSection.tsx`):** Vẫn dùng `InlineSkillText` cũ thay vì `RichSkillText` 3 lớp.
4. **Cần kiểm định bằng render HTML thật (`renderToStaticMarkup`) trong `tests/41`:**
   - Không chỉ check chuỗi trong source code, `tests/41` sẽ **chạy thực thi `RichSkillText` thật** trên câu văn thật của `annie.json`, `yasuo.json`, `fiora.json`, `ahri.json` và xác nhận HTML sinh ra thực sự có đủ thẻ `<img src="<iconUrl>" />` cho:
     - `Pyromania` → `[Icon P][P] Hỏa Cuồng`
     - `Disintegrate` → `[Icon Q][Q] Hỏa Cầu`
     - `Nội tại` / `nội tại` → `[Icon P][P] Nội tại` (không lặp đôi icon khi đi liền `(P) Hỏa Cuồng`)
     - `Chiêu cuối` / `chiêu cuối` → `[Icon R][R] Chiêu cuối`
     - `Chiêu 1` / `Chiêu 2` / `Chiêu 3` → `[Icon Q/W/E]`
     - `Steel Tempest`, `Last Breath`, `(Q3)`, `(R1)`, `eAA` (`eaa.webp`), `AA` (`aa.png`), `Đồng Hồ Cát Zhonya`, `Tốc Biến`, `Thiêu Đốt`, `làm choáng`!

---

## 2. Yêu cầu Chức năng

- **FR27.1 — Tách 2 bước khớp chuẩn trong `src/shared/InlineSkillText.tsx` (áp dụng cho cả `RichSkillText` lẫn `InlineSkillText`):**
  - **Nhánh không phân biệt hoa/thường (`i`):** Khớp mọi `nameEn` (`DISINTEGRATE` khớp `Disintegrate` → `[Icon][Q] Hỏa Cầu`), mọi `nameVi` (`Hỏa Cầu` khớp `hỏa cầu`), mọi cụm tiếng Việt **`Nội tại`** (`→ [Icon P][P] Nội tại`), **`Chiêu cuối` / `Tuyệt kỹ`** (`→ [Icon R][R] Chiêu cuối`), **`Chiêu 1` / `Chiêu 2` / `Chiêu 3`** (`→ [Icon Q/W/E]`), và tên rút gọn sau dấu `:` của kỹ năng (vd `SUMMON: TIBBERS` / `Triệu Hồi: Tibbers` → khớp cả `Tibbers`!).
  - **Nhánh phân biệt hoa/thường (chữ IN HOA):** Khớp `(P/Q/W/E/R)`, `(Q1-3/W1-3/E1-3/R1-3)`, phím IN HOA đứng độc lập `P/Q/W/E/R[123]?`, `(eAA)`/`eAA` (`eaa.webp`), `(AA)`/`AA` (`aa.png`) — bảo đảm KHÔNG khớp nhầm chữ cái thường trong tiếng Việt.
  - **Chống lặp đôi icon thông minh:** Nếu văn bản ghi `"Nội tại (P) Vũ Điệu Kiếm Sư"` hoặc `"Chiêu Cuối (R) Phi Hồ"` hoặc `"(Q) Hỏa Cầu"`, chỉ hiển thị **1 cụm `[Icon][Phím]`** đẹp mắt kèm phần chữ tô màu đúng màu kỹ năng — không bao giờ bị 2 icon dính sát nhau!
- **FR27.2 — Phủ `RichSkillText` 3 lớp vào TẤT CẢ 8/8 tab nhỏ trong trang tướng:**
  - Tab 1 (`Trang Bị & Ngọc`): chuyển `Mẹo Khởi Đầu`, `Mẹo Lên Đồ`, `Giới Thiệu Bảng Ngọc` (giữ `InlineEntityText` trong import tương thích test cũ) & `selectedSpell.descriptionVi` sang `RichSkillText` 3 lớp (truyền đầy đủ `inlineSkills` + `mergedGuideEntities` gồm `Giày Thường`, toàn bộ đồ, ngọc theo màu nhánh, phép bổ trợ).
  - Tab 2 (`DNA & Kỹ Năng`), Tab 3 (`Bản Vá`), Tab 6 (`Combo`), Tab 7 (`Mẹo Chơi` + **ngăn đọc thêm WRChina**), Tab 8 (`Mạnh & Yếu`): dùng đồng bộ `RichSkillText` 3 lớp đã sửa lỗi hoa/thường & `Nội tại`/`Chiêu cuối`.
  - Tab 4 (`Khắc Chế`) & Tab 5 (`Đồ Khắc Chế` — `ChampionCounterAndSynergySection.tsx`): nhận `inlineSkills` + `guideEntities` từ `ChampionDetailPage.tsx` và dùng `RichSkillText` cho mô tả nhóm khắc chế (`groupDescVi`), `selectedCounterItem.passiveVi`, `selectedCounterItem.tipsVi` và lời giải thích nhóm kèo!
- **FR27.3 — Đồng bộ cập nhật lưu ý mới vào Skill `/wr`:** Ghi thêm quy tắc bắt buộc *"khớp không phân biệt hoa/thường `nameEn`/`nameVi` + gắn icon cho `Nội tại`, `Chiêu cuối`, `Chiêu 1/2/3`, chống lặp đôi icon, phủ đủ 8/8 tab kể cả Tab Đồ Khắc Chế & 3 đoạn intro Tab Build"* vào `wr/SKILL.md` (3 thư mục + Dashboard).
