# ANALYZE 002 — Đối Chiếu Chéo Spec 002 – Plan 002 – Tasks 002 (Bước 6)

- **Trạng thái quy trình:** Bước 6/9 — ANALYZE *(AI tự làm — Hoàn tất — 0 sai lệch ✓)*

| Mã Spec / Checklist | Yêu cầu cốt lõi | Có trong Plan 002? | Mã Task | Bộ Test Khóa (Bước 7) |
| :--- | :--- | :---: | :---: | :--- |
| **S2.1 / V1–V4** | 0% AI, dấu vân tay 144 tướng, Preset iPad + căn khung lưu nhớ, ô trống, chống trùng Top-1, cảnh báo ảnh dọc/tin cậy <45%, Canvas 1280px | Plan §3.1–3.2 | `T2.01, T2.02, T2.03, T2.07` | `09-scanner-engine.test.ts` |
| **S2.2 / V5** | Chấm điểm tĩnh 5 trục (0–100) xác định 100%, đường cong Đầu/Giữa/Cuối, chấm tạm <5v5, tự suy luận mối đe dọa địch nạp `counter-engine` | Plan §3.3 | `T2.01, T2.04, T2.07` | `10-static-scorer.test.ts` |
| **S2.3 / V6, V7, V9, V10** | Tự động đẩy ngầm 24/7 lên kho Private `Halodae99/HALODAE-WR-DATA`, hàng đợi Outbox khi rớt mạng, cập nhật đè bằng `sha` chống file trùng, xoay vòng 500 trận giữ `pending` | Plan §3.4 | `T2.05, T2.07, T2.08` | `11-match-history.test.ts` |
| **S2.4 / V8** | Ô đóng góp ý kiến cuối trận đa thiết bị (tên người test, tự nhận diện thiết bị, Thắng/Thua, chấm sao 1–5★, không bắt buộc gõ chữ, fallback Copy Zalo) | Plan §3.5 | `T2.05, T2.07` | `11-match-history.test.ts` |
| **Luật 5 & 6** | Bảo toàn nguyên vẹn 9 tệp test Đợt 1 (32/32 xanh, 0 sai lệch SHA-256) | Plan §2 | `T2.06, T2.08` | `002-test-lock-manifest.md` |

## Kết Quả Kiểm Tra Sai Lệch
- **Việc nằm ngoài Spec 002:** `0` ✓
- **Yêu cầu Spec 002 thiếu việc:** `0` ✓
- **Kế hoạch trái Spec / Constitution:** `0` ✓
- **Ảnh hưởng tới 32 bài test khóa Đợt 1:** `0` ✓
