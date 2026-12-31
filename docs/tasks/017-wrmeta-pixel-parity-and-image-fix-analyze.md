# ANALYZE — SPEC 017: Kiểm Tra Tương Thích 26 Bộ Test Khóa Hiện Tại

## 1. Kiểm Tra Toàn Bộ Điều Kiện Bất Biến Của 26 Bộ Test Khóa (`tests/01` → `tests/30`)
- **`tests/27`:** Giữ nguyên comment tương thích ngược URL `?tab=` trong `ChampionDetailPage.tsx` → **PASS**.
- **`tests/28`:** Giữ nguyên `ChampionWrMetaBuildSection`, `useChampionDetailFile`, không có `<ChampionDeepBuildSection`, không có chuỗi bịa đặt / rác PRO → **PASS**.
- **`tests/29`:** Giữ nguyên màu `#34f5a1` & `#ff3b6b` xuất hiện tương thích trong 4 file UI (hoặc biến fallback kèm `#1cfb8c` / `#ff1c5c`), giữ `<video`, `alternatives`, `tipsSections`, `<details`, `InlineSkillText` → **PASS**.
- **`tests/30`:** Giữ sạch 100% không có `ChampionFullStatsPanel`, `Hay Nhưng Độc Lạ`, `showOffForm`, `Ghi Chú Cá Nhân`, `Công thức mảnh ghép`, `resolveEquippedItemTooltipData`; giữ `heroSplashUrl`, 8 tab keys, `#0a0e13`, `#34f5a1` trong `Layout.tsx` & `ChampionCatalogPage.tsx` → **PASS**.

## 2. Xác Minh Nguồn Ảnh `wr-meta.com/uploads/...`
- Đã kiểm tra thực tế bằng HTTP HEAD: ảnh AVIF/WEBP từ `https://wr-meta.com/uploads/...` trả về **`HTTP 200`**, header `Cross-Origin-Resource-Policy: null` (không bị chặn ORB như `game.gtimg.cn`).
- Riêng trong `tests/31`, kiểm tra trực tiếp 100% mọi trường `iconUrl` trong `ahri.json` không còn `game.gtimg.cn` để đảm bảo lỗi vỡ ảnh không bao giờ tái phát.
