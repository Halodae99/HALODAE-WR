# PLAN 021 — Kế Hoạch Kỹ Thuật Đủ 174 Tướng, Đa Vai Trò, Bảng Ngọc & Combo/Mẹo/Mạnh-Yếu Chuẩn WR-Meta

## 1. Các Nhóm Thay Đổi Chính
1. **Đa vai trò 144 tướng + 30 tướng `SẮP RA MẮT` (`upcoming-champions.json`):**
   - `src/core/types/index.ts`: Thêm `UpcomingChampion`, `UpcomingChampionsData`.
   - `scripts/sync/adapters/wrmeta-adapter.ts` & `scripts/sync/cli.ts`: Thêm `fetchWrMetaRoleDirectory()`, `reconcileChampionRolesWithWrMeta()`, `buildUpcomingChampionsDataset()`.
   - `src/shared/DataContext.tsx`: Tải thêm `data/upcoming-champions.json` (`upcomingChampions`, `upcomingChampionMap`).
   - `src/features/champion-guide/ChampionCatalogPage.tsx`: Hợp nhất 144 + 30 = **174 tướng**, sửa reset `lane` về `'all'` khi bấm vai trò từ Sidebar, hiện nhãn **`SẮP RA MẮT`**, số lượng tướng và nhãn 2 vai trò trên thẻ.
   - `src/features/champion-guide/ChampionDetailPage.tsx`: Hỗ trợ mở trang chi tiết cho 30 tướng `SẮP RA MẮT` (Hero + nhãn `SẮP RA MẮT` + 5 kỹ năng tiếng Việt + link `wr-meta.com`).
2. **Bảng Ngọc chuẩn 100% `wr-meta.com`:**
   - `src/shared/WrMetaIcons.tsx`: Thêm `RuneTreeIconSvg` (5 nhánh ngọc chuẩn Tốc Chiến) và `getRuneVisualTheme(...)`.
   - `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`: Dùng màu động & icon nhánh thật + viền vòng tròn đôi cho cả Bảng Ngọc chính và 5 vòng tròn Build Cộng Đồng.
   - `scripts/sync/translations/wrmeta-ahri-vi.ts` & `scripts/sync/adapters/wrmeta-detail-adapter.ts`: Phủ 100% `shortTagVi` & mô tả tiếng Việt 7.3i cho mọi viên ngọc (gồm `Tác Động Bất Chợt` sát thương chuẩn, `Battle Zeal` → `Nhiệt Huyết Chiến Đấu`...).
3. **Combo Video + Icon Kỹ Năng/Kiếm AA, Mẹo Chơi & Mạnh/Yếu chuẩn 100% `wr-meta.com`:**
   - `src/core/types/champion-detail-file.ts`: Thêm `videoUrl?: string`, `posterUrl?: string` vào `ChampionDetailComboEntry`.
   - `scripts/sync/adapters/wrmeta-detail-adapter.ts`:
     - Sửa parser combo đọc đúng `.wrm2-combo-step` (hết lặp đôi bước `E>E>R>R`) + trích `videoUrl` & `posterUrl` từ `#wrm2-guide-panel-combo`.
     - Sửa parser `#wrm2-guide-panel-tips` & `#wrm2-guide-panel-con` đọc đủ `.wrm2-legacy-card` + bổ sung bản dịch Việt hóa đầy đủ cho cả `fiora`, `jinx`, `leesin`, `thresh` (không còn `tipsSections: []` hay chỉ 1 đoạn ngắn).
   - `src/features/champion-guide/ChampionGameplayGuideSection.tsx`:
     - **Combo:** Bố cục 2 cột (`lg:grid-cols-12`) với `<video controls poster={...}>` + overlay nút Play bên trái, dãy ô ảnh kỹ năng lớn `56×56px` + ảnh kiếm `https://wr-meta.com/uploads/aa.png` + ảnh Tốc Biến + nhãn phím viền màu dưới đáy bên phải, giải thích chi tiết bên dưới.
     - **Mẹo Chơi:** Thẻ editorial xếp dọc rộng thoáng `.wrm2-legacy-editorial` với đầu mục `01 / LỜI KHUYÊN CHIẾN THUẬT` + nhãn `HƯỚNG DẪN` + văn bản monospace có icon kỹ năng trong dòng (giữ `<details>` thu gọn cuối trang cho `tests/29`).
     - **Mạnh & Yếu:** 2 thẻ tối `#0c0f10` viền `#263036` chuẩn `.wrm2-legacy-card` với đầu mục `01 / PHÂN TÍCH KÈO ĐẤU` · `ĐIỂM MẠNH` (`LỢI THẾ`) & `02 / PHÂN TÍCH KÈO ĐẤU` · `ĐIỂM YẾU` (`RỦI RO`).
   - Cập nhật lại 5 tệp `public/data/champions/{ahri,fiora,jinx,leesin,thresh}.json`.

## 2. Kiểm Thử & Hội Tụ
- **Bước 7:** Khóa `tests/35-full-wrmeta-multi-roles-upcoming-runes-gameplay.test.ts` (TDD RED → SHA-256 lock).
- **Bước 8–9:** Triển khai, chạy `tsc --noEmit`, `npx vitest run --fileParallelism=false` (**35/35 suite PASS**), `npm run build`, đẩy GitHub Pages, xác minh CI `success` + chụp ảnh kiểm chứng live cả 4 màn hình (`#/tuong?role=assassin`, `#/tuong/fiora` Bảng Ngọc, `#/tuong/ahri?tab=combo`, `#/tuong/ahri?tab=tips` & `con`).
