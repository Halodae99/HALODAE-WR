# TASKS 010 — Danh Sách Công Việc Chi Tiết Spec 010 (Bước 5/9 — TASKS)

- **Dựa trên:** [Spec 010](../specs/010-scoreboard-kda-gold-header-ocr-fix.md), [Plan 010](../plans/010-scoreboard-kda-gold-header-ocr-fix-plan.md), [Checklist 010](../checklists/010-scoreboard-kda-gold-header-ocr-fix-checklist.md).
- **Nguyên tắc:** Chỉ triển khai `T10.1–T10.4` SAU KHI hoàn tất Bước 6 (`ANALYZE`) và PO duyệt **Cổng duyệt cuối 5/5 (`TEST LOCK 010 — tests/24`)**.

| Mã | Nhóm | Tệp đích | Công việc cụ thể | Ràng buộc Checklist |
| :--- | :--- | :--- | :--- | :--- |
| **`T10.1`** | Parser & Đối soát | `src/core/tactics-engine/live-state-parser.ts` | Thêm `parseCompactTeamGold`, `parseTeamKillCount`, và `reconcileScoreboardTotals` (ưu tiên Tiêu đề theo `C1 = A`, đối chiếu 3 nguồn Tiêu đề + HUD + 5 dòng, tự bù vàng khi khuyết đúng 1 người trong đội). | `K3`, `K4`, `K5`, `K8` |
| **`T10.2`** | Hình học Tiêu đề & HUD | `src/core/scanner-engine/rune-spell-matcher.ts` | Thêm 6 hộp tọa độ `headerAllyKillsBox`, `headerEnemyKillsBox`, `headerAllyGoldBox`, `headerEnemyGoldBox`, `hudAllyKillsBox`, `hudEnemyKillsBox` vào `ScoreboardTelemetryGeometry` cho đủ 3 preset (`ipad_landscape`, `wide_16_9`, `phone_tall`). | `K4`, `K8` |
| **`T10.3`** | OCR Đơn Ô `PSM 7`/`8` | `src/core/scanner-engine/scoreboard-ocr.ts` | Thay `mainSheet`/`kdaSheet` (`PSM 3`) bằng đọc từng ô độc lập `recognizeSingleCell` (`PSM 7` cho 10 KDA, 10 Vàng, 2 Tổng vàng tiêu đề, Đồng hồ; `PSM 8` + lọc 4 góc vòng tròn cho 10 Cấp độ & tách kênh Xanh/Đỏ cho 4 Tổng mạng Tiêu đề/HUD); tự kích hoạt lượt 2 `adaptive_luma` cho ô tối màu bị `null`; reset `PSM 3` & whitelist trong `finally`; gọi `reconcileScoreboardTotals`. | `K1`, `K2`, `K4`, `K6`, `K7` |
| **`T10.4`** | Kiểm định & Hội tụ | Toàn dự án + `docs/tasks/010-*-converge.md` | Chạy `npx tsc --noEmit`, `npm test` (`24/24` suites), `npm run build`, chạy kiểm chứng trực tiếp hàm quét trên đúng ảnh iPad thật của PO (`10/10` KDA, `10/10` Vàng, `10/10` Cấp độ, `2 VS 14`, `22,8K vs 26,9K` → `-4.100g`), xác minh `20/20` khóa SHA-256 (`mismatch = 0`), ghi báo cáo CONVERGE & đẩy `origin main`. | `K1–K8`, Luật 6 |
