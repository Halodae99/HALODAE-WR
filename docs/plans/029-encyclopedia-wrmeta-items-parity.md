# PLAN 029 — Nâng Cấp Bách Khoa (`#/bach-khoa`) Chuẩn `wr-meta.com/items/`

## 1. Kiến Trúc & Dữ Liệu (`src/core/types/encyclopedia.ts` & `public/data/game-encyclopedia.json`)
1. **Mở rộng type an toàn (tương thích ngược 100%):**
   - Thêm `WrMetaItemCategory = 'fighter' | 'assassin' | 'marksman' | 'magic' | 'defense' | 'support' | 'boots_t2' | 'boots_t3' | 'mid_tier' | 'basic'` và trường tùy chọn `wrmetaCategory?: WrMetaItemCategory`, `tone?: string` trên `EncyclopediaItemEntry`.
   - Thêm interface `EncyclopediaTrinketEntry { id: string; nameVi: string; nameEn: string; iconUrl: string; cooldownVi: string; descriptionVi: string; }` và trường tùy chọn `trinkets?: EncyclopediaTrinketEntry[]` trên `GameEncyclopediaData`.
2. **Script làm giàu & vệ sinh `public/data/game-encyclopedia.json` từ `scratch/wrmeta-items-catalog.json`:**
   - Đối chiếu 219 món WR-Meta → gắn ảnh `.avif` gốc WR-Meta + `wrmetaCategory` + `tone` cho mọi trang bị khớp trong `game-encyclopedia.json`.
   - Bổ sung đầy đủ **7 đôi Giày Bậc 3 (T3)** nếu còn thiếu (`Giày Thép Gai T3 / Armored Advance`, `Giày Khai Sáng T3 / Crimson Lucidity`, `Giày Pháp Sư T3 / Spellslinger's Shoes`, `Giày Thủy Ngân T3 / Chainlaced Crushers`, `Giày Cuồng Nộ T3 / Gunmetal Greaves`, `Giày Phàm Ăn T3 / Immortal Treds`, `Giày Xuyên Giáp T3 / Armorcrusher Boots`) với đầy đủ tên Việt, ảnh `.avif` WR-Meta, chỉ số & nội tại tiếng Việt.
   - Thay thế sạch **20 link `game.gtimg.cn`** trên các món ARAM sang ảnh sạch (WR-Meta `.avif` hoặc LoL Wiki / DDragon ổn định) → **0 URL `game.gtimg.cn` toàn file `game-encyclopedia.json`**.
   - Nâng cấp ảnh `.avif` chuẩn Tốc Chiến WR-Meta cho Ngọc (`runes`) & Phép bổ trợ (`spells`) khớp tên; giữ nguyên tổng số `>= 55` Ngọc & `>= 11` Phép.
   - Bổ sung mảng `trinkets` gồm **3 Phụ Kiện chuẩn WR-Meta** (`Mắt Vật Tổ`, `Máy Quét Oracle`, `Mắt Kiểm Soát`) 100% tiếng Việt kèm ảnh gốc WR-Meta & hồi chiêu.

## 2. Giao Diện `src/features/encyclopedia/EncyclopediaPage.tsx`
1. **Thanh 5 Tab ngang chuẩn WR-Meta:** `Trang Bị` · `Bảng Ngọc` · `Phép Bổ Trợ` · `Phụ Kiện (3)` · `Cơ Bản Game`.
2. **Tab `Trang Bị`:**
   - Khi ở chế độ `Xếp Hạng` và bộ lọc nhóm/bậc = `Tất cả` (mặc định mới mượt hơn, hoặc có nút chuyển đổi giữa **10 Nhóm WR-Meta** và bộ lọc chi tiết): nhóm sẵn thành **10 khối có tiêu đề & số lượng** (`Đấu Sĩ`, `Sát Thủ`, `Xạ Thủ`, `Pháp Sư`, `Chống Chịu`, `Hỗ Trợ`, `Giày · Bậc 2`, `Giày · Bậc 3`, `Trang Bị Trung Cấp`, `Trang Bị Cơ Bản`) với khung `.wrm2-bevel` + viền màu theo hệ (`tone`).
   - Giữ trọn bộ lọc **Xếp Hạng vs ARAM / AAA ARAM** + **Cây công thức mảnh ghép (`Builds From` / `Builds Into`)**.
   - Hộp chi tiết món đồ render nội tại/kích hoạt/lưu ý bằng **`RichSkillText`** (gắn 13 icon chỉ số `.webp` + tô màu hiệu ứng).
3. **Tab `Bảng Ngọc`:**
   - Nhóm thẳng theo **5 nhánh dọc chuẩn WR-Meta** (`Ngọc Siêu Cấp`, `Áp Đảo`, `Chuẩn Xác`, `Kiên Định`, `Pháp Thuật`) có biểu tượng vòng nhánh `RuneTreeIconSvg`, màu viền riêng từng nhánh, mô tả render bằng **`RichSkillText`**.
4. **Tab `Phép Bổ Trợ` & Tab `Phụ Kiện`:**
   - Thẻ tối chuẩn WR-Meta, ảnh `.avif` sắc nét, badge hồi chiêu màu `#60f0ff`, mô tả render bằng **`RichSkillText`**.

## 3. Khóa Test Bất Biến (`tests/43-encyclopedia-wrmeta-items-parity.test.ts`)
- **C29.1:** `game-encyclopedia.json` có **0 URL `game.gtimg.cn`** toàn file (cả Ranked + ARAM + Runes + Spells + Trinkets), **0 chữ Trung**, **0 `Vương Miện Hậu Vương Tan Vỡ`**, phủ ảnh `.avif`/`.webp` WR-Meta rộng rãi, đủ **7 Giày Bậc 3 (T3)** và đủ **3 Phụ Kiện (`trinkets`)** 100% tiếng Việt.
- **C29.2:** Đủ **10 nhóm `wrmetaCategory`** trên trang bị Xếp Hạng (`fighter`, `assassin`, `marksman`, `magic`, `defense`, `support`, `boots_t2`, `boots_t3`, `mid_tier`, `basic`), mỗi nhóm đều có trang bị thực tế.
- **C29.3:** `EncyclopediaPage.tsx` có đủ tab `Phụ Kiện` (`trinkets`), 10 nhóm trang bị WR-Meta, 5 nhóm nhánh ngọc kèm `RuneTreeIconSvg`, dùng `RichSkillText` gắn 13 icon chỉ số `.webp`, vẫn giữ ARAM + cây công thức mảnh ghép, và **0 chuỗi `"0% AI"`**.

## 4. Đồng Bộ Skill `wr` & Deploy
- Ghi toàn bộ tiêu chuẩn Bách Khoa Spec 029 vào skill `wr` (3 thư mục `.gemini`, `.agents`, `.claude` + rebuild `SKILL\index.html`).
- Chạy `tsc --noEmit`, **43/43 bộ test PASS**, `npm run build`, SHA-256 `tests/43`, push `origin/main`, xác thực GitHub Actions `conclusion=success` + live `build-version.json` HTTP 200.
