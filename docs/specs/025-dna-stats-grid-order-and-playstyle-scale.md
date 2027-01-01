# Spec 025 — Chuẩn Hóa Thứ Tự 2×5 Chỉ Số DNA, Thang `33/66/100` & Dọn Sạch 5 Lỗi Việt Hóa Trên 144 Tướng

**Mã Spec:** `025` (Phương án A đã chọn)
**Trạng thái:** Đã chốt Gate 1 (Phương án A) → Lập Tasks, Analyze & Khóa Test Gate 2/2
**Đối chiếu trực tiếp:** Ảnh chụp `https://wr-meta.com/45-annie.html` vs `https://halodae99.github.io/HALODAE-WR/#/tuong/annie?tab=dna` + Báo cáo kiểm toán toàn bộ 144 tệp `public/data/champions/*.json`

---

## 1. Phạm vi Yêu cầu (Phương án A)

### Phần 1 — UI Tab DNA (áp dụng tức thì 144/144 tướng)
- **FR25.1 — Đúng thứ tự 2 cột × 5 hàng Chỉ Số Cơ Bản dưới Radar DNA:**
  - Tạo hàm thuần `sortDnaStatsForGrid(stats)` tại `src/core/guide-engine/dna-stats-order.ts` sắp xếp đúng 5 cặp hàng chuẩn `wr-meta.com`:
    1. Hàng 1: `Sức Mạnh Công Kích (AD)` | `Tốc Độ Đánh (AS)`
    2. Hàng 2: `Máu Tối Đa (HP)` | `Hồi Máu (HP REG)`
    3. Hàng 3: `Năng Lượng Tối Đa (MANA)` | `Hồi Năng Lượng (MP REG)`
    4. Hàng 4: `Giáp (ARMOR)` | `Kháng Phép (MR)`
    5. Hàng 5: `Tốc Độ Di Chuyển (MS)` | `Sát Thương Chí Mạng (CRIT)`
    - Chỉ số phụ thứ 11 (`Energy`, `Fury`, `Lifesteal`) xếp gọn ngay sau Hàng 5.
  - Biểu đồ Radar 10 trục (`DnaBaseStatsRadarSvg`) giữ nguyên chiều kim đồng hồ `AD → HP → HP REG → AS → MANA → MP REG → MS → ARMOR → MR → CRIT`.
- **FR25.2 — Đúng thang điểm `0 / 33 / 66 / 100` Hồ Sơ Lối Chơi:**
  - Tạo hàm thuần `playstyleRatingToPct100(rating)` trả đúng `3 → 100`, `2 → 66`, `1 → 33`, `<= 0 → 0` (sửa `67/100 → 66/100` trên Annie và mọi tướng có điểm 2/3).

### Phần 2 — Dọn Sạch 5 Lỗi Việt Hóa Còn Sót Trên Toàn Bộ 144/144 Tệp Tướng
- **FR25.3 — Định dạng ngày cập nhật `updatedDateVi` chuẩn Việt `DD/MM/YYYY`:**
  - Áp dụng `formatWrMetaDateVi()` cho `updatedDateVi` trên toàn bộ **144/144 tướng** (xóa sạch 144 chuỗi tháng tiếng Anh kiểu `25 DEC 2026`, `19 NOV 2026`).
- **FR25.4 — Việt hóa 100% 2 nhóm & 2 món Đồ Khắc Chế còn sót:**
  - Bổ sung vào `COUNTER_GROUP_VI` & `COUNTER_GROUP_DESC_VI`:
    - `HYBRID RESISTANCES` → `Kháng Hỗn Hợp (Giáp & Kháng Phép)` + mô tả tiếng Việt.
    - `REVEAL ENEMIES` → `Soi Tầm Nhìn & Phát Hiện Tàng Hình` + mô tả tiếng Việt.
  - Bổ sung vào `EXTRA_ITEM_VI_MAP` & `SHARED_ITEM_DETAIL_VI`:
    - `Ignite` (59 tướng) → `Thiêu Đốt (Phép bổ trợ)` + mô tả Vết Thương Sâu.
    - `Abyssal Mask` (50 tướng) → `Mặt Nạ Vực Thẳm` + giá/chỉ số/nội tại tiếng Việt.
- **FR25.5 — Phủ 100% mô tả cho 7 trang bị Giày T3 & Phụ kiện còn trống (`51 → 0`):**
  - Bổ sung đầy đủ `shortEffectVi`, `statsVi`, `passiveVi` cho 5 đôi Giày T3 (`Armored Advance`, `Chainlaced Crushers`, `Gunmetal Greaves`, `Crimson Lucidity`, `Armorcrusher Boots`) và 2 Phụ kiện (`Trinket: Control Ward`, `Trinket: Sweepieng Lens` — xử lý luôn lỗi chính tả gốc `Sweepieng` của WR-Meta).
- **FR25.6 — Chuẩn hóa 100% tiếng Việt tiêu đề Build Cộng Đồng & nâng cấp dịch Lịch Sử Bản Vá:**
  - Chuẩn hóa tiêu đề `communityBuilds[].titleVi` về tiếng Việt tự nhiên (xóa sạch tiêu đề tiếng Anh/Tây Ban Nha/Bồ Đào Nha của người đăng như `Sustento y daño`, `A TEMPESTADE ETERNA`, `Trust me`, `Standard mid build for snowball`).
  - Mở rộng từ điển `translatePatchLineStatTermsVi()` dịch chuẩn các cụm bản vá tiếng Anh phổ biến (`[New]` → `[Mới]`, `[Newly Added]` → `[Mới]`, `[Adjustment]` → `[Điều chỉnh]`, `[Removed]` → `[Xóa bỏ]`, `Base Damage`, `Bonus damage`, `Damage Reduction`, `Critical Damage`, `Turret/Minion/Monster damage ratio`, `Cooldown`, `Healing`, `Crowd Control`, v.v.) trên toàn bộ 144 tệp tướng.
  - *(Lưu ý trung thực: `nilah` trên trang gốc `wr-meta.com/368-nilah.html` hiển thị `—` cho cả 6 ô meta do chưa đủ mẫu trận Kim Cương+; tuân thủ Luật 0 bịa đặt, không tự bịa số cho Nilah.)*

---

## 2. Ràng buộc
- Bảo toàn 100% **34/34 file test đã khóa** (`tests/01..38`), 0 `game.gtimg.cn`, 0 chữ Trung, 0% AI API, 0 chuỗi `"0% AI"`.
