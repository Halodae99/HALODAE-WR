# TEST LOCK MANIFEST 002 — Bộ Kiểm Thử Khóa Cứng Tính Năng 002 (Bước 7)

- **Trạng thái quy trình:** Bước 7/9 — TEST *(Chờ QA duyệt & KHÓA — Cổng duyệt cuối 5/5)*
- **Bảo toàn Đợt 1:** `tests/01..08` + `fixtures.ts` giữ nguyên **32/32 bài test XANH `[✓]`** (0 sai lệch SHA-256).
- **Nền ĐỎ Đợt 2 (trước Bước 8):** `npx tsc --noEmit` = **0 lỗi** · 3 bộ test mới `09–11` = **`[✕]` 15/15 Đỏ**.
- **Tổng bộ kiểm thử sau khi khóa:** **11 tệp test · 47 trường hợp kiểm thử** (32 Đợt 1 + 15 Đợt 2).

---

## 1. Danh Mục 3 Bộ Test Mới (15 Trường Hợp Kiểm Thử)

| Bộ Test | Số Test | Nền hiện tại | Phạm vi nghiệm thu Spec 002 & Checklist 002 |
| :--- | :-: | :-: | :--- |
| `09-scanner-engine.test.ts` | 5 | `[✕]` 0/5 | Preset khung iPad ngang (`4:3`) + thanh chỉnh tọa độ, nhận diện ô trống (`V2`), so khớp bền vững độ sáng True Tone iPad, chống nhận trùng tướng #1 giữa 2 ô (`V3`), cảnh báo ảnh xoay dọc không ghi đè đội hình (`V1`) |
| `10-static-scorer.test.ts` | 4 | `[✕]` 0/4 | Chấm điểm tĩnh 5 trục (0–100) **100% xác định (0% AI)**, phân biệt rõ đội cân bằng vs đội lệch thuần STVL, chấm tạm chưa đủ 5v5 & báo chưa sẵn sàng khi thiếu 1 bên (`V5`), tự suy luận mối đe dọa từ chất tướng địch |
| `11-match-history.test.ts` | 6 | `[✕]` 0/6 | Nhận diện đúng iPad (kể cả Safari iPadOS), iPhone, Android, PC; lưu khung căn chỉnh iPad; ghi sửa tay & thống kê Telemetry Antigravity; xoay vòng 500 trận ưu tiên bảo toàn `pending` (`V9`); góp ý cuối trận không bắt buộc gõ chữ (`V8`); tự đẩy ngầm lên kho Private GitHub + cập nhật đè bằng `sha` (`V7`) + chịu lỗi mất mạng (`V6`) |

---

## 2. Dấu Vân Tay Khóa Cứng Mới (SHA-256 Lock Checksums)

| Tệp khóa mới (`tests/`) | Mã băm SHA-256 |
| :--- | :--- |
| `tests/09-scanner-engine.test.ts` | `56ADFEB1698BCB34344E340A5BBAE2E04810CC6AFF281EE464314501C2240F3F` |
| `tests/10-static-scorer.test.ts` | `28BE0C03952C9D40B8677260F75AA839D9957366357F5088CEFAECA9645D3E55` |
| `tests/11-match-history.test.ts` | `8763025F3BA85007F4F07D044EAC1E7996461E3E7A83401B11A2BA94404ACD2C` |
