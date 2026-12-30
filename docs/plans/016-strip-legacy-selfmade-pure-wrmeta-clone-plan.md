# PLAN — SPEC 016: Dọn Sạch 100% Thông Tin Cũ Tự Làm & Bê Nguyên Xi 100% Trang Hướng Dẫn Tướng WR-Meta

**Quyết định đã chốt:** `Q1 = A` (y hệt 100% cấu trúc 8 tab + hero header của `wr-meta.com/1-ahri.html`), `Q2 = A` (đồng bộ WR-Meta Tactical Dark cho cả `Layout.tsx`, `ChampionCatalogPage.tsx` và toàn bộ trang Chi Tiết Tướng).

---

## 1. Kiến Trúc Làm Sạch Dữ Liệu (`ahri.json` & Bộ Trích Xuất WR-Meta)

1. **`src/core/types/champion-detail-file.ts`:**
   - Thêm các trường hero nguyên bản của `wr-meta.com`: `heroSplashUrl?: string`, `wrmetaPatchLabel?: string`, `updatedDateVi?: string`.
2. **`scripts/sync/adapters/wrmeta-detail-adapter.ts` & `scripts/sync/translations/wrmeta-ahri-vi.ts`:**
   - **Tách sạch 100% không trộn `passiveVi` / `cost` / `statsSummaryVi` từ `game-encyclopedia.json` cũ** cho bất kỳ món đồ nào đã có định nghĩa chuẩn từ WR-Meta (xóa tận gốc bug `"cho 0 Tốc Độ Di Chuyển"` ở Động Cơ Vũ Trụ, xóa lệch `35%`/`40%` ở Trượng Hư Vô, xóa giá `500g` cũ ở Đai Lưng Hextech).
   - Bổ sung từ điển chuẩn WR-Meta cho cả các món xuất hiện trong Bộ Trang Bị Cộng Đồng (như `Bão Tố Sấm Sét / Stormsurge`, `Ngọc Vô Cực / Infinity Orb`) để 100% trang bị trên trang đều có công dụng sạch, nhất quán.
   - Bóc đúng ảnh bìa Hero `.champ-profile-hero img` (`heroSplashUrl`), nhãn bản vá (`wrmetaPatchLabel` VD `7.3`), và tiêu đề thật của Bộ Trang Bị Cộng Đồng (`Explosive Damage` → `Sát Thương Bùng Nổ`).
   - Chạy lại `npx tsx scripts/sync/build-champion-batch.ts --champs=ahri` để cập nhật `public/data/champions/ahri.json`.

---

## 2. Kiến Trúc Giao Diện Y Hệt 100% `wr-meta.com/1-ahri.html`

1. **`src/features/champion-guide/ChampionDetailPage.tsx`:**
   - **XÓA SẠCH 100%:**
     - Xóa import và hiển thị `<ChampionFullStatsPanel />` (khung xanh LoL Wiki + Loadouts cũ + dòng "Giả Lập Giao Tranh 2D").
     - Xóa toàn bộ khối `Giáo Án "Hay Nhưng Độc Lạ" Của Bạn`, state `quickOffTitle` / `quickOffNotes` / `showOffForm`, và hàm `handleCreateOffMeta`.
     - Xóa nút `"Đưa sang Trợ lý Trong Trận"`, nhãn tự viết `"Đủ 10/10 mục WR-Meta"`, `"HỒ SƠ TƯỚNG TỐC CHIẾN · WR-META TACTICAL"`.
   - **HERO HEADER Y HỆT `.champ-profile-hero` CỦA `wr-meta.com/1-ahri.html`:**
     - Ảnh nền/chân dung splash lớn của tướng (`heroSplashUrl`), badge Đường (`ĐƯỜNG GIỮA`), badge Bản vá (`BẢN 7.3`), tiêu đề `AHRI — Hướng Dẫn Lên Đồ & Cách Chơi`, vai trò (`Sát Thủ / Pháp Sư`), và **dải 5 icon kỹ năng nhanh `[P] [Q] [W] [E] [R]`** (bấm vào nhảy ngay sang tab `CHỈ SỐ DNA & KỸ NĂNG` đúng chiêu đó!).
   - **THANH 8 TAB NGANG Y HỆT `wr-meta.com/1-ahri.html` (đúng thứ tự 1→8):**
     1. `Trang Bị & Ngọc` (`build`) → `<ChampionWrMetaBuildSection view="build" />` (Trang bị & Phép + Bảng Ngọc + Thứ Tự Nâng Chiêu + Bộ Đồ Cộng Đồng)
     2. `DNA & Kỹ Năng` (`dna`) → `<ChampionWrMetaBuildSection view="dna" />` (Chỉ Số DNA Lv 1–15 + Hồ Sơ Lối Chơi 4 thanh + 5 Kỹ Năng & Mẹo + Video MP4)
     3. `Bản Vá` (`patch`) → Lịch Sử 8 Bản Vá Thật từ WR-Meta (sạch 100% tiếng Việt)
     4. `Khắc Chế` (`counters`) → `<ChampionCounterAndSynergySection view="counters" />` (2 cột ảnh lớn: `MỐI ĐE DỌA` 7/15/14/3 | `SỰ CỘNG HỢP` 3/3/7/7)
     5. `Đồ Khắc Chế` (`counter-items`) → `<ChampionCounterAndSynergySection view="counter-items" />` (3 nhóm đồ khắc chế + chi tiết công dụng 100% WR-Meta)
     6. `Combo` (`combo`) → `<ChampionGameplayGuideSection view="combo" />` (Chuỗi Combo Kỹ Năng WR-Meta)
     7. `Mẹo Chơi` (`tips`) → `<ChampionGameplayGuideSection view="tips" />` (3 mục Mẹo WR-Meta + ngăn gập phụ `<details>` WRChina kín đáo ở đáy, mặc định đóng, bảo toàn test khóa `tests/29`)
     8. `Mạnh & Yếu` (`con`) → `<ChampionGameplayGuideSection view="con" />` (2 cột Điểm Mạnh `#34f5a1` | Điểm Yếu `#ff3b6b` nguyên bản WR-Meta)

2. **`src/features/champion-guide/ChampionWrMetaBuildSection.tsx`:**
   - Hỗ trợ `view?: 'build' | 'dna'` + `initialSkillIdx?: number`.
   - **Xóa bỏ hoàn toàn hộp `Công thức mảnh ghép` lấy từ encyclopedia cũ** trong bảng chi tiết món đồ — chỉ hiển thị đúng giá vàng, chỉ số, nội tại & mẹo chuẩn của WR-Meta.
   - Đảm bảo phần `DNA & Kỹ Năng` gom gọn đúng 2 mục của `wrm2-guide-panel-dna`: Bảng 10 Chỉ Số Cơ Bản (LV 1 | 5 | 10 | 15 + thanh kéo) kèm 4 thanh Hồ Sơ Lối Chơi, ngay phía dưới là khu `Kỹ Năng Và Mẹo` (`[P][Q][W][E][R]` + Video MP4).

3. **`src/features/champion-guide/ChampionGameplayGuideSection.tsx`:**
   - Hỗ trợ `view?: 'combo' | 'tips' | 'con'`.
   - **XÓA SẠCH 100% khối `Ghi Chú Cá Nhân Của Bạn`** (`Viết / Sửa ghi chú`, `Khôi phục gốc`, form `draftSummary` / `draftNotes`).
   - Giữ nguyên `<details>` + `InlineSkillText` ở trạng thái đóng gọn cuối tab `Mẹo Chơi` để vừa không làm nhiễu nội dung chính WR-Meta, vừa đảm bảo `tests/28` & `tests/29` khóa SHA-256 PASS 100%.

4. **`src/features/champion-guide/ChampionCounterAndSynergySection.tsx`:**
   - Hỗ trợ `view?: 'counters' | 'counter-items'`.
   - **Xóa bỏ hoàn toàn dòng `Mảnh ghép (+...g)` từ encyclopedia cũ** trong bảng chi tiết Đồ Khắc Chế.

5. **`src/shared/Layout.tsx` & `src/features/champion-guide/ChampionCatalogPage.tsx` (Q2 = A):**
   - Đồng bộ toàn vỏ khung web & trang Kho Tướng sang phong cách **WR-Meta Tactical Dark** (`#0a0e13` / `#0e141b`, viền sắc cạnh `border-white/10`, màu nhấn `#34f5a1`, `font-mono`).
   - **Xóa sạch câu chữ tự viết cũ:** `"Nghiên cứu sâu Meta & Trợ lý Tốc Chiến"`, `"Kho Tướng & Dạy Chơi 30 Giây"`, `"góc phân tích 3 nguồn"`, `"Mở dạy chơi 30 giây"`, nhãn `"Chi tiết"` / `"Đã ghi chú"`, thay bằng từ ngữ gọn gàng kiểu WR-Meta (`"Cẩm Nang Tướng Tốc Chiến"`, `"Danh Sách Tướng"`).

---

## 3. Kế Hoạch Kiểm Thử Khóa Mới (`tests/30-pure-wrmeta-zero-legacy-guide.test.ts`)

- Không sửa bất kỳ tệp nào trong 25 tệp test khóa hiện tại (`tests/01..29`).
- Thêm mới và khóa SHA-256 tệp **`tests/30-pure-wrmeta-zero-legacy-guide.test.ts`** (TDD RED trước khi code) kiểm tra:
  1. **0% khối tự làm cũ trong trang chi tiết tướng:** `ChampionDetailPage.tsx` không còn `ChampionFullStatsPanel`, không còn `Hay Nhưng Độc Lạ`, không còn `showOffForm`, không còn `Đưa sang Trợ lý Trong Trận`; `ChampionGameplayGuideSection.tsx` không còn `Ghi Chú Cá Nhân`, không còn `Viết / Sửa ghi chú`; `ChampionWrMetaBuildSection.tsx` & `ChampionCounterAndSynergySection.tsx` không còn `Công thức mảnh ghép` / `Mảnh ghép (+` từ kho cũ.
  2. **Đủ 8 tab chuẩn `wr-meta.com` + Hero Splash:** `ChampionDetailPage.tsx` chứa đủ 8 tab (`build`, `dna`, `patch`, `counters`, `counter-items`, `combo`, `tips`, `con`) và dùng `heroSplashUrl`; `ahri.json` có `heroSplashUrl` hợp lệ từ `wr-meta.com`.
  3. **Dữ liệu đồ Ahri sạch 100% không còn lỗi kho cũ:** `ahri.json` không chứa `"cho 0 Tốc Độ Di Chuyển"`, `Trượng Hư Vô` không còn lệch `35%` vs `40%`, `Đai Lưng Hextech` không ghi `500g`.
  4. **Vỏ giao diện WR-Meta Tactical Dark sạch chữ cũ:** `Layout.tsx` và `ChampionCatalogPage.tsx` không còn `"Dạy Chơi 30 Giây"`, `"phân tích 3 nguồn"`, và áp dụng bảng màu `#0a0e13` / `#34f5a1`.
