# ANALYZE 006 — Đối Chiếu Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks (Bước 6/9 — ANALYZE)

- **Ngày soát:** 2026-12-30
- **Tài liệu đối chiếu:**
  - Spec: [006-live-match-state-and-tactical-sim.md](../specs/006-live-match-state-and-tactical-sim.md)
  - Plan: [006-live-match-state-and-tactical-sim-plan.md](../plans/006-live-match-state-and-tactical-sim-plan.md)
  - Checklist: [006-live-match-state-and-tactical-sim-checklist.md](../checklists/006-live-match-state-and-tactical-sim-checklist.md)
  - Tasks: [006-live-match-state-and-tactical-sim-tasks.md](006-live-match-state-and-tactical-sim-tasks.md)

## 1. Ma Trận Phủ Yêu Cầu

| Yêu cầu Spec / Checklist | Phần Kế hoạch (`PLAN`) | Đầu việc (`TASKS`) | Trạng thái |
| :--- | :--- | :--- | :--- |
| `S6.1` + `A1` + `C10` (Modal góp ý giữa màn hình toàn cục mọi trang + nút nổi Vào Trận) | `P6.5` | `T8` | Khớp 100% ✓ |
| `S6.2` + `A2` + `C9` (Mục 2A tự nhận kèm lý do + vẫn cho bấm thêm/bỏ thủ công + tự reset trận mới) | `P6.5` | `T9` | Khớp 100% ✓ |
| `S6.3` + `A3` + `C4` + `C11` + `C14` (Đọc Hiện Trạng 10/10 KDA/Cấp + Trừng Phạt xanh, mốc `7:30/14:00`, bỏ form chỉnh tay) | `P6.5`, `P6.7` | `T7`, `T9` | Khớp 100% ✓ |
| `S6.4` + `A4` + `C1–C3` + `C5–C8` (Động cơ Bot TFT `0.25s`, 3 màu ST, hiệu ứng thực, Quét Tự Động) | `P6.1–P6.4` | `T1`, `T2`, `T3`, `T4`, `T5`, `T9` | Khớp 100% ✓ |
| `S6.5` + `C13` (Trang bị cỡ lớn `48×48px`, tên bên dưới, di chuột/chạm bung mảnh ghép) | `P6.6` | `T1`, `T6` | Khớp 100% ✓ |
| `A5` + `C12` + Luật 6 & 7 (0% AI, 0 chữ Trung, giữ 15 tệp test đã khóa, khóa thêm `tests/20`) | Mục 3 Plan | `T10` | Khớp 100% ✓ |

## 2. Kết Quả Kiểm Tra Sai Lệch
- **Việc nằm ngoài Spec:** `0` ✓
- **Yêu cầu Spec / Checklist chưa có việc:** `0` ✓
- **Kế hoạch trái Spec / Hiến pháp:** `0` ✓

→ **ĐẠT CHUẨN ANALYZE — Sẵn sàng chuyển sang Bước 7 (`TEST`) để trình bộ test cho chủ dự án duyệt & khóa SHA-256.**
