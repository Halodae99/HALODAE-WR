# ANALYZE 021 — Kiểm Tra Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks ↔ Khóa Test Cũ

| Nhóm yêu cầu Spec 021 | Bao phủ Plan | Checklist | Tasks | Kiểm chứng `tests/35` | Tương thích 30 tệp test khóa (`tests/01..34`) |
|---|---|---|---|---|---|
| Đa vai trò 144/144 tướng (`98` tướng 2 vai trò, Ahri đủ Sát Thủ + Pháp Sư) & sửa kẹt lọc Đường | Mục 1.1 | E21.1 | T21.2, T21.3 | C21.1 | Xanh (0 test cũ khóa đơn vai trò; giữ `#0a0e13`, `#34f5a1`, `useSearchParams`) |
| Đủ 30 tướng `SẮP RA MẮT` trong `upcoming-champions.json` (tổng 174 tướng, mở xem `/tuong/<id>` được) | Mục 1.1 | E21.1 | T21.2, T21.3 | C21.2 | Xanh (`dictionary.json` giữ 144 tướng chơi thật → không đụng `tests/17`, `22`, `23`, `25`, `34`) |
| Bảng Ngọc đúng màu động theo nhánh/ngọc siêu cấp, 5 icon SVG thật, viền đôi, 100% `shortTagVi` & mô tả 7.3i | Mục 1.2 | E21.2 | T21.4 | C21.3 | Xanh (giữ `#34f5a1`, `<video`, `alternatives`, `xl:grid-cols-12`, `grid-cols-[48px_repeat(15,minmax(0,1fr))]`) |
| Combo Video MP4 + ô ảnh `56px` + kiếm `aa.png` + sửa lặp bước; Mẹo Chơi & Mạnh/Yếu chuẩn `.wrm2-legacy-editorial` cho cả 5 tướng | Mục 1.3 | E21.3, E21.4 | T21.5 | C21.4 | Xanh (giữ `tipsSections`, `<details`, `InlineSkillText` cho `tests/29`, `0` `0% AI`, `0` `bg-slate-950/900/800`) |

**Kết luận đối chiếu:** `0` yêu cầu bỏ sót, `0` xung đột với 30 tệp test khóa cũ (`tests/01..34`). Sẵn sàng khóa `tests/35`.
