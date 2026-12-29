# TEST LOCK MANIFEST 001 — Bộ Kiểm Thử Khóa Cứng (Bước 7)

- **Trạng thái quy trình:** Bước 7/9 — TEST *(Chờ QA duyệt & KHÓA — Cổng duyệt cuối 5/5)*
- **Kết quả chạy nền ĐỎ (RED Baseline trước Bước 8):** `npx tsc --noEmit` = **0 lỗi** · `npx vitest run` = **32/32 bài kiểm thử ở trạng thái `[✕]` Đỏ** (xác nhận chưa viết mã nguồn triển khai và toàn bộ bài test đều kiểm chứng thực sự).
- **Luật khóa bất biến (Constitution Luật 6):** Sau khi QA duyệt và khóa tài liệu này, ở **Bước 8 (IMPLEMENT)** AI **tuyệt đối không được sửa bất kỳ byte nào** trong 9 tệp thuộc thư mục `tests/`. Ở Bước 9 (`CONVERGE`), hệ thống sẽ kiểm tra lại khớp 100% mã băm SHA-256 bên dưới.

---

## 1. Danh Mục 8 Bộ Test (32 Trường Hợp Kiểm Thử)

| Bộ Test | Số Test | Trạng thái hiện tại | Phạm vi nghiệm thu theo Spec & Checklist |
| :--- | :-: | :-: | :--- |
| `01-dictionary-search.test.ts` | 5 | `[✕]` 0/5 | Chuẩn hóa có dấu/không dấu, tìm tướng & đồ thông minh, chặn rò rỉ ký tự tiếng Trung (`Luật 2`, `A6`) |
| `02-sync-resilience.test.ts` | 3 | `[✕]` 0/3 | Đồng bộ 3 nguồn + snapshot, chống sập cục bộ khi WR-Meta lỗi vẫn giữ dữ liệu cũ (`A1`), tướng mới CN chưa có ở 2 nguồn kia (`A2`) |
| `03-meta-engine.test.ts` | 5 | `[✕]` 0/5 | Phân tách 2 nhánh **Chuẩn Meta** vs **Hay Nhưng Độc Lạ**: Ngọc thô ẩn giấu & trạng thái rỗng (`B3`), Đi trái đường (`B1`), Đang bùng nổ có fallback 1 ngày (`A3`), đối chiếu 2 nhánh có gợi mở Wiki (`B2`) |
| `04-draft-engine.test.ts` | 4 | `[✕]` 0/4 | Cấm chọn trùng (`C1`), **Chọn đầu an toàn theo từng Đường / Blind Pick theo Lane (`C2`)**, phát hiện khuyết đội hình ta, chấm điểm Counter + Synergy + Meta kèm lý do tiếng Việt |
| `05-counter-engine.test.ts` | 4 | `[✕]` 0/4 | Suy luận mối đe dọa từ đồ địch, **lọc cứng đúng hệ sát thương** (không gợi ý đồ phép cho Xạ thủ và ngược lại), xếp hạng #1 trang bị giải quyết đa mối đe dọa (`C3`), phân nhóm khi chưa chọn tướng (`C4`) |
| `06-guide-engine.test.ts` | 2 | `[✕]` 0/2 | Cẩm nang 30 giây phủ **100% danh sách tướng** (kể cả tướng mới CN), đủ 7 khối dễ hiểu, 0 ký tự tiếng Trung (`A6`), trộn chỉnh sửa cá nhân không bị ghi đè (`D2`) & khôi phục bản gốc (`D1`) |
| `07-random-engine.test.ts` | 5 | `[✕]` 0/5 | **2 chế độ** (*Tấu hài 100%* & *Độc lạ chơi được*), không trùng đồ/phép/nhánh ngọc, 0 trùng nội tại duy nhất kể cả với đồ đã khóa (`E2`), Đi Rừng có Trừng Phạt + cảnh báo khóa tay (`E3`), thông báo khi khóa tất cả (`E1`) |
| `08-personal-storage.test.ts` | 4 | `[✕]` 0/4 | Sổ tay giáo án 2 nhánh, chỉnh sửa & khôi phục cẩm nang riêng từng tướng (`D1`), nhập file JSON hỏng an toàn không mất dữ liệu (`A5`), xuất/nhập JSON gộp thông minh merge theo ID (`A5`) |

---

## 2. Dấu Vân Tay Khóa Cứng (SHA-256 Lock Checksums)

| Tệp khóa (`tests/`) | Mã băm SHA-256 |
| :--- | :--- |
| `tests/01-dictionary-search.test.ts` | `C48844D5D8FB17CA275EF034F3B6B6AF2FE8415ED18908C47C91F0089373ACE0` |
| `tests/02-sync-resilience.test.ts` | `D20C04981DCBF1F03D259A0079786FE910074E4EF55F37FA2805579511585804` |
| `tests/03-meta-engine.test.ts` | `E513AC552A7A06B51456BA032052D6DC57A57F17F40E4F3E09C6344050015F61` |
| `tests/04-draft-engine.test.ts` | `C55BD44B212E5BCAF19F77C59CDA96ADC091C780B0F43E6F57D6C3774821E763` |
| `tests/05-counter-engine.test.ts` | `4871C5636DB907CAF339218F538BCF8D2A816663E59BC5BE0E342060F42EC9B8` |
| `tests/06-guide-engine.test.ts` | `83B70AF34F32A7F9052D6359874AB6735B527527B56E0A27E9C530BBD921449A` |
| `tests/07-random-engine.test.ts` | `2D8EF170FA52D8DC4F5BFB0B8964D9FDB1C5991DCFC8084758BB7539C938820F` |
| `tests/08-personal-storage.test.ts` | `EFAC635D4E436BBEC18695835D60CDCD3A0AC988EEC19FDE36BC53B6031B213E` |
| `tests/fixtures.ts` | `A5066ED7D4FAFCD0C5ED7D20F7487D2AA8B2837F1685234D748BACEF349BA4BC` |
