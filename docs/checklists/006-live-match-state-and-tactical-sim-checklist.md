# CHECKLIST 006 — Rà Soát Tính Đầy Đủ & 12 Trường Hợp Biên (Bước 4/9 — CHECKLIST)

- **Dựa trên:** [006-live-match-state-and-tactical-sim.md](../specs/006-live-match-state-and-tactical-sim.md) & [006-live-match-state-and-tactical-sim-plan.md](../plans/006-live-match-state-and-tactical-sim-plan.md).
- **Trạng thái:** **CHỜ QA / CHỦ DỰ ÁN DUYỆT (Cổng duyệt 4/5)**. Nếu có mục nào chưa rõ → quay lại Bước 2 (`CLARIFY`); nếu đủ & rõ → sang Bước 5 (`TASKS`) & Bước 6 (`ANALYZE`).

---

## Danh Sách 12 Trường Hợp Biên Đã Rà Soát

| Mã | Câu hỏi rà soát tình huống biên | Cách xử lý chuẩn hóa đề xuất | Trạng thái Spec |
| :--- | :--- | :--- | :--- |
| **`C1`** | Tướng chưa có `baseStats` trong `mechanics-wiki.json` hoặc chưa mua món đồ nào thì dựng chỉ số thế nào? | Tự dự phòng bộ chỉ số gốc chuẩn theo vai trò (`marksman / mage / assassin / fighter / tank / support`) nội suy đúng cấp `1–15`; tuyệt đối không sinh `NaN` hay chia cho 0. | Đã rõ ✓ |
| **`C2`** | Địch hoặc Ta cầm **mảnh đồ** (VD: *Gậy Quá Khổ, Kiếm Dài, Áo Choàng Tím*) không có trong `dictionary.json` thì có tính chỉ số vào giả lập không? | `stat-builder` tra ưu tiên từ `game-encyclopedia.json` (đủ cả **193** món lớn + mảnh + giày) trước rồi mới fallback `dictionary.json` → tính đủ 100% chỉ số của cả mảnh đồ. | Đã rõ ✓ |
| **`C3`** | Chống cộng dồn trùng **Nội tại Duy Nhất** khi Quét Tự Động thử lắp thêm đồ (VD: đã có *Quỷ Thư* lại gợi ý thêm *Lời Nhắc Tử Vong*, hoặc cộng dồn 2 lần Vết Thương Sâu)? | Không cộng dồn 2 nguồn Vết Thương Sâu (giữ trần `-40%` hồi máu) hay 2 nguồn Bảo Hiểm Ma Pháp; bộ Quét Tự Động tự loại trừ món trùng `uniquePassiveGroups` với đồ tướng bạn đang cầm. | Đã rõ ✓ |
| **`C4`** | Ảnh bảng điểm bị che mất đồng hồ trận (hoặc dùng giả lập ngay lúc Cấm/Chọn chưa vào game) thì xác định Đầu/Giữa/Cuối trận ra sao? | Giữ mốc chính `< 7:30` / `7:30–13:59` / `≥ 14:00`; nếu không có đồng hồ, tự dự phòng theo cấp trung bình (`≤ 7` Đầu · `8–11` Giữa · `≥ 12` Cuối) hoặc vàng trung bình (`< 4500` / `< 9500` / `≥ 9500`). | Đã rõ ✓ |
| **`C5`** | Hai tướng chống chịu đánh nhau kéo dài quá `25 giây` vẫn chưa ai nằm xuống thì vòng lặp dừng thế nào? | Dừng sạch tại `25.0s` (tối đa `100` nhịp `0.25s`, không bao giờ treo trình duyệt), phân thắng bại theo tổng `%` máu còn lại cao hơn (chênh `< 3%` báo `Hòa sát nút`) và vẫn xuất đủ bảng sát thương + chống chịu. | Đã rõ ✓ |
| **`C6`** | Khi 1 tướng bật **Đồng Hồ Cát (`2.5s`)** hoặc đang hồi sinh **Giáp Thiên Thần (`3.0s`)**, đối thủ trong 5v5 và 1v1 phản ứng sao? | Trong **5v5**, địch tự đổi mục tiêu sang đồng minh còn sống gần nhất thay vì đứng yên; trong **1v1**, địch chờ hết bất tử trong khi hồi chiêu & hiệu ứng theo giây vẫn trôi chuẩn. | Đã rõ ✓ |
| **`C7`** | Chạy giả lập và Quét Tự Động nhiều lần với cùng dữ liệu có ra kết quả giống nhau 100% không? | **100% Xác định (Deterministic)** — tuyệt đối không dùng `Math.random()`. Cùng đầu vào luôn ra đúng 1 con số sát thương Vật lý/Phép/Chuẩn, hiệu ứng và xếp hạng. | Đã rõ ✓ |
| **`C8`** | Đội hình chưa đủ 5 vs 5 (VD: đang Cấm/Chọn 2 vs 3 hoặc ảnh thiếu 1 tướng) thì giả lập có lỗi không? | Chạy bình thường trên đúng số tướng hiện có (yêu cầu tối thiểu `1` tướng mỗi bên) kèm dòng ghi chú rõ `Đang mô phỏng X vs Y tướng`. | Đã rõ ✓ |
| **`C9`** | Ở mục `2A`, người dùng bấm tắt 1 hướng tự nhận trong trận này, rồi gửi ảnh trận mới thì sao? | Tắt trong trận hiện tại sẽ lập tức bỏ hướng đó khỏi gợi ý đồ; khi quét ảnh trận mới hoặc bấm `Đặt lại`, danh sách tắt thủ công tự xóa sạch để nhận diện lại chuẩn cho trận mới. | Đã rõ ✓ |
| **`C10`** | Bấm nút `Góp ý` trên Header khi đang đứng ở trang khác (`/meta`, `/bach-khoa`, `/tuong/...`) có mở nổi giữa màn hình và gửi được không? | Modal Góp Ý đặt ở `Layout.tsx` với `z-50`, luôn hiện chính giữa màn hình (không bị Header hay thanh đáy mobile đè), gửi bình thường kể cả khi không gắn `currentMatchId`. | Đã rõ ✓ |
| **`C11`** | Kiểm tra loại bỏ hoàn toàn form chỉnh tay Cấp / KDA / Vàng / Ngọc / Phép theo quyết định `A3`? | Không còn bất kỳ nút mở bảng chỉnh số hay ô nhập `<input>` Cấp/KDA/Vàng/Ngọc/Phép nào trên giao diện — giữ màn hình iPad cực gọn, chỉ tập trung đọc ảnh chuẩn + xem giả lập & Quét Tự Động. | Đã rõ ✓ |
| **`C12`** | Hiệu năng Quét Tự Động, ngôn ngữ tiếng Việt và bảo toàn 14 tệp test đã khóa trước đó? | Toàn bộ ma trận Quét Tự Động chạy `< 50ms` trên trình duyệt, `0` chữ Trung Quốc, `0% AI`, và **14 tệp test khóa Đợt 1–5 giữ nguyên 100% SHA-256**. | Đã rõ ✓ |
| **`C13`** | Hiển thị **Trang bị cỡ lớn (`48×48px`), tên bên dưới** & **di chuột (PC) / chạm (iPad) bung các mảnh đồ nhỏ ghép thành** (`S6.5`)? | Mỗi món đồ là 1 thẻ dọc icon to + tên bên dưới; hover/tap hiện Popover công thức mảnh nhỏ (`buildFromIds` + tiền ghép), nếu là mảnh nhỏ hiện món ghép lên (`buildsIntoIds`), tự căn lề chống tràn màn hình. | Đã rõ ✓ |
| **`C14`** | Lỗi thực tế từ ảnh bạn gửi: đọc thiếu **KDA (8/10)**, sót **Cấp Aatrox**, và nhận nhầm **Trừng Phạt nâng cấp màu xanh**? | Phóng to `3×` & tách ngưỡng nhị phân thích ứng cho từng ô KDA + nới nhẹ khung Cấp độ + thêm vân tay **Trừng Phạt nâng cấp màu xanh** vào `rune-spell-fingerprints.json`; kiểm chứng thực tế trên ảnh iPad đạt chuẩn. | Đã rõ ✓ |

---

## Điều Kiện Chuyển Bước
- Số mục còn thiếu / cần quay lại Bước 2 (`CLARIFY`): **0** ✓
- Chờ bạn duyệt Checklist này (**Cổng 4/5**) → nếu đồng ý, tôi sẽ tự thực hiện **Bước 5 (`TASKS`)** & **Bước 6 (`ANALYZE`)**, rồi trình **Bước 7 (`TEST`)** để bạn kiểm duyệt và chốt khóa SHA-256 trước khi sửa mã nguồn.
