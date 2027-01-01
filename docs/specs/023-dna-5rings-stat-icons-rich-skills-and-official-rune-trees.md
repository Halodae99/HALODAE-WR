# SPEC 023 — Radar DNA 5 Vòng + 14 Icon Chỉ Số Gốc, Nổi Bật Màu & Icon Trong Kỹ Năng/Mẹo, Và 5 Icon Nhánh Ngọc Chuẩn WR-Meta

> **Trạng thái:** Cổng 1/2 — Chờ chủ dự án duyệt Spec + Plan + Checklist.  
> **Phạm vi:** `src/shared/WrMetaIcons.tsx`, `src/shared/InlineSkillText.tsx`, `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`.  
> **Giữ nguyên 100%:** Toàn bộ 32 tệp test đã khóa (`tests/01..36`), 174 tướng, 23 AD Đường Rồng, 5 bậc rank `#/meta`, `0` `game.gtimg.cn`, `0` chữ Trung Quốc, `0% AI`.

---

## 1. Toàn Bộ 4 Điểm Tinh Chỉnh Pixel-Perfect Từ 6 Ảnh Đối Chiếu Của Chủ Dự Án
1. **Biểu đồ Radar DNA đủ 5 vòng mạng nhện (Ảnh 1):**
   - Nâng cả `DnaBaseStatsRadarSvg` (10 trục Thông Số Tướng) và `DnaPlaystyleRadarSvg` (4 trục Hồ Sơ Lối Chơi) từ 4 vòng (`[0.25, 0.5, 0.75, 1]`) lên **đủ 5 vòng đồng tâm (`[0.2, 0.4, 0.6, 0.8, 1]`)** chuẩn xác 100% `wr-meta.com`.
2. **Đầy đủ 14 icon chỉ số màu gốc cho 10 Thông Số Cơ Bản + 4 Hồ Sơ Lối Chơi (Ảnh 1):**
   - **10 Thông Số Cơ Bản (Cột Trái):** Gắn trực tiếp 10 icon gốc `wr-meta.com/templates/WRM-2/assets/icons/stats/*.webp` (đã xác minh `HTTP 200`) ngay bên trái từng chỉ số:
     - `SMCK` (`ad.webp`), `Tốc Độ Đánh` (`as.webp`), `Máu Tối Đa` (`Heal_power_icon.webp`), `Hồi Máu` (`hpreg.webp`), `Năng Lượng` (`Mana.webp`), `Hồi Năng Lượng` (`mpreg.webp`), `Giáp` (`ar.webp`), `Kháng Phép` (`mres.webp`), `Tốc Độ Di Chuyển` (`ms.webp`), `Sát Thương Chí Mạng` (`csc.webp`).
   - **4 Hồ Sơ Lối Chơi (Cột Phải):** Gắn đủ 4 icon màu nổi bật bên trái từng dòng (`Sát Thương` song kiếm xanh `#1cfb8c`, `Chống Chịu` khiên xanh `#1cfb8c`, `Tiện Ích` bàn tay hỗ trợ xanh `#1cfb8c`, `Độ Khó` quyển sách đỏ hồng `#ff1c5c`) + đồng bộ 3 thanh đầu xanh `#1cfb8c` và thanh + điểm `Độ Khó` đỏ hồng `#ff1c5c` chuẩn 100% Ảnh 1.
3. **Nổi bật màu sắc + icon chỉ số ngay trong Mô Tả Kỹ Năng & Mẹo Về Kỹ Năng (Ảnh 2):**
   - Nâng cấp `InlineSkillText.tsx` (hoặc tạo `RichSkillText` bọc bên trên `InlineSkillText`) tự động nhận diện và làm nổi bật **đúng màu + đúng icon gốc `wr-meta.com`** ngay trong câu văn Mô Tả & Mẹo Kỹ Năng:
     - **`% SMPT` / `SMPT` / `sát thương phép`:** Tím `#a56cff` kèm icon `ap.webp` (`15×15px`).
     - **`% SMCK cộng thêm` / `% SMCK` / `sát thương vật lý`:** Cam `#ff9138` kèm icon `ad.webp`.
     - **`hồi máu` / `Máu tối đa` / `lá chắn` / số máu hồi (`40`, `80`, `45 Máu`):** Xanh lá `#2bff65` kèm icon `Heal_power_icon.webp`.
     - **`+5/cấp` / `/cấp`:** Trắng sáng kèm icon mũi tên lên cấp `perlevel.webp`.
     - **`sát thương chuẩn`:** Hồng/trắng sáng in đậm (`#ff6b9e`); **`Tốc Độ Di Chuyển` / `làm chậm` / `choáng` / `trói` / `mê hoặc` / `Điểm Yếu` / `Linh Hồn`:** tô nổi bật in đậm màu vàng `#ffbc00` hoặc xanh lơ `#60f0ff` giống Ảnh 2 & Ảnh 7 trước đó.
   - Bỏ khung hộp vàng cứng lặp lại thông số nếu mô tả đã làm nổi bật sẵn (hoặc giữ tinh gọn đồng bộ với 2 pill `HỒI CHIÊU` kèm `cdr.webp` & `TIÊU HAO` kèm `Mana.webp`).
4. **Thay 5 biểu tượng nhánh Bảng Ngọc (`RuneTreeIconSvg`) bằng đúng 100% đường nét SVG gốc từ `wr-meta.com` (Ảnh 3, 4, 5, 6):**
   - Nhúng trực tiếp đường path SVG gốc đã tải từ `wr-meta.com/templates/WRM-2/assets/icons/runes/tree/rune-{sorcery,precision,resolve,domination}.svg` (`HTTP 200`) vào `RuneTreeIconSvg` trong `WrMetaIcons.tsx`.
   - Khớp chuẩn vòng tròn đơn sắc nét (`border-2` dày không dùng `ring-offset-2` thừa ở đầu nhánh) và kích thước biểu tượng lớn (`h-6 w-6`) để **Pháp Thuật**, **Chuẩn Xác**, **Kiên Định**, **Áp Đảo** giống hệt 100% Ảnh 4 & Ảnh 5.
