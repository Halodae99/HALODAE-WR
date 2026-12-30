# SPEC 015 — Bê Nguyên Bản 100% Trang `https://wr-meta.com/1-ahri.html` Làm Chuẩn Mẫu Hoàn Hảo Trước Khi Nhân Rộng (Bước 1–2/9 — Cổng duyệt 1–2/5)

- **Ngày lập:** 2026-12-31
- **Lý do lập Spec 015:** Qua 5 ảnh đối chiếu trực tiếp từ người dùng, bản Spec 014 mới chỉ lấy phần khung (icon đồ, tên 5 ngọc, mô tả PC ngắn) mà **bỏ sót các nội dung cốt lõi giá trị nhất của `wr-meta.com/1-ahri.html`**:
  1. Thiếu toàn bộ **đoạn TIPS giải thích lối lên đồ** (khởi đầu, cốt lõi, giày T3, 3 món tình huống), **công dụng + chỉ số + nội tại + TIPS của từng món đồ**, và **danh sách ĐỒ THAY THẾ (`⇄`)** ở ô 5 & ô 6.
  2. Thiếu **đoạn giải thích bảng ngọc**, thiếu **nhãn công dụng ngắn + mô tả chi tiết công dụng/số liệu cho từng viên ngọc**, và thiếu **NGỌC THAY THẾ (`⇄`)** kèm TIPS công dụng.
  3. **5 Kỹ năng** dùng nhầm mô tả LMHT PC (VD Nội tại Ahri ghi sai *"hạ 9 lính"* thay vì cơ chế Tốc Chiến *"3 cộng dồn chiêu thức hồi 40 (+30 ở cấp 4) + 20% SMPT máu"*), thiếu toàn bộ **Mẹo về khả năng (`ABILITY TIPS`)** cho từng chiêu và thiếu **trình xem trước Video / Poster kỹ năng** y hệt giao diện gốc.
  4. **Kèo khắc chế & Đồng minh** thiếu bố cục 2 cột lưới thẻ ảnh tướng lớn có đủ 4 tab & bộ đếm (`Nhẹ 7 · Cân bằng 15 · Lớn 14 · Cực khó 3` và `Thấp 3 · Ổn 3 · Mạnh 7 · Lý tưởng 7`).
  5. **Đồ khắc chế** thiếu mô tả từng nhóm + thiếu công dụng/chỉ số/nội tại/TIPS của từng món đồ khắc chế.
  6. **Thiếu hoàn toàn 3 panel lớn của `wr-meta.com/1-ahri.html`**: **`COMBOS`** (`#wrm2-guide-panel-combo`), **`TIPS`** 3 mục (`#wrm2-guide-panel-tips`: Đi đường gặp Ahri · Chiến thuật đối đầu · Ngưỡng sức mạnh thật), và **`STRENGTHS & WEAKNESSES`** (`#wrm2-guide-panel-con`).
  7. **Lịch sử bản vá** còn sót câu tiếng Anh chưa dịch hết sang tiếng Việt.

---

## 1. Phạm Vi & Mục Tiêu Chuẩn Mẫu Tuyệt Đối (`https://wr-meta.com/1-ahri.html`)

Bê trọn vẹn **10/10 khu vực công khai thật của `https://wr-meta.com/1-ahri.html`** vào tệp chi tiết riêng `public/data/champions/ahri.json` và hiển thị đầy đủ trên `/#/tuong/ahri` (không bỏ sót 1 chi tiết cốt lõi nào, 0 bịa đặt):

| # | Khu vực gốc trên `wr-meta.com/1-ahri.html` | Nội dung bê 100% đầy đủ vào HALODAE WR |
|---|---|---|
| **1** | **Mid Item Build & Spells** (`#wrm2-guide-panel-build`) | • Đoạn **TIPS Khởi đầu** (`Amplifying Tome` vs `Boots of Speed` sớm) có icon món đồ trong dòng.<br>• 4 khối: **Phép Bổ Trợ** (kèm hồi chiêu & công dụng) · **Khởi Đầu** · **Core** · **Giày & Nâng cấp T3**.<br>• Đoạn **TIPS Lên đồ Cốt lõi & Giày T3** giải thích rõ công dụng từng món.<br>• **Lộ trình 6 món hoàn chỉnh** kèm nút **`⇄` xem & chọn Đồ Thay Thế** ở ô 5 (*Hoa Độc Hư Không, Động Cơ Vũ Trụ, Đai Lưng Hextech, Dây Chuyền Chữ Thập*) & ô 6 (*Quỷ Thư Morello, Ác Tính Malignance*).<br>• Bấm/chạm vào bất kỳ món đồ nào mở đầy đủ: **Giá vàng + Chỉ số + Nội tại/Kích hoạt + TIPS công dụng + Mảnh ghép**. |
| **2** | **Mid Rune Build** (`#wrm2-guide-panel-build`) | • Đoạn mở đầu giải thích tổng thể 5 viên ngọc có icon trong dòng.<br>• **5 thẻ ngọc đầy đủ 3 tầng**: Tên ngọc + **Nhãn công dụng ngắn** (VD *Dồn Sát Thương*, *Tăng Năng Lượng*, *Giảm Hồi Chiêu*) + **Mô tả chi tiết công dụng & con số thật** (`60–210 + 10% SMCK cộng thêm + 5% SMPT`, `+30 tối đa 300 Năng lượng`, `21–49 ST phép`, `+8% sát thương dưới 40% máu`).<br>• Nút **`⇄` xem Ngọc Thay Thế** kèm công dụng & TIPS (*Thu Thập Hắc Ám*, *Giáp Cốt*, *Tác Động Bất Chợt*...). |
| **3** | **Community Builds** (`#wrm2-guide-panel-build`) | • Bộ build cộng đồng tiêu biểu (`FULL BUILD` 6 món + `RUNES` 5 viên + `SUMMONER SPELLS` 2 phép). |
| **4** | **Mid Ability Order Matrix** (`.wrm2-legacy-skill-matrix`) | • Ma trận cấp `1 → 15` đọc trực tiếp từng ô từ WR-Meta (Ahri: Cấp 1 **W**, Max `Q → W → E`, R `5/9/13`). |
| **5** | **Khả Năng & Mẹo Của Ahri** (`#wrm2-ability-panel-P/Q/W/E/R`) | • Thanh chuyển tương tác 5 ô **`[P] [Q] [W] [E] [R]`** y hệt Ảnh 4.<br>• **Mô tả 100% cơ chế Tốc Chiến thật từ WR-Meta** (sửa hoàn toàn lỗi mô tả PC *"hạ 9 lính"*!), đủ Hồi chiêu, Năng lượng, Nhãn hiệu ứng & công thức số liệu.<br>• Đủ toàn bộ **Mẹo về khả năng (`ABILITY TIPS`)** từng chiêu P, Q, W, E, R.<br>• **Trình phát Video MP4 + Ảnh Poster thật** từ `wr-meta.com/uploads/skills-video/AHRI-*.mp4` ngay cạnh mô tả chiêu! |
| **6** | **Kèo Đấu & Đồng Minh** (`#wrm2-guide-panel-counters`) | • Bố cục **2 cột lưới thẻ ảnh tướng lớn** y hệt Ảnh 5:<br>&nbsp;&nbsp;- Trái **Mối Đe Dọa**: 4 tab kèm số lượng (`Nhẹ 7` · `Cân bằng 15` · `Lớn 14` · `Cực khó 3`).<br>&nbsp;&nbsp;- Phải **Sự Cộng Hợp**: 4 tab kèm số lượng (`Thấp 3` · `Ổn 3` · `Mạnh 7` · `Lý tưởng 7`).<br>• Các tab công khai hiện đủ lưới ảnh tướng to có link sang thẳng trang tướng; các tab bị khóa PRO trên WR-Meta ghi rõ trung thực trạng thái khóa PRO (0 bịa danh sách). |
| **7** | **Đồ Khắc Chế Ahri** (`#wrm2-guide-panel-counter-items`) | • Đủ 3 nhóm (*Kháng Phép*, *Giải Khống Chế & Chặn Kỹ Năng*, *Giảm Cơ Động*) kèm **mô tả nhóm** + thẻ từng món đồ có **chỉ số, nội tại & TIPS công dụng chi tiết** khi bấm/chạm. |
| **8** | **Combo Kỹ Năng** (`#wrm2-guide-panel-combo`) | • Hiển thị đầy đủ **Combo 1 / Khó — Ahri Standard All-In**: chuỗi nút **`Q → W → R1 → E → AA → AA → R2 → AA → R3 → AA → Q`** (kèm icon chiêu) + hướng dẫn từng bước bấm chi tiết. |
| **9** | **Mẹo Thực Chiến (Tips 3 Mục) & Điểm Mạnh / Điểm Yếu (`Con`)** (`#wrm2-guide-panel-tips` + `#wrm2-guide-panel-con`) | • **Điểm mạnh (3 mục phân tích sâu)** & **Điểm yếu (3 mục phân tích sâu)** từ WR-Meta.<br>• **Mẹo 3 phần thật từ WR-Meta**: *01 / Đi đường gặp Ahri* (3 mẹo) · *02 / Chiến thuật đối đầu Ahri* (3 mẹo) · *03 / Ngưỡng sức mạnh của Ahri* (3 mốc thật). |
| **10** | **Chỉ Số Cơ Bản 1–15 (Champion DNA) & 8 Bản Vá Thật** (`#wrm2-guide-panel-dna` + `#wrm2-guide-panel-patch-changes`) | • Bảng 10 chỉ số gốc + tăng mỗi cấp từ WR-Meta (kéo chọn cấp `1 → 15`) + 4 trục DNA.<br>• **Đủ 8 bản vá thật (`7.3`, `7.0C`, `6.1D`, `6.1`, `6.0`, `5.2B`, `4.4`, `4.3C`)** dịch tiếng Việt 100% chuẩn xác, 0 dòng tiếng Anh sót, 0 câu mẫu bịa. |

---

## 2. Nguyên Tắc Làm Từng Tướng & Bảo Toàn Hệ Thống

- **Làm hoàn hảo 100% tướng mẫu `Ahri` (`1-ahri.html`) trước**, đẩy lên GitHub Pages cho người dùng soi kỹ từng khu vực đối chiếu trực tiếp với `https://wr-meta.com/1-ahri.html`.
- Khi bạn duyệt chuẩn mẫu `Ahri` → áp dụng đúng cấu trúc trích xuất đầy đủ này cuốn chiếu cho từng tướng / từng lô còn lại.
- Bảo toàn **100% 24 tệp kiểm thử đã khóa (`tests/01..28`)** — không chỉnh sửa bất kỳ tệp test nào đã khóa.

---

## 3. Hai Điểm Cần Bạn Chốt (Bước 2/9 — Cổng duyệt 1–2/5)

- **Q1 — Nội dung `wrchina.gg/vi/guida/ahri/` trên trang chi tiết tướng:**
  - **(A — Thuần 100% `wr-meta.com` như bạn vừa yêu cầu):** Hiển thị **thuần nguyên trang `wr-meta.com/1-ahri.html`** đầy đủ 10/10 khu vực (không trộn phần WRChina Guida để tránh trùng lặp Điểm mạnh / Điểm yếu / Combo).
  - **(B — Giữ thêm ngăn phụ):** Hiển thị đủ 10/10 khu vực của `wr-meta.com/1-ahri.html`, đồng thời giữ thêm 1 ngăn phụ gập gọn ở cuối Tab Cách Chơi cho phần hướng dẫn của `wrchina.gg/vi/guida/ahri/`.
- **Q2 — Bản dịch tiếng Việt cho toàn bộ văn bản dài trên `wr-meta.com/1-ahri.html`:**
  - **(A — Khuyên dùng):** **Dịch 100% sang tiếng Việt chuẩn Tốc Chiến** toàn bộ mọi đoạn TIPS lên đồ, công dụng đồ & đồ thay thế, công dụng ngọc & ngọc thay thế, mô tả 5 chiêu Tốc Chiến thật + Mẹo 5 chiêu, Combo, Tips 3 mục, Điểm mạnh/Điểm yếu, công dụng đồ khắc chế và 8 bản vá thật (giữ nguyên 100% số liệu gốc).
  - **(B):** Chỉ Việt hóa tên đồ/ngọc/chiêu/chỉ số, giữ nguyên văn tiếng Anh các đoạn mẹo dài.
