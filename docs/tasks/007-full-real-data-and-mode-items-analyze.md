# ANALYZE 007 — Đối Chiếu Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks (Bước 6/9 — ANALYZE)

- **Ngày soát:** 2026-12-30
- **Tài liệu đối chiếu:**
  - Spec: [007-full-real-data-and-mode-items.md](../specs/007-full-real-data-and-mode-items.md)
  - Plan: [007-full-real-data-and-mode-items-plan.md](../plans/007-full-real-data-and-mode-items-plan.md)
  - Checklist: [007-full-real-data-and-mode-items-checklist.md](../checklists/007-full-real-data-and-mode-items-checklist.md)
  - Tasks: [007-full-real-data-and-mode-items-tasks.md](007-full-real-data-and-mode-items-tasks.md)

## 1. Ma Trận Phủ Yêu Cầu

| Yêu cầu Spec / Checklist | Phần Kế hoạch (`PLAN`) | Đầu việc (`TASKS`) | Trạng thái |
| :--- | :--- | :--- | :--- |
| `S7.1` + `A1` + `E6` + `E7` + `E9` (Tách 2 tab Xếp Hạng vs ARAM/AAA ARAM, đủ 48 món `34xx` + 7 giày nâng cấp + `27xx–29xx`, 0 chữ Trung, tự đổi tab khi mở `?item=`) | `P7.1`, `P7.5` | `T1`, `T2`, `T3`, `T8` | Khớp 100% ✓ |
| `S7.1` + `A2` + `E8` (Quét ảnh & Khắc chế mặc định chỉ dùng đồ Xếp Hạng, có công tắc bật ARAM / AAA ARAM) | `P7.5` | `T3`, `T9` | Khớp 100% ✓ |
| `S7.2` + `A3` + `E3` + `E4` + `E5` (Cào thật 144/144 tướng `wr-meta.com`, parse `wrm2` threats/synergies, đảo chiều khử xung đột) | `P7.2` | `T1`, `T4` | Khớp 100% ✓ |
| `S7.3` + `A3` + `E1` + `E2` + `E10` + `E11` (LoL Wiki batch 144 tướng + Riot `vi_VN` 143 tướng + Norra, xóa sạch 100% hướng dẫn chung chung, giữ `Personal Lab`) | `P7.3`, `P7.4` | `T5`, `T6`, `T7` | Khớp 100% ✓ |
| `S7.4` + `A4` + `E12` (Không thêm thanh nguồn trên Meta/Tướng, giữ nguyên 16 tệp test khóa cũ, khóa thêm `tests/21`) | Mục 3 Plan, `P7.5` | `T9`, `T10` | Khớp 100% ✓ |

## 2. Kết Quả Kiểm Tra Sai Lệch
- **Việc nằm ngoài Spec:** `0` ✓
- **Yêu cầu Spec / Checklist chưa có việc:** `0` ✓
- **Kế hoạch trái Spec / Hiến pháp:** `0` ✓

→ **ĐẠT CHUẨN ANALYZE — Sẵn sàng chuyển sang Bước 7 (`TEST`) trình bộ test cho chủ dự án duyệt & khóa SHA-256.**
