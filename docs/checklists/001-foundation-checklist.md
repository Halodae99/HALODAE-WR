# CHECKLIST 001 — Rà Soát Độ Đầy Đủ & Trường Hợp Biên (Bước 4)

- **Trạng thái quy trình:** Bước 4/9 — CHECKLIST *(Đã được QA duyệt toàn bộ + bổ sung C2 theo từng Lane ✓)*
- **Đối chiếu với:** [constitution.md](../constitution.md) · [001-foundation-spec.md](../specs/001-foundation-spec.md) · [001-foundation-plan.md](../plans/001-foundation-plan.md)
- **Nguyên tắc chuyển bước:** Mọi mục `[!]` còn thiếu phải được chốt quyết định và cập nhật ngược vào Spec (vòng lặp `CHECKLIST → CLARIFY`) trước khi sang Bước 5 (`TASKS`).

---

## 1. Bảng Rà Soát Toàn Diện 18 Trường Hợp Biên

### Nhóm A — Nền Móng Lõi, Từ Điển 100% Tiếng Việt & Đồng Bộ 3 Nguồn

| # | Câu hỏi soát trường hợp biên | Trạng thái Spec | Đề xuất chốt vào Spec (nếu `[!]`) |
| :-: | :--- | :---: | :--- |
| **A1** | 1 trong 3 nguồn lỗi mạng, timeout hoặc đổi cấu trúc HTML khi đồng bộ thì sao? | **Đã rõ ✓** | Giữ nguyên JSON hợp lệ gần nhất, báo lỗi tiếng Việt ở bảng trạng thái nguồn đó, 2 nguồn còn lại vẫn cập nhật bình thường. |
| **A2** | **Tướng mới ra mắt ở server CN** nhưng `wr-meta.com` hoặc `LoL Wiki` chưa kịp có bài thì sao? | **`[!] Chưa rõ`** | Vẫn hiển thị tướng mới từ nguồn CN + tự sinh khung Cẩm nang 30 giây cơ bản; gắn nhãn nhẹ *"Đang chờ dữ liệu từ WR-Meta / LoL Wiki"*, không lỗi hay ẩn tướng. |
| **A3** | **Ngày đầu mới đồng bộ** (chưa có 2 bản ghi lịch sử snapshot) thì bộ lọc *"Đang bùng nổ (Trend mới)"* lấy cơ sở gì? | **`[!] Chưa rõ`** | Ưu tiên dùng ngay chỉ số biến động ngày có sẵn từ API CN (`win_rate_float`, `appear_rate_float`); khi tích lũy ≥ 2 snapshot theo ngày thì tính thêm biến động chuỗi lịch sử. |
| **A4** | **Bấm nút "Đồng bộ ngay" nhiều lần liên tiếp** khi một lượt đồng bộ đang chạy trên GitHub Actions thì sao? | **`[!] Chưa rõ`** | Khóa nút tạm thời trên giao diện + bật `concurrency` trên GitHub Actions để không bao giờ chạy đè 2 lượt đồng bộ song song. |
| **A5** | **Nhập file sao lưu dữ liệu cá nhân (JSON)** bị sai định dạng hoặc trùng giáo án đang có thì sao? | **`[!] Chưa rõ`** | Kiểm tra cấu trúc trước khi nhập: file hỏng/sai sẽ từ chối an toàn kèm báo lỗi tiếng Việt (không mất dữ liệu đang có); file hợp lệ sẽ **gộp thông minh (merge)** theo ID thay vì xóa trắng dữ liệu cũ. |
| **A6** | **Lọt chữ tiếng Anh/tiếng Trung** từ mô tả thô của Wiki/WR-Meta ra màn hình Cẩm nang 30 giây thì sao? | **Đã rõ (Luật 2) ✓** | Cẩm nang 30 giây chỉ xuất 100% tiếng Việt sạch (được kiểm tra tự động bằng Test ở Bước 7, không chứa ký tự tiếng Trung hay nhãn hệ thống tiếng Anh). |

### Nhóm B — Trụ Cột 1: Nghiên Cứu 2 Nhánh (Chuẩn Meta & Hay Nhưng Độc Lạ)

| # | Câu hỏi soát trường hợp biên | Trạng thái Spec | Đề xuất chốt vào Spec (nếu `[!]`) |
| :-: | :--- | :---: | :--- |
| **B1** | Một tướng đi được **nhiều đường** (VD: Gragas đi Baron, Rừng, Hỗ Trợ) hiển thị ra sao trong bảng Meta và lọc *"Đi trái đường"*? | **Đã rõ ✓** | Mỗi cặp `(Tướng, Đường)` là 1 dòng riêng; đường nằm ngoài danh sách đường truyền thống nhưng có tỉ lệ thắng ≥ 50% sẽ gắn nhãn **Đi trái đường hiệu quả**. |
| **B2** | Một tướng **chưa có giáo án "Hay Nhưng Độc Lạ"** nào sẵn thì Khối B trên trang phân tích tướng hiển thị gì? | **`[!] Chưa rõ`** | Hiển thị gợi ý cơ sở chỉ số từ Wiki (VD: tỉ lệ sát thương phụ %AP/%AD, đường phụ khả dĩ) kèm nút 1 chạm **"Tạo giáo án Độc lạ cho tướng này"**, không để khoảng trắng trống. |
| **B3** | Kéo thanh lọc *"Ngọc thô ẩn giấu"* quá gắt dẫn tới **0 kết quả** thì sao? | **Đã rõ (bổ sung rõ UI)** | Hiện thông báo tiếng Việt rõ ràng + nút **"Đặt lại ngưỡng mặc định"** 1 chạm. |

### Nhóm C — Trụ Cột 2: Trợ Lý Cấm/Chọn & Khắc Chế Trong Trận

| # | Câu hỏi soát trường hợp biên | Trạng thái Spec | Đề xuất chốt vào Spec (nếu `[!]`) |
| :-: | :--- | :---: | :--- |
| **C1** | Trong Cấm/Chọn, người dùng chọn **trùng 1 tướng** ở cả 2 đội (hoặc 2 vị trí cùng đội) thì sao? | **`[!] Chưa rõ`** | Theo luật Đấu Hạng, tướng đã được chọn sẽ đánh dấu **"Đã chọn"** và không cho chọn trùng ở ô khác, đồng thời tự loại khỏi danh sách gợi ý cho bạn. |
| **C2** | Trong Cấm/Chọn, bạn là **First Pick** (cả 2 bên chưa chọn tướng nào) thì hệ thống gợi ý gì? | **Đã bổ sung theo ý QA ✓** | Tự động chuyển sang gợi ý **Tướng chọn đầu an toàn (Blind Pick) đúng theo từng Đường (Lane)** bạn chọn (*Baron / Rừng / Giữa / Rồng / Hỗ Trợ*) — dựa trên độ mạnh Meta CN ở đúng đường đó + ít kèo khắc chế cứng + dễ ghép đội hình; nếu chưa bấm chọn đường thì hiển thị theo 5 tab đường để xem ngay. |
| **C3** | Trong Trận, người dùng chọn **nhiều mối đe dọa cùng lúc** (VD: vừa Hồi máu mạnh vừa Nhiều giáp) thì sắp xếp đồ counter thế nào? | **Đã rõ ✓** | Xếp hạng ưu tiên cao nhất cho món đồ **giải quyết đồng thời nhiều mối đe dọa nhất** (VD: *Lời Nhắc Tử Vong* vừa giảm hồi máu vừa xuyên giáp sẽ đứng #1) và hiển thị rõ các mối đe dọa món đó khắc chế được. |
| **C4** | Người dùng mở thẳng **Khắc Chế Trong Trận** mà chưa đi qua bước Cấm/Chọn (chưa chọn tướng mình cầm) thì sao? | **Đã rõ ✓** | Hiện thanh chọn nhanh 1 chạm 6 chất tướng (*Đấu sĩ / Pháp sư / Xạ thủ / Sát thủ / Đỡ đòn / Hỗ trợ*) hoặc chọn thẳng tướng; nếu chưa chọn vẫn phân nhóm kết quả theo hệ sát thương (Vật lý / Phép / Chống chịu) để xem ngay. |

### Nhóm D — Trụ Cột 3: Dạy Cách Chơi Từng Tướng 30 Giây

| # | Câu hỏi soát trường hợp biên | Trạng thái Spec | Đề xuất chốt vào Spec (nếu `[!]`) |
| :-: | :--- | :---: | :--- |
| **D1** | Sửa tay Cẩm nang 30 giây của 1 tướng xong, sau này muốn **quay lại bản chuẩn gốc** thì sao? | **`[!] Chưa rõ`** | Có nút **"Khôi phục bản gốc"** ngay trên form chỉnh sửa của từng tướng (chỉ hoàn tác tướng đó, không ảnh hưởng tướng khác). |
| **D2** | Đồng bộ lại dữ liệu 3 nguồn mới có làm mất phần chỉnh sửa cẩm nang cá nhân không? | **Đã rõ (Luật 3) ✓** | Tuyệt đối không — lớp cá nhân trộn ưu tiên trên cùng và lưu độc lập trên trình duyệt. |

### Nhóm E — Trụ Cột 4: Random Giải Trí 2 Chế Độ

| # | Câu hỏi soát trường hợp biên | Trạng thái Spec | Đề xuất chốt vào Spec (nếu `[!]`) |
| :-: | :--- | :---: | :--- |
| **E1** | Người dùng **khóa tất cả các thành phần** (Tướng, Đường, Phép, Ngọc, Giày, 5 Đồ) rồi bấm *"Quay Ngay"* thì sao? | **`[!] Chưa rõ`** | Giữ nguyên toàn bộ phần đã khóa và hiện thông báo nhẹ *"Bạn đang khóa toàn bộ mục — hãy mở khóa ít nhất 1 mục để quay lại"*. |
| **E2** | Chế độ *"Độc lạ chơi được"*: khóa 1 món đồ thuộc nhóm nội tại duy nhất (VD: *Xuyên Giáp %*) rồi quay lại các ô đồ còn lại thì sao? | **`[!] Chưa rõ`** | Bộ quay kiểm tra `uniquePassiveGroup` của cả các món **đang khóa**, tuyệt đối không quay ra món mới trùng nhóm nội tại duy nhất với món đã khóa. |
| **E3** | Chế độ *"Độc lạ chơi được"*: khóa Đường = Đi Rừng nhưng tự tay khóa 2 Phép không có *Trừng Phạt* thì sao? | **Đã rõ (chốt biên)** | Tôn trọng lựa chọn khóa tay của người dùng và hiển thị nhắc nhẹ *"Lưu ý: Bạn đang khóa 2 phép không có Trừng Phạt cho vị trí Đi Rừng"*. |

### Nhóm F — Triển Khai GitHub Pages Miễn Phí

| # | Câu hỏi soát triển khai | Trạng thái | Đề xuất chốt |
| :-: | :--- | :---: | :--- |
| **F1** | **Chế độ hiển thị kho GitHub (`Public` vs `Private`)** cho tài khoản `Halodae99`? | **`[!] Cần xác nhận`** | Với gói GitHub miễn phí, **GitHub Pages yêu cầu repository ở chế độ `Public`**. Mã nguồn và dữ liệu công khai từ 3 web Tốc Chiến nằm trên repo `Halodae99/HALODAE-WR` (Public), còn **toàn bộ dữ liệu cá nhân (Sổ tay giáo án, ghi chú riêng, token đồng bộ)** chỉ lưu cục bộ trên máy tính/điện thoại của bạn — **không bao giờ đẩy lên GitHub**. |

---

## 2. Tổng Kết Rà Soát Bước 4
- **Tổng số tình huống đã soát:** 19 tình huống biên.
- **Đã rõ trong Spec:** 9 mục ✓
- **Phát hiện thiếu cần chốt ngược vào Spec (`[!]`):** **10 mục** (`A2, A3, A4, A5, B2, C1, C2, D1, E1, E2` + xác nhận `F1` về GitHub repo Public).
- **Điều kiện qua Bước 5 (TASKS):** Sau khi QA (bạn) duyệt 10 đề xuất trên (hoặc chỉnh lại mục nào bạn muốn khác), AI sẽ ghi đầy đủ vào Spec (`001-foundation-spec.md`) rồi lập tức chạy **Bước 5 (TASKS) → Bước 6 (ANALYZE) → Bước 7 (Viết & trình duyệt khóa bộ Test)**.
