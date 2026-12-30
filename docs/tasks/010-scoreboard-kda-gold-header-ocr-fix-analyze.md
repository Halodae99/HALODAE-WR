# ANALYZE 010 — Phân Tích Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks (Bước 6/9 — ANALYZE)

- **Ngày thực hiện:** `2026-12-30`
- **Mục đích:** Soi chéo thiết kế Spec 010 trước khi khóa SHA-256 bộ test `tests/24-scoreboard-kda-gold-header-ocr.test.ts` (Bước 7).

---

## 1. Ma Trận Truy Vết (`Spec → Plan → Checklist → Tasks → Test`)

| Yêu cầu Spec 010 | Kế hoạch (Plan) | Kiểm soát biên (Checklist) | Công việc (Tasks) | Kiểm chứng trong `tests/24` |
| :--- | :--- | :--- | :--- | :--- |
| Đọc đủ `10/10` KDA & `10/10` Vàng (cả hàng chết tối màu) | `P10.3` (`PSM 7` + `adaptive_luma`) | `K1`, `K6`, `K7` | `T10.3` | Kiểm tra cấu trúc `PSM 7`/`8` + thực nghiệm ảnh iPad thật ở Bước 9 |
| Đọc `10/10` Cấp độ không dính vòng tròn thành `"81"` | `P10.3` (`PSM 8` + lọc tròn) | `K2` | `T10.3` | Kiểm tra cấu trúc + thực nghiệm ảnh iPad thật ở Bước 9 |
| Đọc Tiêu đề `2 VS 14` & `22,8K vs 26,9K` + đối chiếu HUD (`C1=A`) | `P10.1`, `P10.2` | `K3`, `K4` | `T10.1`, `T10.2` | Test `parseCompactTeamGold`, `parseTeamKillCount`, `reconcileScoreboardTotals` (cả trường hợp header chuẩn & header lỗi OCR) + tọa độ 3 preset |
| Tự bù vàng khi khuyết đúng 1 tướng (`Tryndamere = null`) | `P10.1` | `K5` | `T10.1` | Test `reconcileScoreboardTotals` bù chính xác `6374g` & giữ `goldDiff = -4100` (không thành `-10298g`) |

---

## 2. Xác Nhận Không Xung Đột Với 19 Tệp Test Đã Khóa (Đợt 1–9)
- `tests/19-match-state-and-duel-sim.test.ts`: gọi `parseMatchClockSeconds`, `determineGamePhase`, `parseKdaString`, `parseGoldValue`, `parseLevelValue` — giữ nguyên `100%` hành vi & chữ ký, chỉ **thêm mới** 3 hàm (`parseCompactTeamGold`, `parseTeamKillCount`, `reconcileScoreboardTotals`).
- `tests/23-2d-battle-sim-radar-and-full-wr-stats.test.ts`: kiểm tra `0` chữ `"0% AI"` trong `src/**/*.tsx` — Spec 010 không thêm `"0% AI"` ở bất kỳ tệp `.tsx` nào.
- Tất cả 19 tệp khóa cũ hoàn toàn nguyên vẹn `0` chỉnh sửa.

---

## 3. Kết Luận Bước 6 (`ANALYZE`)
- **Mâu thuẫn còn lại:** `0`.
- **Sẵn sàng Bước 7 (`TEST & SHA-256 LOCK`)**: khóa `tests/24-scoreboard-kda-gold-header-ocr.test.ts` và trình PO duyệt **Cổng duyệt cuối 5/5**.
