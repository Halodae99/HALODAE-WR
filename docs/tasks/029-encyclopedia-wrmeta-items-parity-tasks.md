# TASKS 029 — Nâng Cấp Bách Khoa (`#/bach-khoa`) Chuẩn `wr-meta.com/items/`

1. **T29.1 (Mở rộng Type `src/core/types/encyclopedia.ts`):** Thêm `WrMetaItemCategory` (10 nhóm), `wrmetaCategory?`, `tone?` cho `EncyclopediaItemEntry`, và `EncyclopediaTrinketEntry` + `trinkets?` trên `GameEncyclopediaData`.
2. **T29.2 (Làm giàu & vệ sinh `public/data/game-encyclopedia.json`):**
   - Khớp 219 trang bị + 52 ngọc + 9 phép từ `scratch/wrmeta-items-catalog.json` → cập nhật ảnh `.avif`/`.webp` sắc nét chuẩn Tốc Chiến, `wrmetaCategory`, `tone`.
   - Xóa sạch 20 URL `game.gtimg.cn` còn sót trên nhóm ARAM → **0 `game.gtimg.cn` toàn file**.
   - Bổ sung đủ **7 đôi Giày Bậc 3 (T3)** tiếng Việt (`Immortal Treds`, `Gunmetal Greaves`, `Chainlaced Crushers`, `Armored Advance`, `Crimson Lucidity`, `Spellslinger's Shoes`, `Armorcrusher Boots`) và **3 Phụ Kiện (`trinkets`)** 100% tiếng Việt (`Mắt Vật Tổ`, `Máy Quét Oracle`, `Mắt Kiểm Soát`).
3. **T29.3 (Nâng cấp `src/features/encyclopedia/EncyclopediaPage.tsx`):**
   - Thanh 5 tab (`Trang Bị`, `Bảng Ngọc`, `Phép Bổ Trợ`, `Phụ Kiện (3)`, `Cơ Bản Game`).
   - Tab `Trang Bị`: hiển thị **10 nhóm chuẩn WR-Meta** (mặc định ở Xếp Hạng khi chọn `Tất cả`) kèm viền màu hệ & `.wrm2-bevel`, giữ trọn chế độ ARAM & cây công thức mảnh ghép (`Builds From` / `Builds Into`).
   - Tab `Bảng Ngọc`: hiển thị **5 nhóm nhánh dọc chuẩn WR-Meta** có vòng biểu tượng nhánh chính thức `RuneTreeIconSvg` + màu viền nhánh.
   - Tab `Phụ Kiện`: lưới 3 phụ kiện kèm hồi chiêu & mô tả tiếng Việt.
   - Dùng **`RichSkillText`** trong chi tiết Trang bị, Ngọc, Phép & Phụ Kiện để gắn 13 icon chỉ số `.webp` + tô màu hiệu ứng.
4. **T29.4 (Đồng bộ Skill `wr` & Dashboard):** Ghi quy tắc Spec 029 vào `SKILL.md` + `references/asset-urls-and-checklists.md` (3 thư mục `.gemini`, `.agents`, `.claude` + `build_dashboard.py`).
5. **T29.5 (Kiểm thử & Deploy sống):** `tsc --noEmit`, **43/43 suites PASS**, `npm run build`, SHA-256 `tests/43`, `git diff --stat tests/` sạch, commit + push `origin/main`, xác thực CI `conclusion=success` + live `build-version.json` HTTP 200.
