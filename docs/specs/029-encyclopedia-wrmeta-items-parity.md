# SPEC 029 — Nâng Cấp Toàn Diện Bách Khoa (`#/bach-khoa`) Chuẩn `wr-meta.com/items/`

- **Ngày tạo:** 2027-01-01
- **Trạng thái:** Cổng duyệt 1/2 (Chờ duyệt Plan & Checklist)
- **Nguồn đối chiếu 1-1:** `https://wr-meta.com/items/` (283 mục công khai: 219 Trang bị chia 10 nhóm · 52 Ngọc chia 5 nhánh · 9 Phép bổ trợ · 3 Phụ kiện/Mắt)
- **Phạm vi:** `src/core/types/encyclopedia.ts`, `public/data/game-encyclopedia.json`, `src/features/encyclopedia/EncyclopediaPage.tsx`, và đồng bộ quy tắc mới vào skill **`wr`**.

## 1. Bối Cảnh & 5 Điểm Thiếu So Với `wr-meta.com/items/`
1. **Còn 20 trang bị trong `game-encyclopedia.json` dính link `game.gtimg.cn`** (bị chặn ORB ra ô đen), trong khi ảnh Ngọc & Phép đang dùng ảnh LoL PC (`ddragon`) thay vì ảnh `.avif` chuẩn Tốc Chiến của WR-Meta.
2. **Thiếu cấu trúc 10 nhóm trang bị trực quan của `wr-meta.com/items/`:** Hiện tại trang `#/bach-khoa` gộp chung 93 món vào `Vật lý (SMCK)` dạng lưới phẳng thay vì chia sẵn 10 nhóm chuẩn (`Đấu Sĩ · Sát Thủ · Xạ Thủ · Pháp Sư · Chống Chịu · Hỗ Trợ · Giày Bậc 2 · Giày Bậc 3 · Trung Cấp · Cơ Bản`) kèm viền màu theo hệ (`data-tone`) và đủ **7 đôi Giày Bậc 3 (T3)** mới nhất (`Immortal Treds`, `Gunmetal Greaves`, `Chainlaced Crushers`, `Armored Advance`, `Crimson Lucidity`, `Spellslinger's Shoes`, `Armorcrusher Boots`).
3. **Thiếu tab riêng `Phụ Kiện` (Trinkets — 3 món):** `Mắt Vật Tổ`, `Máy Quét Oracle`, `Mắt Kiểm Soát` (kèm ảnh `.avif`/`.webp`, mô tả đầy đủ & hồi chiêu).
4. **Thiếu 13 icon chỉ số `.webp` & tô màu chỉ số/hiệu ứng** trong hộp chi tiết Trang bị, Ngọc, Phép, Phụ kiện (hiện đang in chữ trơn chưa dùng `RichSkillText`).
5. **Thiếu ô tìm kiếm hợp nhất & bố cục 5 nhóm nhánh Ngọc** có biểu tượng nhánh chính thức WR-Meta (`RuneTreeIconSvg`: `Siêu Cấp`, `Áp Đảo`, `Chuẩn Xác`, `Kiên Định`, `Pháp Thuật`).

## 2. Yêu Cầu Nghiệp Vụ (Acceptance Criteria)
1. **AC29.1 — Sạch 0 URL `game.gtimg.cn` Toàn Bộ `game-encyclopedia.json` + Đồng Bộ Ảnh `.avif` Tốc Chiến & Đủ 7 Giày T3 + 3 Phụ Kiện:**
   - **0 URL `game.gtimg.cn`** trên toàn bộ `game-encyclopedia.json` (kể cả 20 món ARAM từng bị dính `gtimg`).
   - Nâng cấp `iconUrl` cho Trang bị, Ngọc, Phép bổ trợ sang ảnh `.avif`/`.webp` sắc nét gốc `wr-meta.com/items/` (giữ nguyên toàn bộ ID, `gameModes`, công thức mảnh ghép, và đủ `>= 55` Ngọc + `>= 11` Phép để không vỡ `tests/17`, `tests/21`, `tests/26`, `tests/32`).
   - Bổ sung trường phân nhóm chuẩn WR-Meta (`wrmetaCategory?: 'fighter' | 'assassin' | 'marksman' | 'magic' | 'defense' | 'support' | 'boots_t2' | 'boots_t3' | 'mid_tier' | 'basic'`) cho trang bị, đảm bảo đủ **7 đôi Giày Bậc 3 (T3)** (100% tiếng Việt, đủ chỉ số & nội tại) và trường **`trinkets: EncyclopediaTrinketEntry[]`** (đủ 3 phụ kiện: `Mắt Vật Tổ`, `Máy Quét Oracle`, `Mắt Kiểm Soát`, 100% tiếng Việt).
2. **AC29.2 — Giao Diện `#/bach-khoa` Chuẩn `wr-meta.com/items/` (5 Tab + 10 Nhóm Trang Bị + 5 Nhóm Ngọc + Tab Phụ Kiện + Giữ Trọn ARAM & Cây Ghép Đồ):**
   - Thanh tab gồm **5 tab**: `Trang Bị`, `Bảng Ngọc`, `Phép Bổ Trợ`, `Phụ Kiện (3)`, `Cơ Bản Game` + thanh tìm kiếm nhanh.
   - **Tab `Trang Bị`:** Hỗ trợ **chế độ Xếp Hạng (mặc định hiển thị đủ 10 nhóm chuẩn WR-Meta có tiêu đề nhóm + số lượng + ô ảnh `.wrm2-bevel` viền màu theo hệ)** VÀ giữ nguyên bộ lọc **ARAM / AAA ARAM**, lọc hệ/bậc, và **Cây công thức mảnh ghép (`Builds From` / `Builds Into`)** bấm nhảy qua lại mượt mà.
   - **Tab `Bảng Ngọc`:** Hiển thị **5 nhóm nhánh dọc chuẩn WR-Meta** (`Ngọc Siêu Cấp`, `Áp Đảo`, `Chuẩn Xác`, `Kiên Định`, `Pháp Thuật`) có vòng biểu tượng nhánh chính thức `RuneTreeIconSvg` + khung tròn viền màu nhánh; bấm vào ngọc mở chi tiết.
   - **Tab `Phép Bổ Trợ` & Tab `Phụ Kiện`:** Lưới thẻ chuẩn WR-Meta kèm thời gian hồi chiêu & mô tả đầy đủ.
3. **AC29.3 — Gắn Đủ 13 Icon Chỉ Số `.webp` & Tô Màu Hiệu Ứng (`RichSkillText`) Cho Mọi Chi Tiết Bách Khoa:**
   - Hộp chi tiết Trang bị (chỉ số, nội tại, kích hoạt, lưu ý), Ngọc (mô tả + mẹo), Phép bổ trợ và Phụ kiện đều render qua **`RichSkillText`** để nổi bật chỉ số (`SMPT`, `SMCK`, `Máu`, `Giáp`, `Kháng Phép`, `Hồi chiêu`, `/cấp`...) và hiệu ứng chiến đấu/CC giống hệt trang hướng dẫn tướng.
4. **AC29.4 — Ghi Vĩnh Viễn Quy Tắc Spec 029 Vào Skill `wr`:**
   - Cập nhật `SKILL.md` + `references/asset-urls-and-checklists.md`, đồng bộ 3 thư mục (`.gemini`, `.agents`, `.claude`) + chạy `build_dashboard.py`.

## 3. Ràng Buộc Không Được Phá Vỡ
- Tuyệt đối KHÔNG sửa bất kỳ file test khóa nào (`tests/01..42`).
- 0 chữ Trung Quốc (`\u4E00-\u9FFF`), 0 `game.gtimg.cn`, 0 đoạn văn tiếng Anh thô, 0 chuỗi `"0% AI"`, 0 món đã bị xóa (`Vương Miện Hậu Vương Tan Vỡ`).
- **43/43 bộ kiểm thử PASS**, `tsc --noEmit` 0 lỗi, `npm run build` xanh, GitHub Actions `conclusion=success` + live `build-version.json` HTTP 200.
