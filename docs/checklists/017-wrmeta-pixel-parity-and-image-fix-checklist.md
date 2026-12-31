# CHECKLIST — SPEC 017: Khớp Pixel 100% `wr-meta.com/1-ahri.html` & Vá Sạch 7 Lỗi Trực Quan

- [ ] **V1 — Hết sạch vỡ ảnh (`0` URL `game.gtimg.cn` trong `ahri.json`):** 5/5 icon kỹ năng, 100% trang bị, bảng ngọc (gồm cả `Đốn Hạ`), 16/16 đồ khắc chế, và ảnh chân dung tướng trong Kèo Khắc Chế / Cộng Hợp đều ưu tiên dùng ảnh gốc `https://wr-meta.com/uploads/...`.
- [ ] **V2 — Hàng 4 cụm trang bị thẳng tắp 1 hàng ngang:** Bỏ chia đều `grid-cols-4`, món thứ 3 ở `Cốt Lõi (Core)` không bao giờ rớt xuống dòng 2 hay để dấu `+` lơ lửng.
- [ ] **V3 — Hero Header y hệt `wr-meta.com`:** Đủ bảng **6 ô chỉ số Meta thật** (Hạng, Tỉ lệ thắng, Tỉ lệ chọn, Tỉ lệ cấm, Xu hướng, Điểm tướng), đủ vai trò (`Sát Thủ / Pháp Sư`), bấm 5 icon kỹ năng trên Hero mở **hộp xem nhanh ngay tại chỗ** thay vì nhảy tab đột ngột.
- [ ] **V4 — Icon đồ/ngọc nội tuyến trong đoạn TIPS:** `MẸO KHỞI ĐẦU`, `MẸO LÊN ĐỒ`, và đoạn mở đầu `BẢNG NGỌC` hiển thị icon 16×16 ngay cạnh tên trang bị/ngọc y hệt `wr-meta.com`.
- [ ] **V5 — Bảng Thứ Tự Nâng Kỹ Năng 5 hàng & viền màu từng chiêu:** Có hàng Nội tại `P` + 4 chiêu `Q/W/E/R`, đường lưới dọc mảnh, viền màu chuẩn (`Q` vàng, `W` cyan, `E` xanh lá, `R` đỏ hồng).
- [ ] **V6 — Tab DNA & Kỹ Năng 2 cột song song:** `01 / CHỈ SỐ CƠ BẢN` đặt cạnh `02 / HỒ SƠ LỐI CHƠI` (hiển thị điểm `.../100`) trên desktop.
- [ ] **V7 — Token CSS Tactical Dark HUD gốc của `wr-meta.com`:** Nhúng đủ biến `--wrm2-*`, lưới nền kỹ thuật 24px `.wrm2-grid-header`, gạch phát quang neon `#1cfb8c`.
- [ ] **V8 — Test & Kiểm Chứng Trực Quan Bản Live:** Khóa SHA-256 `tests/31`, đạt **31/31 bộ test PASS**, **27/27 khóa SHA-256 nguyên vẹn**, build xanh, đẩy GitHub, kiểm tra GitHub Actions `success`, và chụp kiểm chứng lại trực tiếp trên bản live đảm bảo **0 ảnh vỡ**.
