# CHECKLIST 002 — Rà Soát Trường Hợp Biên: Quét Ảnh iPad, Chấm Điểm Tĩnh & Tự Gửi Data (Bước 4)

- **Trạng thái quy trình:** Bước 4/9 — CHECKLIST *(Đã được QA duyệt toàn bộ ✓)*
- **Đối chiếu với:** [constitution.md](../constitution.md) · [002-screenshot-vision-spec.md](../specs/002-screenshot-vision-spec.md) · [002-screenshot-vision-plan.md](../plans/002-screenshot-vision-plan.md)

---

## Bảng Rà Soát 10 Trường Hợp Biên Trọng Yếu

| # | Câu hỏi soát trường hợp biên | Trạng thái Spec | Đề xuất chốt vào Spec 002 |
| :-: | :--- | :---: | :--- |
| **V1** | Người dùng gửi **ảnh xoay dọc (Portrait)** hoặc ảnh không phải màn hình Tốc Chiến (độ tin cậy trung bình `< 45%`) thì sao? | **`[!] Chưa rõ`** | Hiện cảnh báo tiếng Việt rõ ràng (*"Ảnh chưa khớp khung ngang hoặc độ tin cậy thấp — hãy chọn ảnh chụp ngang màn hình Tốc Chiến hoặc chỉnh lại khung lưới"*) và **không tự ghi đè đội hình đang có** nếu độ tin cậy quá thấp. |
| **V2** | Ảnh Cấm/Chọn **mới chọn 2–3 tướng**, các ô còn lại đang trống tối màu thì sao? | **Đã rõ ✓** | Kiểm tra độ phương sai màu của từng ô cắt — ô nền đồng nhất tự trả `null` (*Ô trống*) để không đoán bừa thành tướng. |
| **V3** | **2 ô quét trên cùng 1 ảnh bị nhận trùng 1 tướng #1** (do skin hoặc ánh sáng) ở Đấu Hạng thì sao? | **`[!] Chưa rõ`** | Ô có điểm khớp cao hơn giữ tướng #1; ô có điểm thấp hơn tự động lấy **ứng viên #2** trong Top 3 không bị trùng (vẫn giữ đủ Top 3 bên dưới để bạn chạm sửa 1 chạm nếu cần). |
| **V4** | **iPad chụp ảnh Retina độ phân giải rất lớn hoặc định dạng HEIC** có bị lag/lỗi RAM Safari không? | **`[!] Chưa rõ`** | Chuẩn hóa ảnh qua `<canvas>` tối đa `1280px` trước khi cắt 10 ô — Safari iPadOS tự giải mã HEIC mượt mà, xử lý dưới `300ms` và giải phóng bộ nhớ canvas ngay sau khi quét xong. |
| **V5** | **Chấm Điểm Tĩnh 5 Trục khi 2 đội chưa đủ 5v5** (VD: đang Cấm/Chọn 3v3 hoặc 1 bên chưa có tướng) thì sao? | **`[!] Chưa rõ`** | Nếu cả 2 bên có ≥ 1 tướng: vẫn tính điểm tạm thời kèm nhãn *"Chấm tạm (X vs Y tướng) — chính xác nhất khi đủ 5v5"*. Nếu 1 bên có 0 tướng: báo rõ *"Cần ít nhất 1 tướng mỗi bên để chấm điểm so sánh"*. |
| **V6** | **iPad rớt mạng hoặc Token hết hạn** khi tự động đẩy ngầm lên `HALODAE-WR-DATA` thì sao? | **Đã rõ ✓** | Không làm gián đoạn trận đấu; lưu vào bộ nhớ iPad ở trạng thái `pending` / `error`, hiện nhãn nhỏ số trận chờ gửi và tự đẩy bù ngay khi có mạng lại. |
| **V7** | **Cập nhật thêm kết quả Thắng/Thua hoặc sửa tay 1 ô tướng** cho trận **ĐÃ đẩy lên GitHub** trước đó thì sao? | **`[!] Chưa rõ`** | Tự động dùng `sha` của file trận đó để **cập nhật đè đúng 1 file duy nhất** (`matches/YYYY-MM-DD/<id>.json`) trên `HALODAE-WR-DATA` — tuyệt đối không tạo 2 file trùng nhau gây nhiễu data cho Antigravity. |
| **V8** | Bạn bè mở ô **Góp ý cuối trận** chỉ bấm chọn `Thắng/Thua` và chấm sao mà **không gõ chữ bình luận** thì có gửi được không? | **`[!] Chưa rõ`** | **Cho phép gửi luôn** (chỉ cần có kết quả trận, hoặc chấm sao, hoặc lời góp ý) — thao tác siêu gọn 2 chạm trên iPad/điện thoại. |
| **V9** | Bộ nhớ cục bộ trên iPad **vượt quá 500 trận** thì xóa bản ghi nào trước? | **`[!] Chưa rõ`** | Xoay vòng FIFO chỉ dọn bớt bản ghi cũ nhất **đã có trạng thái `synced` (đã đẩy an toàn lên GitHub)**; luôn ưu tiên giữ lại mọi bản ghi `pending` chưa kịp gửi lên mạng. |
| **V10** | Xác nhận tự động tạo kho riêng tư **`Halodae99/HALODAE-WR-DATA` (`Private`)** ở Bước 8? | **`[!] Xác nhận`** | AI tự tạo kho `Private` `Halodae99/HALODAE-WR-DATA` trên tài khoản GitHub của bạn để nhận dữ liệu trận đấu & góp ý tự động cho Antigravity đọc thẳng. |

---

## Tổng Kết Rà Soát Bước 4
- **Tổng số tình huống đã soát:** 10 tình huống biên.
- **Đã rõ:** 2 mục ✓ · **Đề xuất chốt bổ sung vào Spec 002 (`[!]`):** 8 mục (`V1, V3, V4, V5, V7, V8, V9, V10`).
- **Sau khi QA duyệt Bước 4:** AI cập nhật 8 quy tắc biên vào Spec 002, tự chạy liên hoàn **Bước 5 (TASKS) → Bước 6 (ANALYZE — 0 sai lệch) → Bước 7 (Viết 3 bộ Test khóa mới `09–11` trình QA duyệt & khóa — Cổng cuối 5/5)**.
