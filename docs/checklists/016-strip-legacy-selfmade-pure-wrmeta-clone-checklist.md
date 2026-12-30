# CHECKLIST — SPEC 016: Dọn Sạch 100% Thông Tin Cũ Tự Làm & Bê Nguyên Xi WR-Meta

## A. Xóa Sạch 100% Khối Cũ Tự Làm Trên Trang Hướng Dẫn Tướng
- [ ] **P1:** Xóa hoàn toàn `<ChampionFullStatsPanel />` (LoL Wiki + Loadouts cũ + dòng "Giả Lập Giao Tranh 2D") khỏi `ChampionDetailPage.tsx`.
- [ ] **P2:** Xóa hoàn toàn khối `Giáo Án "Hay Nhưng Độc Lạ" Của Bạn` và chữ `"Độc Lạ"` khỏi `ChampionDetailPage.tsx`.
- [ ] **P3:** Xóa hoàn toàn khối `Ghi Chú Cá Nhân Của Bạn` (`Viết / Sửa ghi chú`, `Khôi phục gốc`) khỏi `ChampionGameplayGuideSection.tsx`.
- [ ] **P4:** Xóa hoàn toàn nút `"Đưa sang Trợ lý Trong Trận"`, nhãn tự ghi `"Đủ 10/10 mục WR-Meta"`, và hộp `Công thức mảnh ghép` từ encyclopedia cũ khỏi trang chi tiết tướng.

## B. Bê Nguyên Xi 100% Cấu Trúc & Nội Dung `wr-meta.com/1-ahri.html`
- [ ] **P5:** Hero Header y hệt `.champ-profile-hero`: ảnh bìa splash WR-Meta (`heroSplashUrl`), Đường, Bản vá, Vai trò và thanh 5 icon kỹ năng nhanh `[P][Q][W][E][R]`.
- [ ] **P6:** Thanh 8 tab ngang đúng thứ tự `wr-meta.com`: `Trang Bị & Ngọc` · `DNA & Kỹ Năng` · `Bản Vá` · `Khắc Chế` · `Đồ Khắc Chế` · `Combo` · `Mẹo Chơi` · `Mạnh & Yếu`.
- [ ] **P7:** Dữ liệu trang bị trong `ahri.json` sạch 100% chuẩn WR-Meta — không còn bug `"cho 0 Tốc Độ Di Chuyển"`, không còn lệch `35%` vs `40%` ở Trượng Hư Vô, không còn giá `500g` ở Đai Lưng Hextech.

## C. Đồng Bộ Phong Cách WR-Meta Tactical Dark Toàn Web (Q2 = A)
- [ ] **P8:** `Layout.tsx` (Header/Nav) và `ChampionCatalogPage.tsx` chuyển sang phong cách WR-Meta Tactical Dark (`#0a0e13`, `#0e141b`, `#34f5a1`, `font-mono`, viền `border-white/10`), xóa sạch chữ cũ `"Dạy Chơi 30 Giây"`, `"góc phân tích 3 nguồn"`, `"Đã ghi chú"`.

## D. Kiểm Định Tự Động & Bảo Toàn Toàn Vẹn
- [ ] **P9:** Viết & khóa SHA-256 tệp `tests/30-pure-wrmeta-zero-legacy-guide.test.ts` (TDD RED trước khi code).
- [ ] **P10:** `npx tsc --noEmit` 0 lỗi, `npm test` **30/30 bộ test PASS**, `npm run build` xanh, 0 ký tự Trung Quốc, 0 chuỗi `"0% AI"`, **26/26 tệp test khóa SHA-256 nguyên vẹn**.
- [ ] **P11:** Đẩy GitHub, chờ GitHub Actions `conclusion = success` và kiểm tra trực tiếp `build-version.json` + `data/champions/ahri.json` bản live HTTP 200 trước khi bàn giao.
