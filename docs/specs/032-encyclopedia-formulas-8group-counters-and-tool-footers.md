# Spec 032 — Đồng Bộ Thông Số Thật Trang Bị & Ngọc Patch 7.3i, Mở Đủ 8 Nhóm Khắc Chế/Cộng Hợp & Chân Trang Hướng Dẫn Đọc (01–04)

## 1. Yêu cầu bắt buộc
- **C32.1 — Thông số thật Patch 7.3i cho Trang Bị & Ngọc (`game-encyclopedia.json` + `EncyclopediaPage.tsx`):**
  - Đồng bộ trực tiếp giá vàng (`cost`), chỉ số (`statsSummaryVi`) và công thức định lượng thật (`wrmetaFormulaVi`) từ `wr-meta.com/items/` (VD: Búa Rìu Sát Thần `3300 vàng`, `+425 Máu Tối Đa`, `+25 SMCK`, `+25 Điểm Hồi Kỹ Năng`; Sốc Điện `60-210 (/cấp) + 10% cộng thêm SMCK + 5% SMPT · Hồi chiêu: 20-13s (/cấp)`).
  - Hiển thị `wrmetaFormulaVi` trên cả modal chi tiết Trang Bị lẫn thẻ Bảng Ngọc trong `EncyclopediaPage.tsx`.
- **C32.2 — Mở khóa đủ 8/8 nhóm Khắc Chế & Cộng Hợp (`NHẸ / CÂN BẰNG / LỚN / CỰC KHÓ` & `THẤP / ỔN / MẠNH / LÝ TƯỞNG`):**
  - `ChampionCounterAndSynergySection.tsx` không còn khóa PRO ở 4 nhóm `LỚN`, `CỰC KHÓ`, `MẠNH`, `LÝ TƯỞNG` — hiển thị danh sách chân dung tướng thật lấy từ dữ liệu `matchups.json` (144/144 tướng) kết hợp `publicMatchups`.
- **C32.3 — Khối Chân Trang `HƯỚNG DẪN ĐỌC (01–04)` & Giải Thích cho toàn bộ 8 trang Ranked Tools:**
  - `RankedToolFooterGuide.tsx` cung cấp đủ nội dung hướng dẫn 4 bước (`01 / 02 / 03 / 04`) + giải thích chi tiết bằng 100% Tiếng Việt cho đủ 8 công cụ (`meta`, `meta-trends`, `meta-shift`, `matchup-prediction`, `analytics`, `statistics`, `top-meta`, `timing-map`), gắn vào `MetaLabPage.tsx` và `RankedToolsPage.tsx`.
