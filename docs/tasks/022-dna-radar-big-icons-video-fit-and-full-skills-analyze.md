# ANALYZE 022 — Kiểm Tra Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks ↔ Khóa Test Cũ

| Nhóm yêu cầu Spec 022 | Plan | Checklist | Tasks | Kiểm chứng `tests/36` | Tương thích 31 tệp test khóa (`tests/01..35`) |
|---|---|---|---|---|---|
| Icon `Giày Thường` + 100% tiếng Việt cho 3 đoạn build/rune trên cả 5 tướng | Mục 1.1, 1.4 | E22.1 | T22.2, T22.4 | C22.1 | Xanh (0 test cũ khóa chuỗi tiếng Anh) |
| Phóng to Item (`64px`/`56px`) & Ngọc (`64px`/`56px` `object-cover` khít vòng đôi) + bố cục 3 hàng Giày `↔/→` | Mục 1.2 | E22.2 | T22.2 | C22.2 | Xanh (giữ `xl:grid-cols-12`, `xl:col-span-6`, `wrm2-bevel`, `RuneTreeIconSvg`, `getRuneVisualTheme`, `grid-cols-[48px_repeat(15,minmax(0,1fr))]`) |
| 2 Biểu đồ Radar SVG cho Tab DNA (`10` trục Thông Số + `4` trục Lối Chơi) | Mục 1.2 | E22.3 | T22.3 | C22.3 | Xanh (0 `bg-slate-*`, 0 `rounded-2xl/3xl`, 0 `"0% AI"`) |
| Sửa `<video>` sang `object-contain` trên cả Combo & Kỹ Năng | Mục 1.2, 1.3 | E22.4 | T22.3 | C22.4 | Xanh (giữ `<video`, `aa.png`, `<details`) |
| Đủ 100% thông số Tốc Chiến & từng đoạn Mẹo Kỹ Năng tiếng Việt cho cả 5 chiêu × 5 tướng (`25/25`) | Mục 1.4 | E22.5 | T22.4 | C22.5 | Xanh (giữ 0 `gtimg`, 0 chữ Trung, 100% tiếng Việt) |

**Kết luận đối chiếu:** `0` yêu cầu bỏ sót, `0` xung đột với 31 tệp test khóa cũ (`tests/01..35`). Sẵn sàng khóa `tests/36`.
