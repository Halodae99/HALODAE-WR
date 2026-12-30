# Spec 013: Nâng Cấp Toàn Diện Trang Hướng Dẫn Tướng Chuyên Sâu (Hội Tụ Tinh Hoa WRChina + WR-Meta + LoL Wiki Cho Đủ 144/144 Tướng)

- **Mã Spec:** `013-deep-champion-guide-wrchina-wrmeta-fusion`
- **Trạng thái:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) — **Đã duyệt Cổng 1/5 & 2/5 (`Q1=A, Q2=A, Q3=A`)** → Đang chờ PO duyệt Bước 3 (`PLAN 013` — Cổng 3/5)
- **Tuân thủ Hiến pháp:** Quy trình SDD 9 bước — 5 cổng duyệt (`docs/constitution.md` Luật 6). 0% AI API (Luật 7), 100% Tiếng Việt (`0` chữ Trung Quốc, `0` nhãn `"0% AI"` trên UI). Tuyệt đối chưa sửa bất kỳ tệp mã nguồn, dữ liệu hay test nào.

---

## 1. Mục Tiêu & 7 Trụ Cột Nâng Cấp Toàn Diện Trang Chi Tiết Tướng (`/#/tuong/:id`)

Khắc phục triệt để tình trạng hướng dẫn bị sơ sài, chung chung và lỗi cào nhầm đồ/phép/combo của bản cũ (VD Fiora bị hiện *Giáp Máu Warmog*, *Lá Chắn + Hồi Máu*, *Độ khó Dễ*, *mở combo bằng W Phản Đòn*), đồng thời tích hợp đủ mọi phần giá trị nhất từ cả **`wrchina.gg/vi/c/<tướng>/`** lẫn **`wr-meta.com`**:

### Trụ cột 1 — Sửa Triệt Để Lỗi Cào Sai Dữ Liệu Gốc (144/144 Tướng)
- **Độ khó & 4 chỉ số đánh giá thật (`1–3`):** Đồng bộ chuẩn từ `wrchina.gg/api/champion/<cnId>.json` (`difficulty`, `damage`, `survive`, `assist`) & `fullStats.ratings` → Fiora hiển thị chính xác **Khó (3/3)**, Sát thương 3/3, Chống chịu 2/3, Tiện ích 2/3.
- **Sửa bộ phân tích `wrmeta-adapter.ts`:** Đọc đúng vùng `CORE` / `EXAMPLE BUILD` / `SUMMONER SPELLS` / `RUNES` trên trang `wr-meta.com` (chấm dứt triệt để lỗi cào lẫn đồ phòng thủ/phép bổ trợ của tab khắc chế như *Warmog* hay *Barrier + Heal* trên Fiora!).
- **Lọc bỏ đồ đã bị Riot gỡ & giữ 100% tên tiếng Việt sạch** (`0` chữ Trung Quốc — kể cả khi tổng hợp từ Top 30 cao thủ Trung Quốc!).

### Trụ cột 2 — Giáo Trình Dạy Chơi Chuyên Sâu 7 Mục Chuẩn Thực Chiến (144/144 Tướng)
Đồng bộ trực tiếp toàn bộ phần hướng dẫn tiếng Việt chuyên sâu từ `wrchina.gg/vi/c/<tướng>/` (đã xác minh live hoạt động cho cả tướng mới như *Norra*!) kết hợp dữ liệu `wr-meta.com`, thay thế hoàn toàn các câu sinh khuôn mẫu rập khuôn:
1. **Bản chất & Phong cách chơi tướng** (đoạn mở đầu nêu rõ điểm ăn tiền nhất của tướng).
2. **Điểm mạnh (3–4 ý cụ thể theo bộ chiêu)** & **Điểm yếu (3–4 ý cụ thể)** trình bày song song 2 cột Xanh / Đỏ cực dễ quét mắt.
3. **Combo thực chiến chuẩn (3–4 combo có giải thích từng nhịp)** — chấm dứt lỗi tự sinh combo ngược đời (VD Fiora hiện đúng `Q → AA → E → 2x AA`, giữ `W` chặn khống chế cứng, `R → Q` phá 4 Điểm Yếu).
4. **Kế hoạch Đầu trận (`Early`) + Ngưỡng sức mạnh (`Power Spikes`: Lv1 / Lv2 / Lv5 / Món 1)** — cụ thể từng mốc cấp, nhịp lính, cách trao đổi chiêu.
5. **Kế hoạch Giữa & Cuối trận (`Mid / Late — Giao tranh`)** — rõ vai trò đẩy lẻ cánh hay đánh tổng, góc vào giao tranh, cách chọn mục tiêu chiêu cuối.
6. **Mẹo từ Cao Thủ (`Mẹo từ Pro` — 3 nguyên tắc vàng)** & **Cần tránh (Lỗi người mới)**.

### Trụ cột 3 — Hệ Thống Build Đồ & Bảng Ngọc Đa Dạng Kèm `WR%` & `% Dùng` Thực Chiến
Hiển thị **NGAY ở màn hình chính của trang tướng** (không giấu sang tab 2 nữa!):
1. **Top 5 Bộ 3 Đồ Cốt Lõi Dùng Nhiều Nhất (Máy chủ Trung Quốc — `wrchina.gg/api/build/<cnId>.json`):**
   - Lọc theo 4 bậc rank (`Kim Cương+`, `Cao Thủ+`, `Thách Đấu`, `Chúa Tể`), hiển thị ảnh đồ 44×44 (rê chuột/chạm xem mảnh ghép!) + **Tỉ lệ thắng (`WR%`)** + **Tỉ lệ sử dụng (`% dùng`)** (VD Fiora: `Nguyệt Đao + Tam Hợp Kiếm + Búa Tiến Công — 55.8% WR · 23.51% dùng`).
2. **Top 3 Bảng Ngọc 5 Ô Thực Chiến:** Hiển thị đủ 5 ảnh ngọc (Siêu Cấp + 3 Chính + 1 Phụ) kèm **`WR%`** và **`% dùng`**.
3. **Lộ Trình Lên Đồ 6 Món Chuẩn Meta (WR-Meta) & Tỉ Lệ Đồ/Ngọc Dùng Nhiều Nhất Từ Top 30 Cao Thủ CN:**
   - Có **Đồ khởi đầu**, **Lộ trình 6 món đầy đủ kèm gợi ý đổi món tình huống (`↔`)**, và **Thanh tổng hợp Top đồ & Top ngọc được Top 30 cao thủ Trung Quốc tin dùng nhất** (VD *Tam Hợp Kiếm 90%, Búa Tiến Công 90%, Vũ Điệu Tử Thần 85%*).

### Trụ cột 4 — Ma Trận Nâng Chiêu Cấp `1 → 15` & 5 Thẻ Thông Số Chiêu Đầy Đủ
- **Bảng lưới nâng kỹ năng Cấp `1 → 15`** chuẩn như `wr-meta.com`: nhìn 1 giây biết ngay từng cấp bấm nâng chiêu `1 / 2 / 3 / R` (mở R đúng mốc `5, 9, 13`, đánh dấu nổi bật đường ưu tiên `1 > 3 > 2`).
- **5 thẻ kỹ năng không cắt cụt `...`:** Hiện đầy đủ ảnh kỹ năng, loại sát thương (`Vật lý / Phép / Chuẩn`), **thời gian hồi chiêu thật**, **năng lượng/nội năng**, **sát thương gốc & tỉ lệ AD/AP/%Máu** lấy trực tiếp từ `wrchina.gg` & `skillKits` 720 chiêu thật!

### Trụ cột 5 — Bảng Thống Kê 4 Bậc Rank & Thứ Hạng Đường Ngay Đầu Trang
- Hiển thị gọn ngay dưới Header tướng: **4 bậc rank cùng lúc** (`Kim Cương+ · Cao Thủ+ · Thách Đấu · Chúa Tể`) với `Bậc Tier`, `Tỉ lệ thắng %` (+ biến động ngày `+/-%`), `Tỉ lệ chọn %`, `Tỉ lệ cấm %`, và **Thứ hạng trong đường** (VD `#26 / 40 Đường Baron`).

### Trụ cột 6 — Kèo Khắc Chế Chuyên Sâu (`Vì sao khắc chế` + `Cách chơi`), Đồng Minh Chia 4 Đường & Đồ Khắc Chế Ngược Tướng Này
- **Kèo khắc chế chuyên sâu:** Tích hợp thêm phần phân tích từng kèo khó thật từ `wrchina.gg` (`⚔️ Vì sao khắc chế bạn` + `🛡️ Cách chơi` + nhãn `Bất lợi / Đấu kỹ năng`) song song với toàn bộ kho `8,430` cạnh kèo thật từ Spec 008!
- **Đồng minh phối hợp chia rõ 4 đường còn lại (`Rừng · Đường Giữa · Đường Rồng · Hỗ Trợ`):** Có huy hiệu `Top Pick` và đoạn giải thích tiếng Việt vì sao phối hợp tốt với bộ chiêu của tướng đang xem.
- **Khối "Đồ khắc chế khi gặp tướng này" (`Counter Items`):** Hiển thị trực tiếp các món đồ cần lên nếu *đội địch* chọn tướng này (chia nhóm: *Cắt hồi máu / Giáp / Kháng phép / Phá khiên / Giảm chí mạng / Giải khống chế*), bấm/rê chuột xem mảnh ghép.

### Trụ cột 7 — Lịch Sử Bản Vá Có Nội Dung Thay Đổi Thật (`Patch Changes`)
- Cải tiến trình trích `wiki-adapter.ts` / `wrmeta-adapter.ts` để giữ lại **chi tiết cụ thể chiêu/chỉ số nào được Buff/Nerf** (đã Việt hóa thuật ngữ sạch), không còn in câu khuôn *"Được tăng sức mạnh kỹ năng hoặc chỉ số"* chung chung.

---

## 2. Kết Quả Chốt Cổng 1/5 & 2/5 (`CLARIFY` — PO đã chọn `A-A-A`)

- **Q1 = A (Đã chốt):** Dùng **4 tab gọn theo mục đích** (*1. Tổng Quan & Build [mặc định] · 2. Cách Chơi & Combo · 3. Kèo, Đồng Minh & Đồ Khắc Chế · 4. Chỉ Số Lv 1–15, Độc Lạ & Bản Vá*) tối ưu cho iPad & PC.
- **Q2 = A (Đã chốt):** Hiển thị **Thanh tổng hợp `% đồ & ngọc Top 30 dùng nhiều nhất`** + **Top 5 build cao thủ CN tiêu biểu** (có nút mở rộng, 0 chữ Trung Quốc).
- **Q3 = A (Đã chốt):** Đồng bộ đủ **144/144 tướng** từ 3 nguồn (`WRChina` + `WR-Meta` + `LoL Wiki`) vào tệp nén gọn `public/data/deep-guides.json`, bảo toàn **100% `22/22` tệp test đã khóa**.
