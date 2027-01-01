# ANALYZE 029 — Kiểm Tra Tương Thích Khóa Test Cũ (`tests/01..42`)

| Bộ test khóa | Điều kiện kiểm tra | Cách Spec 029 giữ 100% GREEN |
| --- | --- | --- |
| `tests/17` | `game-encyclopedia.json` có 50+ Ngọc, 10+ Phép, `basics`, 0 chữ Trung; `filterEncyclopediaItems` / `filterEncyclopediaRunes` hoạt động chuẩn | Giữ nguyên 55 Ngọc, 11 Phép, `basics`, toàn bộ trường `tier`/`group`/`gameModes` cũ; chỉ làm giàu thêm `wrmetaCategory`, `tone`, ảnh `.avif` WR-Meta & thêm `trinkets` |
| `tests/18` | Chi tiết trang bị có `statsVi`/`passiveVi`/`buildFrom`/`buildInto` | Giữ nguyên công thức mảnh ghép & điền đủ `statsVi`/`passiveVi` cho 7 Giày T3 mới |
| `tests/21`, `tests/26` | 100% trang bị trong `dictionary.json` tồn tại ở Xếp Hạng `game-encyclopedia.json`, 0 món bị xóa (`Vương Miện Hậu Vương Tan Vỡ`) | Không xóa bất kỳ ID hợp lệ nào đang được `dictionary.json` tham chiếu; không thêm món đã xóa |
| `tests/32` | 0 `game.gtimg.cn` trên Ranked + Spells + Runes; HUD tối trên `EncyclopediaPage.tsx` | Spec 029 còn xóa sạch nốt 20 `game.gtimg.cn` trên ARAM → 0 `gtimg` toàn file; giữ trọn HUD tối `#0c0f10`/`#0e1214`/`#263036`/`#1cfb8c` |
