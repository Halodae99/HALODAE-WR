# SPEC 019 — Khớp Từng Chi Tiết Bố Cục & Thành Phần Giao Diện WR-Meta Theo 8 Ảnh Đối Chiếu

**Ngày lập:** 2026-12-31  
**Nguồn yêu cầu:** 8 ảnh chụp so sánh trực tiếp giữa HALODAE WR và `wr-meta.com` do chủ sở hữu cung cấp.  
**Hiến pháp áp dụng:** `docs/constitution.md` — Quy trình 9 bước SDD, bảo toàn 28/28 tệp test khóa trước đó (`tests/01..32`), 100% Tiếng Việt (0 chữ Trung), 0 `"0% AI"`, 0 gọi AI API.

---

## 8 Nhóm Sai Lệch Cần Sửa Dứt Điểm (Theo Đúng 8 Ảnh Đối Chiếu)

1. **Ảnh 1 & Ảnh 3–8 — Sidebar Dọc Thu Gọn (`56px ↔ 232px`) + Menu Con 6 Vai Trò Kèm Icon Vector Xanh Neon:**
   - Mục **Hướng Dẫn Tướng** trong Sidebar có mũi tên xổ xuống (`^ / v`) gồm 6 vai trò với icon SVG riêng màu xanh neon `#1cfb8c`: **Sát Thủ, Đấu Sĩ, Pháp Sư, Xạ Thủ, Hỗ Trợ, Đỡ Đòn** (bấm vào nhảy thẳng `/tuong?role=<id>` và tự kích hoạt bộ lọc vai trò trên `ChampionCatalogPage.tsx`).
   - Hỗ trợ nút thu gọn/mở rộng **`[|<]` (`56px` Mini Icon Sidebar ↔ `232px` Full Sidebar)** giống `wr-meta.com`.
   - Ở cửa sổ trung bình / chia đôi màn hình (`768px–1279px`, `md+`), **luôn giữ Mini Sidebar dọc `56px` + đường ray neon xanh bên trái** (không biến mất thành mobile bottom bar như hiện tại — chỉ dùng Bottom Nav trên điện thoại `< 768px`).
   - Đồng bộ icon điều hướng trong Sidebar sang tông xanh neon `#1cfb8c` sắc nét.

2. **Ảnh 2 & Ảnh 3 — Hero Header Tướng Khớp Pixel 100%:**
   - Đặt **icon SVG vai trò xanh neon `#1cfb8c`** trực tiếp ngay trước tên tướng **`AHRI`** (thay cụm chữ badge `VAI TRÒ: SÁT THỦ / PHÁP SƯ`).
   - Hiển thị **đoạn mô tả giới thiệu ngắn chuẩn WR-Meta** ngay dưới ngày cập nhật (`Liên Minh Huyền Thoại: Tốc Chiến {TÊN}, vai trò — {VAI TRÒ}...`).
   - Tô **viền màu theo phím cho 5 ô kỹ năng `[P][Q][W][E][R]`** trên Hero: `P` `#a56cff`, `Q` `#ffbc00`, `W` `#60f0ff`, `E` `#2bff65`, `R` `#ff1c5c`.
   - **Khối 6 chỉ số Meta (`HẠNG / TỈ LỆ THẮNG / TỈ LỆ CHỌN / TỈ LỆ CẤM / XU HƯỚNG / ĐIỂM TƯỚNG`):**
     - **Huy hiệu Hạng `A/S/S+`**: chuyển thành **lục giác VIỀN RỖNG SVG (hexagonal outline)** nền trong suốt, nét viền + chữ màu vàng/đỏ neon, kèm mũi tên xu hướng nhỏ `▼ / ▲`.
     - Trên desktop rộng (`xl+`): đè **trong suốt không hộp nền đục**, chỉ kẻ đường hairline 2×3 trực tiếp lên nền Splash Art sáng rõ (bỏ tiêu đề thừa `"HIỆU SUẤT XẾP HẠNG"`).
     - Trên màn hình trung bình (`md..lg` — cửa sổ chia đôi Ảnh 3): tự chuyển thành **1 hàng ngang 6 cột (`grid-cols-6`)** gọn gàng ngay dưới Hero.
   - Thêm **thanh công cụ lọc nhanh ngay dưới Hero** giống Ảnh 3 bên phải: 5 icon Đường (Baron / Rừng / Giữa / Rồng / Hỗ Trợ — đánh sáng đường chính), nhãn `Kim Cương+`, 3 nút nhanh `Bảng Xếp Hạng` (`/meta`), `Bách Khoa` (`/bach-khoa`), `Build Cộng Đồng` (cuộn tới mục Build Cộng Đồng) và nhãn `BẢN 7.3I`.

3. **Ảnh 4 & Ảnh 5 — Khối Trang Bị & Phép Bổ Trợ Thoáng Sạch + Vát Góc Cyber-Bevel:**
   - Thêm thanh banner mở mục `HƯỚNG DẪN TƯỚNG / BUILD` → `◆ Đường Giữa AHRI — Bộ Trang Bị`.
   - Đặt `MẸO KHỞI ĐẦU` & `MẸO LÊN ĐỒ` trực tiếp thoáng trên bề mặt panel `#0e1214` (bỏ hộp khung viền lồng khung thừa).
   - Đặt **4 nhóm `Phép Bổ Trợ / Khởi Đầu / Cốt Lõi / Giày`** thoáng trực tiếp trên cùng 1 bề mặt (không đóng 4 hộp viền xám dày cộm quanh từng nhóm).
   - Áp dụng **khung icon vát góc chéo `.wrm2-bevel`** chuẩn WR-Meta; ở **`Lộ Trình 6 Món (Example Build)`**, bỏ badge `#1..#6` che góc ảnh, giữ dấu `+` cho 3 món core, `↔` cho 3 món tình huống, nút tròn `⇄` mảnh bên dưới món có đồ thay thế; hộp `CHI TIẾT TRANG BỊ` chỉ mở khi người dùng bấm chọn món (có nút đóng `×`).

4. **Ảnh 6 — Khối Bảng Ngọc Có Trục Dọc Xuyên Tâm & Bố Cục Sạch:**
   - **Ngọc Siêu Cấp (Keystone)** tách trên bằng đường kẻ mảnh.
   - **Nhánh Chính (`NHÁNH CHÍNH / PHÁP THUẬT`)**: icon tròn nhánh ở đầu + **đường trục dọc sáng xanh nối xuyên tâm** qua cả 3 vòng tròn ngọc; **Nhánh Phụ (`NHÁNH PHỤ / CHUẨN XÁC`)**: icon tròn nhánh vàng + **trục dọc vàng nối xuống** ngọc phụ.
   - Bỏ hộp khung viền dư thừa dưới từng viên ngọc để chữ thoáng sạch y hệt Ảnh 6 (chi tiết đầy đủ xem gọn khi bấm vào viên ngọc hoặc mở rộng mượt).

5. **Ảnh 7 & Ảnh 8 — Bố Cục Desktop 2 Cột Song Song (`Build` Trái | `Runes + Ability Order` Phải) & Thẻ `Community Builds` 4 Nhóm Ngang Đủ Icon:**
   - Trên màn hình rộng (`xl:grid-cols-12`):
     - **Cột Trái (`xl:col-span-6`):** Toàn bộ khối **`TRANG BỊ & PHÉP BỔ TRỢ`** (Mẹo khởi đầu + 4 nhóm Build + Mẹo lên đồ + Lộ trình 6 món).
     - **Cột Phải (`xl:col-span-6`):** Xếp chồng **`BẢNG NGỌC`** (trên) + **`THỨ TỰ NÂNG KỸ NĂNG`** (ngay dưới).
   - **`THỨ TỰ NÂNG KỸ NĂNG` (Ảnh 8):** Gọn chỉ hiện **5 ô icon kỹ năng vuông bên trái** (rê chuột hiện tên chiêu) + 15 cột cấp `1..15` vừa khít nửa màn hình bên phải!
   - **`BỘ TRANG BỊ CỘNG ĐỒNG` (Ảnh 8):** Header lưới 24px `HƯỚNG DẪN TƯỚNG / BỘ TRANG BỊ CỘNG ĐỒNG` + thẻ 4 cột ngang trên 1 hàng:
     1. **`TRANG BỊ ĐẦY ĐỦ`**: 6 ô ảnh trang bị lớn (`44×44px`)
     2. **`BẢNG NGỌC`**: **5 vòng tròn icon ngọc thật (`38×38px`)** viền màu đỏ/xanh lá (không dùng chip chữ nhỏ)
     3. **`PHÉP BỔ TRỢ`**: **2 ô ảnh vuông phép bổ trợ (`44×44px`)**
     4. **`ƯU TIÊN KỸ NĂNG`**: **3 ô ảnh kỹ năng (`44×44px`)** kèm badge phím `[Q] → [E] → [W]` nối bằng mũi tên xanh neon!
