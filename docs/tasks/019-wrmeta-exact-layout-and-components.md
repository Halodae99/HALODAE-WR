# TASKS 019 — Danh Sách Công Việc Chi Tiết

1. **T19.1 (SDD Bước 7 — Khóa Test 33):** Tạo `tests/33-wrmeta-exact-components-and-two-col-layout.test.ts`, xác nhận TDD RED, ghi SHA-256 vào `docs/tasks/019-test-lock-manifest.md` và xin duyệt Gate 2.
2. **T19.2 (Icons & CSS Tokens):** Tạo `src/shared/WrMetaIcons.tsx` (`RoleIconSvg`, `LaneIconSvg`, `TierHexOutlineSvg`) và thêm `.wrm2-bevel` vào `src/index.css`.
3. **T19.3 (Sidebar Thu Gọn + Menu Con 6 Vai Trò):** Cập nhật `src/shared/Layout.tsx` (hiện từ `md:`, nút thu gọn `60px ↔ 232px`, accordion 6 vai trò xanh neon dưới `Hướng Dẫn Tướng`) và `src/features/champion-guide/ChampionCatalogPage.tsx` (đồng bộ `?role=` từ URL).
4. **T19.4 (Hero Header + Thanh Lọc Nhanh):** Cập nhật `src/features/champion-guide/ChampionDetailPage.tsx` khớp Ảnh 2 & 3 (icon vai trò xanh neon trước tên, mô tả ngắn, 5 kỹ năng viền màu theo phím, `TierHexOutlineSvg`, 6 chỉ số trong suốt 2×3 `xl+` / 1 hàng 6 cột `md..lg`, thanh 5 đường + nút nhanh dưới Hero).
5. **T19.5 (Bố Cục 2 Cột Build | Runes + Ability Order & Community Builds 4 Cột):** Cập nhật `src/features/champion-guide/ChampionWrMetaBuildSection.tsx` khớp Ảnh 4, 5, 6, 7, 8.
6. **T19.6 (Converge & Live Verification):** Chạy `npx tsc --noEmit`, `npx vitest run --fileParallelism=false` (33/33 PASS), `npm run build`, kiểm tra 29/29 SHA-256 locks, push `main`, chờ GitHub Actions `conclusion=success`, chụp ảnh live ở cả **1440×900** và **960×900 (chia đôi)** để tự mắt đối chiếu từng ảnh với 8 ảnh người dùng gửi!
