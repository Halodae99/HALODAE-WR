# TASKS — SPEC 016: Dọn Sạch 100% Thông Tin Cũ Tự Làm & Bê Nguyên Xi WR-Meta

## Nhóm 1 — Schema & Dữ Liệu Sạch 100% WR-Meta (`src/core/types/` & `scripts/sync/`)
- **T1:** Cập nhật `src/core/types/champion-detail-file.ts` thêm `heroSplashUrl?: string`, `wrmetaPatchLabel?: string`, `updatedDateVi?: string` vào `ChampionDetailWrMetaBlock`.
- **T2:** Cập nhật `scripts/sync/translations/wrmeta-ahri-vi.ts` bổ sung công dụng chuẩn WR-Meta cho `voidstaff` (đồng bộ `passiveVi` 40% Xuyên Kháng Phép), `cosmicdrive` (đồng bộ `passiveVi` không còn `0 Tốc Độ Di Chuyển`), `hextechroketbelt` (bỏ giá `500g` cũ, ghi đúng nội tại WR-Meta), `stormsurge` (`Bão Tố Sấm Sét`), `infinityorb` (`Ngọc Vô Cực`), và bảng dịch tiêu đề Community Build (`Explosive Damage` → `Sát Thương Bùng Nổ`).
- **T3:** Cập nhật `scripts/sync/adapters/wrmeta-detail-adapter.ts`:
  - Trích xuất `.champ-profile-hero img` (`heroSplashUrl`), badge bản vá (`wrmetaPatchLabel`), ngày cập nhật (`updatedDateVi`), và tiêu đề thật của Community Builds (`h3`).
  - Khi `SHARED_ITEM_DETAIL_VI` đã có dữ liệu chuẩn WR-Meta cho một món đồ, **TUYỆT ĐỐI KHÔNG trộn đè `passiveVi` hoặc `cost` hay `statsSummaryVi` từ `game-encyclopedia.json` cũ** để xóa tận gốc mọi sai lệch từ kho cũ.
- **T4:** Chạy `npx tsx scripts/sync/build-champion-batch.ts --champs=ahri` cập nhật `public/data/champions/ahri.json`.

## Nhóm 2 — Giao Diện Hướng Dẫn Tướng Y Hệt 100% `wr-meta.com/1-ahri.html` (`src/features/champion-guide/`)
- **T5:** Cập nhật `ChampionDetailPage.tsx`:
  - Xóa hoàn toàn `<ChampionFullStatsPanel />`, khối `Giáo Án "Hay Nhưng Độc Lạ"`, nút `"Đưa sang Trợ lý Trong Trận"`, nhãn `"Đủ 10/10 mục WR-Meta"`, `"HỒ SƠ TƯỚNG TỐC CHIẾN · WR-META TACTICAL"`.
  - Dựng **Hero Header chuẩn `.champ-profile-hero`**: ảnh bìa `heroSplashUrl`, Đường, Bản vá (`BẢN 7.3`), vai trò, mô tả ngắn, và dải 5 icon kỹ năng nhanh `[P][Q][W][E][R]` bấm là mở ngay kỹ năng tương ứng ở tab `DNA & Kỹ Năng`.
  - Dựng **Thanh 8 Tab ngang đúng 100% thứ tự `wr-meta.com`**: `build` (`Trang Bị & Ngọc`), `dna` (`DNA & Kỹ Năng`), `patch` (`Bản Vá`), `counters` (`Khắc Chế`), `counter-items` (`Đồ Khắc Chế`), `combo` (`Combo`), `tips` (`Mẹo Chơi`), `con` (`Mạnh & Yếu`).
- **T6:** Cập nhật `ChampionWrMetaBuildSection.tsx`:
  - Thêm chế độ `view: 'build' | 'dna'` + `selectedSkillIdx` / `onSelectSkillIdx`.
  - Xóa bỏ `resolveEquippedItemTooltipData` và hộp `Công thức mảnh ghép` từ encyclopedia cũ.
  - Ở `view="dna"`, hiển thị đúng 2 khối của `wrm2-guide-panel-dna`: Bảng 10 Chỉ Số Cơ Bản Lv 1→15 + 4 thanh Hồ Sơ Lối Chơi, ngay bên dưới là Kỹ Năng & Mẹo `[P][Q][W][E][R]` + Video MP4.
- **T7:** Cập nhật `ChampionCounterAndSynergySection.tsx`:
  - Thêm chế độ `view: 'counters' | 'counter-items'`.
  - Xóa bỏ `resolveEquippedItemTooltipData` và dòng `Mảnh ghép (+` từ encyclopedia cũ.
- **T8:** Cập nhật `ChampionGameplayGuideSection.tsx`:
  - Thêm chế độ `view: 'combo' | 'tips' | 'con'`.
  - Xóa sạch 100% khối `Ghi Chú Cá Nhân Của Bạn` (`Viết / Sửa ghi chú`, `Khôi phục gốc`, `onSaveOverride`, `onRestoreOriginal`).
  - Giữ ngăn gập phụ `<details>` WRChina ở cuối tab `tips` (đóng mặc định, kín đáo, bảo toàn test khóa `tests/28` & `tests/29`).

## Nhóm 3 — Đồng Bộ WR-Meta Tactical Dark Toàn Web (`Layout.tsx` & `ChampionCatalogPage.tsx`)
- **T9:** Cập nhật `src/shared/Layout.tsx` sang nền `#0a0e13`, viền sắc cạnh `border-white/10`, màu nhấn `#34f5a1`, `font-mono`; xóa chữ cũ `"Nghiên cứu sâu Meta & Trợ lý Tốc Chiến"`, `"Mở dạy chơi 30 giây"`.
- **T10:** Cập nhật `src/features/champion-guide/ChampionCatalogPage.tsx` sang phong cách WR-Meta Tactical Dark (lưới thẻ chân dung sắc cạnh `#0e141b`, viền hover `#34f5a1`); xóa chữ cũ `"Kho Tướng & Dạy Chơi 30 Giây"`, `"góc phân tích 3 nguồn"`, `"Đã ghi chú"`.

## Nhóm 4 — Kiểm Định & Triển Khai Bản Live
- **T11:** Chạy `npx tsc --noEmit`, `npm test` (30/30 PASS), `npm run build`, kiểm tra 0 CJK, 0 `"0% AI"`, 26/26 SHA-256 khóa nguyên vẹn.
- **T12:** Viết báo cáo hội tụ Spec 016, đẩy GitHub, xác minh GitHub Actions `conclusion = success` và bản live `build-version.json` + `data/champions/ahri.json` HTTP 200.
