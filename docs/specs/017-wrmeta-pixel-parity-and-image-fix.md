# SPEC 017 — Khớp Pixel & UI/UX 100% Với `wr-meta.com/1-ahri.html` (Vá Triệt Để 7 Lỗi Trực Quan Bản Live)

**Nguồn đối chiếu trực tiếp:** Ảnh chụp trình duyệt thực tế giữa `https://wr-meta.com/1-ahri.html` và `https://halodae99.github.io/HALODAE-WR/#/tuong/ahri` (1280×900).

---

## 1. 7 Lỗi Trực Quan & Chức Năng Bắt Được Cần Vá Dứt Điểm

1. **Vỡ ảnh hàng loạt (`net::ERR_BLOCKED_BY_ORB`) do trỏ về `game.gtimg.cn`:**
   - Toàn bộ 5 icon kỹ năng (`P/Q/W/E/R`), một nửa icon Tab Đồ Khắc Chế, icon đồ/ngọc/tướng Kèo Khắc Chế đều dùng `game.gtimg.cn` bị chặn trên GitHub Pages, trong khi `wr-meta.com/uploads/...` trả HTTP `200` (`CORP: null`), sắc nét AVIF/WEBP và tải mượt 100%.
   - **Yêu cầu:** Ưu tiên tuyệt đối URL ảnh gốc từ `https://wr-meta.com/uploads/...` cho **5 kỹ năng, tất cả trang bị, bảng ngọc, phép bổ trợ, đồ khắc chế, ngọc thay thế (`Đốn Hạ`), và ảnh chân dung tướng trong Kèo Khắc Chế / Cộng Hợp** (trả về ảnh fallback chỉ khi `wr-meta.com` không có).
2. **Hàng 4 cụm trang bị (`PHÉP BỔ TRỢ | KHỞI ĐẦU | CỐT LÕI | GIÀY`) bị rớt dòng ở ô `CỐT LÕI`:**
   - Chia đều `grid-cols-4` làm ô `Cốt Lõi` (3 món) bị chật, rớt `Kiếm Tai Ương` xuống hàng 2 và để lại dấu `+` lơ lửng.
   - **Yêu cầu:** Dùng bố cục flex/tỉ lệ tự nhiên 1 hàng ngang trên desktop (`lg:flex-nowrap`, chia độ rộng theo số món) để **3 món Cốt Lõi + 2 Phép + 2 Khởi Đầu + 2 Giày luôn thẳng tắp 1 hàng ngang** như `wr-meta.com`.
3. **Hero Header thiếu khối 6 ô chỉ số Meta thật, thiếu vai trò phụ (`Sát Thủ / Pháp Sư`), lệch nhãn bản vá (`7.0c` vs `7.3I`) & bấm 5 kỹ năng ở Hero chưa bật tooltip tại chỗ:**
   - **Yêu cầu:**
     - Bóc trực tiếp khối `.champ-profile-stats` từ `wr-meta.com` (`tier`, `winRate`, `pickRate`, `banRate`, `trend`, `championScore`) và danh sách vai trò thật trên Hero (`Assassin / Mage` → `Sát Thủ / Pháp Sư`).
     - Hiển thị bảng 6 ô chỉ số Meta bên phải Hero đúng y hệt bố cục `wr-meta.com` (chỉ số thật, 0 bịa đặt).
     - Bấm vào 5 icon `[P][Q][W][E][R]` trên Hero mở **thẻ xem nhanh kỹ năng ngay dưới Hero** (có hồi chiêu, năng lượng, mô tả + nút chuyển sang xem Video ở tab DNA) thay vì tự động đá khỏi tab hiện tại.
     - Đồng bộ nhãn bản vá ở thanh Header trên cùng lấy từ bản vá mới nhất (không còn hiển thị cũ `7.0c` gây lệch mắt).
4. **Đoạn `MẸO KHỞI ĐẦU`, `MẸO LÊN ĐỒ` & mở đầu `BẢNG NGỌC` chưa có icon nhỏ nội tuyến cho trang bị/ngọc:**
   - **Yêu cầu:** Tạo component `InlineEntityText` tự động nhận diện tên trang bị/ngọc trong đoạn TIPS và gắn icon nhỏ 16×16 (`wr-meta.com/uploads/...`) + tên nổi bật ngay trong câu y hệt `wr-meta.com`.
5. **Bảng `Thứ Tự Nâng Kỹ Năng` chưa giống màu sắc & bố cục 5 hàng của `wr-meta.com`:**
   - **Yêu cầu:** Hiển thị đủ **5 hàng** (có hàng Nội tại `P` trên cùng + `Q, W, E, R`), lưới kẻ dọc mảnh `#263036`, mỗi ô cấp độ tô **nền tối + viền màu sắc riêng từng phím** (`Q` vàng `#ffbc00`, `W` cyan `#60f0ff`, `E` xanh `#2bff65`, `R` đỏ `#ff1c5c`) y hệt `wr-meta.com`.
6. **Tab `DNA & Kỹ Năng` xếp chồng dọc thay vì 2 cột song song:**
   - **Yêu cầu:** Đặt `01 / CHỈ SỐ CƠ BẢN` (10 chỉ số) và `02 / HỒ SƠ LỐI CHƠI` (4 thanh ngang có điểm `100/100`, `33/100`, `67/100`) cạnh nhau **2 cột song song** trên desktop như `wr-meta.com`, có thanh kéo cấp độ 1→15 và nút `LV 1 | LV 5 | LV 10 | LV 15` ngay trên cùng.
7. **Áp dụng đúng 100% hệ Token CSS Tactical Dark HUD của `wr-meta.com`:**
   - Khai báo chuẩn bộ biến CSS gốc của `wr-meta.com` trong `src/index.css`: `--wrm2-canvas: #0c0f10`, `--wrm2-panel: #0e1214`, `--wrm2-panel2: #12181b`, `--wrm2-line: #263036`, `--wrm2-line-strong: #43515a`, `--wrm2-mint: #1cfb8c`, `--wrm2-cyan: #60f0ff`, `--wrm2-red: #ff1c5c`, `--wrm2-yellow: #ffbc00`, kết hợp **nền lưới kỹ thuật 24px (`wrm2-grid-bg`)** ở tiêu đề các khối và đường gạch sáng neon `#1cfb8c` dưới tab đang chọn.
   - Giữ tương thích tuyệt đối với **26/26 tệp test khóa SHA-256** (`tests/01..30`).
