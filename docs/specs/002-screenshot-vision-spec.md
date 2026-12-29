# SPEC 002 — Quét Ảnh Cục Bộ (Không AI), Chấm Điểm Tĩnh & Lưu Data iPad Gửi Antigravity

- **Trạng thái quy trình:** Bước 2/9 (CLARIFY) ĐÃ CHỐT LẠI → Đang duyệt Bước 3/9 (PLAN)
- **Tuân thủ:** [constitution.md](../constitution.md) · Mở rộng trực tiếp lên [001-foundation-spec.md](001-foundation-spec.md) mà không phá lõi Đợt 1.
- **Mục tiêu cốt lõi:** Cho phép người dùng gửi ảnh chụp màn hình game Tốc Chiến (chơi trên **iPad** hoặc máy tính) ngay trên web **HALODAE WR** để web **tự nhìn cục bộ kiểu Bot TFT (KHÔNG DÙNG AI, KHÔNG CẦN API KEY)** xem đội ta và đội địch đang có gì, tự động chạy **Hệ Thống Chấm Điểm Tĩnh (0–100)** đưa ra phân tích + lời khuyên 100% tiếng Việt, đồng thời **lưu giữ toàn bộ dữ liệu trận đấu & thao tác sửa** để gửi về **Antigravity** nâng cấp lâu dài.

---

## 1. Các Quyết Định Bất Biến Đã Chốt

| Hạng mục | Quyết định PO đã chốt |
| :--- | :--- |
| **1. Không dùng AI / Không API Key** | **100% thuật toán cục bộ trên trình duyệt** (so khớp dấu vân tay hình ảnh kiểu Bot TFT + hệ thống chấm điểm tĩnh). Không gọi Gemini/OpenAI, 0 đồng, không phụ thuộc hạn mức mạng, chạy offline luôn trên iPad. |
| **2. Chấm điểm tĩnh minh bạch** | Mọi phân tích trận đấu đều tính bằng **công thức chấm điểm tĩnh cố định (0–100)** theo 5 trục rõ ràng từ dữ liệu 3 nguồn (`wrchina.gg`, `wr-meta.com`, `LoL Wiki`) — cùng một đội hình luôn cho ra kết quả nhất quán, dễ kiểm chứng và dễ hiệu chỉnh trọng số về sau. |
| **3. Thiết bị chơi game chính: iPad** | Tối ưu sẵn bộ khung quét ảnh cho **iPad (màn hình ngang `4:3` / `3:2`)**, nút chạm lớn cho ngón tay, cho phép xem trực tiếp khung lưới vẽ đè lên ảnh và kéo chỉnh khớp 1 lần rồi lưu vĩnh viễn theo chính chiếc iPad của bạn. |
| **4. Tự động gửi mọi Data về Antigravity (0 thao tác tay)** | **Tự động lưu và đẩy ngầm 24/7** mọi dữ liệu trận đấu, thông số khung iPad, các ô sửa tay và kết quả Thắng/Thua từ iPad lên **kho dữ liệu riêng tư (`Private`) `Halodae99/HALODAE-WR-DATA`** ngay khi quét xong — **không cần copy hay xuất file thủ công**. Antigravity trên máy tính đọc thẳng kho riêng tư đó bất cứ lúc nào để nâng cấp hệ thống. |

---

## 2. Đặc Tả Hành Vi Chi Tiết

### S2.1 — Quét Ảnh Cục Bộ Kiểu Bot TFT (144 Dấu Vân Tay Tướng — Không AI)
- **Tạo kho dấu vân tay tự động lúc đồng bộ (`npm run sync`):** Trích xuất vector màu sắc & cấu trúc trung tâm của toàn bộ **144 ảnh đại diện tướng Tốc Chiến** vào tệp tĩnh gọn nhẹ `public/data/visual-fingerprints.json`.
- **Gửi ảnh nhanh trên iPad & Máy tính:**
  - Nút chạm lớn **"Chọn Ảnh Chụp Màn Hình (iPad / Điện Thoại)"**, hỗ trợ **Dán `Ctrl+V`** và **Kéo thả** trên máy tính.
  - Chọn loại màn hình quét: **Bảng Điểm Trong Trận (Scoreboard)** hoặc **Cấm / Chọn (Draft)** (kèm preset tỉ lệ màn hình: **iPad ngang — mặc định**, Màn hình `16:9`, Điện thoại `19.5:9`).
- **Hiệu chỉnh khung lưới trực quan & Lưu nhớ cho iPad:**
  - Vẽ trực tiếp 10 khung cắt (5 ô xanh bên Ta, 5 ô đỏ bên Địch) đè lên ảnh chụp của bạn để nhìn phát biết ngay khung cắt có khớp mặt tướng hay chưa.
  - Cung cấp 4 thanh trượt nhẹ (*Dịch ngang, Dịch dọc, Giãn ngang, Giãn dọc*) để căn khớp đúng iPad của bạn 1 lần → bấm **"Lưu khung cho máy này"** là nhớ vĩnh viễn mọi lần sau.
- **Nhận diện < 0.5 giây & Chạm sửa 1 giây:**
  - Mỗi ô trả về **Tướng khớp nhất + % độ tin cậy + Top 3 ứng viên giống nhất** (hoặc tự nhận diện `Ô trống` nếu chưa pick).
  - Nếu có ô nào bị nhầm (VD: do skin lạ hoặc hơi lệch), chỉ cần 1 chạm chọn trong Top 3 hoặc tìm tên tiếng Việt để sửa ngay — và hệ thống tự động ghi nhận cặp `(AI quét thô → bạn sửa thành)` vào lịch sử để Antigravity cải thiện độ chính xác cho iPad của bạn!

### S2.2 — Hệ Thống Chấm Điểm Tĩnh Trận Đấu 5 Trục (0–100, Không AI)
- Ngay khi có đội hình Ta & Địch (từ quét ảnh hoặc chọn tay), động cơ **Chấm Điểm Tĩnh** tính ngay bảng điểm song song **Đội Ta vs Đội Địch (0–100)**:
  1. **Cân Bằng Sát Thương (0–100):** Đánh giá tỉ lệ Sát thương Vật lý / Phép / Hỗn hợp (phạt nặng nếu cả đội dồn 1 loại sát thương dễ bị địch lên giáp/kháng phép counter).
  2. **Giao Tranh Tổng & Kiểm Soát (0–100):** Tổng hợp độ đầy đủ của Chống chịu tuyến đầu, Khống chế cứng, Mở giao tranh, và Hồi phục/Lá chắn.
  3. **Khắc Chế Kèo Đối Đầu (0–100):** Đối chiếu chéo từng tướng ta vs từng tướng địch dựa trên dữ liệu `strongAgainst / weakAgainst` từ `wr-meta.com` và tương khắc chất tướng (VD: khống chế cứng trị tướng cơ động, chống chịu trị đội hình thuần STVL).
  4. **Sức Mạnh Meta Thực Chiến (0–100):** Trung bình điểm sức mạnh & tỉ lệ thắng bản vá hiện tại từ máy chủ Trung Quốc (`wrchina.gg`).
  5. **Đường Cong Ngưỡng Sức Mạnh (Đầu / Giữa / Cuối trận):** So sánh điểm mạnh 3 giai đoạn giữa 2 đội để kết luận rõ ràng bằng luật tĩnh:
     - *Đội ta mạnh Đầu trận hơn* → Khuyên đánh ép sớm, tranh chấp Rồng/Sứ Giả đầu, không kéo dài trận.
     - *Đội ta mạnh Cuối trận hơn* → Khuyên đánh chắc giữ farm, tránh giao tranh bất lợi đầu game để lật kèo sau phút 12.
     - *Cân bằng* → Khuyên xoay quanh mục tiêu lớn và bắt lẻ chủ lực.
- **Tự động nối thẳng vào `draft-engine` & `counter-engine`:**
  - Nếu đang ở **Cấm/Chọn** (chưa đủ 5 tướng ta): tự điền đội ta & đội địch → hiện ngay Top tướng khắc chế + hợp đội hình.
  - Nếu đang ở **Trong Trận** (đủ 2 đội): tự suy luận mối đe dọa từ 5 tướng địch (VD: nhiều tướng hồi máu → tự bật `Địch hồi máu mạnh`, nhiều sát thủ sốc → tự bật `Địch sốc sát thương mạnh`) + đồ địch bạn chạm chọn → gợi ý ngay **Trang bị khắc chế ưu tiên, Phù phép giày & Mẹo xử lý 100% tiếng Việt**.

### S2.3 — Tự Động Gửi Ngầm Toàn Bộ Data Từ iPad Về Antigravity (Không Cần Thao Tác Tay)
- **Lưu cục bộ + Tự động đẩy ngầm 24/7 lên kho riêng tư `Halodae99/HALODAE-WR-DATA`:**
  - Ngay khi bạn quét ảnh xong, sửa tay 1 ô tướng, lưu khung căn iPad, hoặc bấm đánh dấu **Thắng / Thua**, web tự động lưu vào bộ nhớ iPad **VÀ tự động gửi ngầm** file JSON trận đó (`matches/YYYY-MM-DD/<id>.json`) lên kho GitHub riêng tư `Halodae99/HALODAE-WR-DATA` — **không cần bạn bấm nút xuất hay copy gì cả**.
  - **Hàng đợi tự gửi bù khi mất mạng (Outbox Queue):** Nếu iPad tạm rớt Wi-Fi/4G, bản ghi nằm an toàn trong hàng đợi và **tự động gửi bù ngay khi có mạng lại**, đảm bảo không bao giờ mất trận nào.
  - **Tích hợp trực tiếp với Antigravity:** Khi bạn muốn nâng cấp web, chỉ cần nói với Antigravity *"Đọc data mới trên iPad rồi nâng cấp web"* — Antigravity tự kéo thẳng toàn bộ dữ liệu từ `Halodae99/HALODAE-WR-DATA` mà bạn không cần gửi file.
  - **Bảo mật 1 lần cài đặt trên iPad:** Vì web nằm trên GitHub Pages công khai, chỉ cần dán **1 lần duy nhất** mã kết nối GitHub cá nhân (chỉ cấp quyền ghi kho riêng tư `HALODAE-WR-DATA`) trên iPad — từ đó về sau hoàn toàn **tự động 100% không cần thao tác người**. (Vẫn giữ sẵn nút Tải JSON dự phòng nếu chưa kết nối mã.)

### S2.4 — Ô Gửi Đóng Góp Ý Kiến Cuối Trận (Hỗ Trợ Bạn Bè Test Trên Nhiều Thiết Bị)
- Ngay bên dưới bảng kết quả phân tích & chấm điểm tĩnh mỗi trận luôn có khung **"Kết Thúc Trận — Gửi Đóng Góp Ý Kiến"** gọn nhẹ, thao tác trong 5 giây:
  - **Tên người test (nhớ sẵn sau 1 lần nhập):** VD *"HaloDae"*, *"Bạn A"* — giúp phân biệt dữ liệu giữa bạn và bạn bè.
  - **Tự động gắn thông tin thiết bị:** Tự nhận diện `iPad / iPhone / Android / Máy tính`, độ phân giải màn hình và preset khung quét đang dùng để Antigravity biết chính xác máy nào hoạt động tốt hay lệch khung.
  - **Kết quả trận:** 1 chạm chọn `Thắng` / `Thua`.
  - **Đánh giá nhanh:** Chạm chọn mức độ hài lòng về *Độ chính xác quét ảnh* (1–5 sao) và *Độ hữu ích của điểm tĩnh & lời khuyên* (1–5 sao).
  - **Ô nhập ý kiến đóng góp tự do (100% tiếng Việt):** Gõ nhanh góp ý (VD: *"Khung iPhone hơi lệch trái"*, *"Gợi ý thêm đồ counter cho tướng X"*).
- **Cơ chế gửi linh hoạt cho thiết bị bạn bè:**
  - Nếu thiết bị đó đã dán mã kết nối ghi kho riêng tư `HALODAE-WR-DATA`: bấm **"Gửi góp ý"** là **tự động đẩy ngầm ngay** lên `Halodae99/HALODAE-WR-DATA/feedback/YYYY-MM-DD/<id>.json` (có hàng đợi gửi bù khi rớt mạng).
## 3. Quy Tắc Xử Lý Trường Hợp Biên (Đã Chốt Qua Bước 4 — CHECKLIST 002)

1. **`V1` Ảnh xoay dọc / độ tin cậy thấp (< 45%):** Hiện cảnh báo tiếng Việt rõ ràng và **không tự ghi đè đội hình đang có**.
2. **`V2` Ô trống khi Cấm/Chọn chưa đủ người:** Kiểm tra phương sai màu ô cắt; ô nền đồng nhất tự trả `null` (*Ô trống*).
3. **`V3` Chống nhận trùng 2 ô cùng 1 tướng #1:** Ô có điểm tin cậy cao hơn giữ tướng #1, ô kia tự chọn ứng viên #2 chưa trùng trong Top 3 (vẫn giữ Top 3 để sửa tay 1 chạm).
4. **`V4` Ảnh Retina / HEIC nặng trên iPad:** Chuẩn hóa qua `<canvas>` tối đa `1280px` trước khi cắt ô (< 300ms, giải phóng RAM Safari ngay).
5. **`V5` Chấm điểm tĩnh chưa đủ 5v5:** Chấm tạm thời khi mỗi bên có ≥ 1 tướng kèm nhãn ghi chú; báo rõ nếu 1 bên có 0 tướng.
6. **`V6` Rớt mạng hoặc Token lỗi khi đẩy ngầm:** Không gián đoạn trận; giữ ở trạng thái `pending` / `error` và tự đẩy bù ngay khi có mạng lại.
7. **`V7` Sửa tay / thêm Thắng-Thua cho trận đã đồng bộ:** Cập nhật đè đúng 1 file trận duy nhất trên `HALODAE-WR-DATA` bằng `sha`, tuyệt đối không tạo file trùng lặp.
8. **`V8` Góp ý cuối trận không bắt buộc gõ chữ:** Chỉ cần bấm `Thắng/Thua` hoặc chấm sao là gửi được ngay.
9. **`V9` Giới hạn 500 trận trên bộ nhớ iPad:** Xoay vòng FIFO chỉ dọn trận cũ **đã `synced`**, luôn bảo toàn mọi trận `pending` chưa đẩy.
10. **`V10` Kho riêng tư `Halodae99/HALODAE-WR-DATA` (`Private`):** Tự tạo ở Bước 8 để nhận dữ liệu tự động từ iPad & bạn bè cho Antigravity đọc thẳng.

---

## 4. Trạng Thái Spec 002
- **Số điểm `[!] Chưa rõ` còn lại:** `0` ✓ — Đã khóa Spec 002, sẵn sàng sang **Bước 5–7**.
