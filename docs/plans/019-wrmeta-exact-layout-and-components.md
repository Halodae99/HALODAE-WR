# PLAN 019 — Kế Hoạch Kỹ Thuật Khớp Chi Tiết WR-Meta (8 Ảnh Đối Chiếu)

## 1. Bộ Icon Vector Vai Trò & Đường Chuẩn WR-Meta (`src/shared/WrMetaIcons.tsx`)
- Tạo module SVG tinh gọn không phụ thuộc ảnh ngoài:
  - **6 Icon Vai Trò** (tô màu xanh neon `#1cfb8c` hoặc `currentColor`): `RoleIconSvg` cho `assassin`, `fighter`, `mage`, `marksman`, `support`, `tank` (đồng bộ cả Sidebar Ảnh 1 và Hero Header Ảnh 2).
  - **5 Icon Đường** (`LaneIconSvg`): `baron`, `jungle`, `mid`, `dragon`, `support` (dùng cho thanh 5 đường ngay dưới Hero Ảnh 3 và bộ lọc `MetaLabPage` / `ChampionCatalogPage`).
  - **Huy hiệu Lục Giác Viền Rỗng (`TierHexOutlineSvg`)**: SVG polygon 6 cạnh nét viền neon (`stroke="#ffbc00"` / `#ff1c5c` / `#60f0ff`), nền tối trong suốt, chữ Tier sắc nét chính giữa (y hệt Ảnh 2 & 3).

## 2. CSS Cyber-Bevel & Trục Dọc Bảng Ngọc (`src/index.css`)
- Thêm `.wrm2-bevel`: vát góc chéo trên-trái / dưới-phải (`clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)`).
- Giữ toàn bộ `.wrm2-sidebar-rail`, `.wrm2-hex-badge`, `.wrm2-tab-rail`, `.wrm2-grid-header` (tương thích 100% với `tests/31` & `tests/32`).

## 3. Sidebar Dọc Thu Gọn `56px ↔ 232px` + Menu Con 6 Vai Trò (`src/shared/Layout.tsx` & `ChampionCatalogPage.tsx`)
- Hiện Sidebar dọc từ breakpoint **`md:` (`768px+`)** thay vì `lg:` (`1024px+`):
  - Ở `md..xl` (`768px–1279px`, cửa sổ chia đôi màn hình): mặc định thu gọn thành **Mini Sidebar dọc `60px` chỉ icon xanh neon `#1cfb8c` + đường ray dọc neon** (bấm nút `[>|]` trên đầu để bung rộng `232px`).
  - Ở `xl+` (`1280px+`): mặc định mở rộng `232px` (bấm nút `[|<]` để thu gọn `60px`).
  - Điện thoại `< 768px`: giữ Drawer + Bottom Nav 5 nút gọn gàng.
- Dưới mục **`Hướng Dẫn Tướng`**, thêm nút mũi tên xổ xuống **`^ / v`** mở danh sách 6 Vai Trò (`Sát Thủ`, `Đấu Sĩ`, `Pháp Sư`, `Xạ Thủ`, `Hỗ Trợ`, `Đỡ Đòn`) với `RoleIconSvg` màu `#1cfb8c`, liên kết tới `/tuong?role=<id>`.
- Cập nhật `ChampionCatalogPage.tsx` đọc query `?role=` từ `useSearchParams` để tự đồng bộ bộ lọc vai trò khi bấm từ Sidebar!

## 4. Hero Header & Thanh Công Cụ Dưới Hero (`src/features/champion-guide/ChampionDetailPage.tsx`)
- Đặt `RoleIconSvg` màu `#1cfb8c` ngay trước tên tướng `AHRI` trong `<h1>`.
- Thêm đoạn giới thiệu ngắn chuẩn WR-Meta ngay dưới dòng `Cập nhật: ...`.
- Viền màu 5 nút kỹ năng `[P][Q][W][E][R]` theo đúng mã màu từng phím.
- **Khối 6 chỉ số Meta**:
  - `xl+`: nằm bên phải trong suốt đè lên Splash Art (chỉ kẻ `divide-[#263036]/75`, không đóng hộp đục, không tiêu đề thừa), dùng `TierHexOutlineSvg` + mũi tên nhỏ `▼ / ▲`.
  - `md..lg`: tự chuyển thành **1 hàng ngang 6 cột (`grid-cols-6`)** ngay dưới Hero giống Ảnh 3.
- **Thanh công cụ ngay dưới Hero**: 5 nút icon Đường (`LaneIconSvg`, đánh sáng đường hiện tại màu `#1cfb8c`), ô `Kim Cương+`, 3 nút nhanh `Bảng Xếp Hạng` (`/meta`), `Bách Khoa` (`/bach-khoa`), `Build Cộng Đồng` (cuộn mượt xuống `#wrm2-community-builds`), và badge `BẢN 7.3I`.

## 5. Bố Cục 2 Cột Song Song Desktop + Thoáng Sạch Build / Runes / Ability Order / Community Builds (`src/features/champion-guide/ChampionWrMetaBuildSection.tsx`)
- Thêm banner đầu mục `HƯỚNG DẪN TƯỚNG / BUILD` → `◆ {Đường} {TÊN} — Bộ Trang Bị`.
- Chuyển bố cục chính sang **`grid gap-4 xl:grid-cols-12`**:
  - **Cột Trái (`xl:col-span-6`) — `TRANG BỊ & PHÉP BỔ TRỢ`:**
    - `MẸO KHỞI ĐẦU` thoáng trực tiếp trên nền `#0e1214`.
    - 4 nhóm `Phép Bổ Trợ / Khởi Đầu / Cốt Lõi / Giày` đặt thoáng không hộp con viền dày, icon dùng `.wrm2-bevel` vát góc.
    - `MẸO LÊN ĐỒ` thoáng trực tiếp.
    - `LỘ TRÌNH 6 MÓN (EXAMPLE BUILD)`: bỏ badge `#1..#6` che góc ảnh, 3 món đầu nối `+`, 3 món sau nối `↔`, vòng tròn `⇄` dưới món có lựa chọn thay thế.
    - Hộp `CHI TIẾT TRANG BỊ` chỉ hiện khi người dùng bấm chọn 1 món (mặc định `null` để giữ giao diện sạch thoáng như WR-Meta, bấm bất kỳ món nào là bung hộp chi tiết đầy đủ ngay tại chỗ + nút đóng `×`).
  - **Cột Phải (`xl:col-span-6`) — Xếp Chồng `BẢNG NGỌC` + `THỨ TỰ NÂNG KỸ NĂNG`:**
    - **`BẢNG NGỌC`**: giữ đủ phần mô tả intro có icon inline; **Ngọc Siêu Cấp** tách trên bằng đường kẻ ngang; **Nhánh Chính** có icon nhánh tròn xanh + đường dọc `w-[2px]` xuyên tâm qua 3 ngọc; **Nhánh Phụ** có icon nhánh tròn vàng + đường dọc vàng nối xuống ngọc phụ; bỏ hộp viền phụ dưới mỗi viên ngọc để chữ thoáng sạch (bấm vào viên ngọc để mở thêm mẹo chi tiết).
    - **`THỨ TỰ NÂNG KỸ NĂNG`**: dùng CSS Grid `grid-cols-[48px_repeat(15,minmax(0,1fr))]` — cột đầu cố định `48px` chỉ hiển thị 5 icon kỹ năng vuông (rê chuột hiện tên chiêu đầy đủ), còn **15 cột cấp `1..15` chia đều `1fr` kéo dài kín 100% bề ngang hộp từ sát icon kỹ năng tới sát mép phải**, tuyệt đối **0 khoảng trống đen thừa** ở mọi độ rộng màn hình!
- **Khối `BỘ TRANG BỊ CỘNG ĐỒNG` (`id="wrm2-community-builds"`):**
  - Header lưới kỹ thuật 24px `HƯỚNG DẪN TƯỚNG / BỘ TRANG BỊ CỘNG ĐỒNG` → `◆ {Đường} {TÊN} — Bộ Trang Bị Cộng Đồng`.
  - Bên trong mỗi thẻ Build Cộng Đồng là **4 cột ngang chuẩn Ảnh 8**:
    1. `TRANG BỊ ĐẦY ĐỦ` (6 ô ảnh `44×44px` có `.wrm2-bevel`)
    2. `BẢNG NGỌC` (**5 vòng tròn icon ngọc thật `38×38px`** viền đỏ/xanh lá + tooltip tên & hiệu ứng khi rê chuột/bấm)
    3. `PHÉP BỔ TRỢ` (**2 ô ảnh vuông `44×44px`**)
    4. `ƯU TIÊN KỸ NĂNG` (**3 ô ảnh kỹ năng vuông `44×44px`** gắn badge `[Q] → [E] → [W]` nối bằng mũi tên xanh neon!).
