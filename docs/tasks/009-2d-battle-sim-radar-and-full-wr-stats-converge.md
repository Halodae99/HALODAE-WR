# CONVERGE 009 — Báo Cáo Hội Tụ & Nghiệm Thu Cuối Spec 009 (Bước 9/9 — CONVERGE)

- **Ngày hoàn tất:** `2026-12-30`
- **Spec:** [009-2d-battle-sim-radar-and-full-wr-stats.md](../specs/009-2d-battle-sim-radar-and-full-wr-stats.md)
- **Tuân thủ Luật 6 (`docs/constitution.md`):** Hoàn tất đủ 9/9 bước SDD & 5/5 cổng duyệt PO; **`0` sửa đổi** trên bất kỳ tệp nào trong **19 tệp test khóa bất biến**.

---

## 1. Hoàn Tất Đủ 6 Yêu Cầu PO (Kèm Quyết Định `C1–C3`)
1. **Xóa sạch chữ `"0% AI"` khỏi toàn bộ giao diện:** `0` lần xuất hiện trên toàn bộ `src/**/*.tsx` (`tests/23` `R1` kiểm định tự động).
2. **Biểu đồ trực quan 5 trục (`ScorecardCharts.tsx`, theo chốt `C2 = A`):**
   - **4 chỉ số chính:** **Biểu đồ Radar Tứ Giác SVG với 2 hình tứ giác bán trong suốt đè lên nhau** (Đội Ta xanh ngọc vs Đội Địch đỏ hồng) trên lưới 25 / 50 / 75 / 100 kèm cặp điểm ngay 4 đỉnh.
   - **Trục 5:** **Biểu đồ Đường Cong 2 lớp đè lên nhau** qua 3 mốc *Đầu trận → Giữa trận → Cuối trận* (tự tách nhãn trên/dưới khi sát điểm).
3. **Sân Đấu Giả Lập Giao Tranh 2D Trực Quan (`BattleArena2D.tsx` + `tick-simulator.ts`):**
   - Chiếu lại mượt `60fps` từ mảng `frames[]` từng nhịp `0.25s` cho cả **Solo 1v1** và **Giao tranh 5v5**: Avatar thật, thanh Máu + Lá chắn, di chuyển áp sát / lao bọc hậu / thả diều theo tốc chạy & tầm đánh thật, tia đánh thường / kỹ năng / chiêu cuối, số sát thương bay 3 màu & hồi máu, vòng hiệu ứng (CC, Đồng Hồ Cát, Hồi sinh GA, Vết Thương Sâu, Thiêu Đốt, Kiệt Sức) cùng thanh **Phát / Tạm dừng · Từ đầu · Tốc độ `0.5x | 1x | 2x` · Thanh kéo tua thời gian**.
4. **Ảnh đồ Quét Tự Động + Full 100% Thông Số Cấp 1–15 Toàn Bộ 144 Tướng + Quét Tự Động Thích Ứng Đồ & Lối Đánh Địch:**
   - Đồng bộ `Module:ChampionDataWR/data` + `WR:<Champion>` (`144/144` tướng có `fullStats` thật, `130/144` tướng có `Loadouts Set 1 / Set 2`). Kiểm chứng chính xác bảng **Aatrox**: HP `630–2534`, HP Regen `6–20`, Giáp `37–100`, Kháng phép `40–68`, SMCK `58–135`, Tốc chạy `355`, Tầm đánh `175`, AS ratio `0.664`, Base Bonus AS `+9.9%`, 2 bộ Loadout đầy đủ.
   - Nạp trực tiếp vào `stat-builder.ts` & `tick-simulator.ts`, đồng thời hiển thị **`ChampionFullStatsPanel.tsx`** (kéo chọn cấp **Lv 1 → Lv 15** + tab Loadout Set 1/Set 2) ngay trên `/#/tuong/<id>` theo chốt **`C3 = Có`**.
   - `auto-test-matrix.ts` tự xoay bộ đồ thử khắc chế theo đồ & lối đánh địch (Hút máu → Vết Thương Sâu; Nhiều khiên → Phá Lá Chắn; Phép dồn → Kháng Phép/Đồng Hồ Cát...), hiển thị ảnh đồ `44×44px` + giá vàng + popup mảnh ghép khi rê chuột.
5. **Sửa lỗi nút `"Xem đủ mọi hệ"` bị biến mất:** Luôn giữ cố định nút kèm trạng thái sáng nổi bật khi đang xem đủ mọi hệ.
6. **Đồng bộ thống nhất `Quét Tự Động ↔ Phần 3`:** Tự động đưa phương án `#1` có lắp đồ từ Quét Tự Động lên đầu Phần 3 (**`★ Khuyên mua #1 — Đã kiểm chứng bằng Giả Lập 2D`** kèm ảnh đồ to + hiệu quả mô phỏng + lý do khắc chế), đồng thời lọc bỏ món trùng ở danh sách bổ trợ bên dưới.

---

## 2. Quá Trình Hội Tụ & Kiểm Định Cuối
- **2 điểm phát hiện thật từ bộ test khóa đã sửa sạch trong `scripts/sync/adapters/wiki-adapter.ts` (KHÔNG sửa bất kỳ file test nào):**
  1. Wild Rift gom máu gốc theo từng bậc bội số 30 (chỉ 10 mức khác nhau) nên giữ `baseStats` tương thích ngược theo Riot Data Dragon (45+ mức để `tests/21` giữ nguyên `PASS`) trong khi `fullStats` lưu 100% chỉ số Lv 1–15 chuẩn Tốc Chiến cho giả lập & trang tướng.
  2. Riêng tướng Senna có hệ số giảm tốc đánh nội tại `as_ratio = 0.3` (tạo Base Bonus AS `+110%` giả trên bảng), đã chuẩn hóa `asRatio` hiệu dụng về `asBase` (`0.63`) cho trường hợp `<= 0.4`.
- **Vitest (`npm test`):** **`23/23` bộ test PASS (`96/96` test case PASS)**
- **TypeScript + Vite + PWA (`npm run build`):** `PASS` (`BUILD_EXIT = 0`)
- **Luật 2 (0 chữ Trung Quốc):** **`TOTAL_CJK = 0`** trên toàn bộ `11/11` tệp `public/data/*.json`.
- **Xác minh khóa bất biến SHA-256:** **`19/19` tệp test khóa khớp 100% (`mismatch = 0`)**.
