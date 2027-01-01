# ANALYZE 030 — Kiểm Tra Tương Thích Khóa Test Cũ (`tests/01..43`)

| Bộ test khóa | Điều kiện kiểm tra | Cách Spec 030 giữ 100% GREEN |
| --- | --- | --- |
| `tests/03` | `filterAndSortMeta`, 5 `RankTierId` (`diamond_plus`, `master_plus`, `challenger_plus`, `sovereign`, `legendary`) | Giữ nguyên 100% khóa `RankTierId` trong `meta-cn.json` & `meta-engine`; chỉ đổi nhãn hiển thị tiếng Việt trong `RANK_TIERS_VI` sang `Kim Cương`, `Cao Thủ`, `Đại Cao Thủ`, `Thách Đấu`, `Tối Cao` |
| `tests/32`, `tests/33` | HUD tối WR-Meta trên toàn site, sidebar 56px ↔ 232px có đủ 6 vai trò | Giữ nguyên toàn bộ menu 6 vai trò & HUD tối `#0c0f10`/`#0e1214`/`#263036`/`#1cfb8c`, bổ sung gọn nhóm `CÔNG CỤ XẾP HẠNG` (9 mục) ngay trong sidebar |
| `tests/34` | Giữ 5 bậc rank trên `#/meta`, không có chữ Trung & 0 `"0% AI"` | Toàn bộ 9 công cụ Ranked Tools 100% tiếng Việt, 0 chữ Trung, 0 `game.gtimg.cn`, 0 chuỗi `"0% AI"` |
