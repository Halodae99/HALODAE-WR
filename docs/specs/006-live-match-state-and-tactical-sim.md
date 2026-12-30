# SPEC 006 — Modal Góp Ý Giữa Màn Hình, 2A Tự Nhận Hướng Đánh Địch, Đọc Hiện Trạng Trận & Giả Lập Giao Tranh Kiểu Bot TFT (0% AI)

- **Trạng thái quy trình:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) **ĐÃ CHỐT (0 điểm `[!] Chưa rõ`)** → Đang chờ duyệt **Bước 3/9 (`PLAN`)**.
- **Tuân thủ:** [constitution.md](../constitution.md) (Luật 1–7, đặc biệt Luật 6 Chặn Cứng SDD 9 bước & Luật 7 0% AI).

---

## 1. Bảng Quyết Định Đã Chốt Từ Chủ Dự Án (Bước 2 — CLARIFY)

| Mã | Hạng mục | Quyết định PO đã chốt |
| :--- | :--- | :--- |
| **`A1`** | **Vị trí mở Modal Góp Ý giữa màn hình** | Đặt nút mở trên **thanh trên cùng của MỌI trang** (cạnh nút `Đồng bộ`) **+ nút nổi ở trang Vào Trận**. Bấm là hiện tab hộp thoại nổi giữa màn hình, tự gắn thiết bị và gửi thẳng Server Web. |
| **`A2`** | **Mục `2A. Địch đang đánh kiểu gì?`** | Chưa có dữ liệu địch → bấm chọn tay. Khi đã có chất tướng / trang bị / ngọc / KDA địch → **tự bật hướng đánh địch kèm lý do rõ ràng**, nhưng **vẫn cho phép bấm thêm/bỏ thủ công** nếu cần. |
| **`A3`** | **Hiện Trạng Trận Đấu & Giai đoạn** | Mốc chia giai đoạn: **Đầu trận `< 7:30` · Giữa trận `7:30–13:59` · Cuối trận `≥ 14:00`**. **KHÔNG giữ form chỉnh tay Cấp / KDA / Vàng / Ngọc / Phép** vì các chỉ số này trên ảnh Bảng Điểm hiển thị rất rõ — chỉ đọc trực tiếp chuẩn xác và hiển thị gọn sạch. |
| **`A4`** | **Giả lập giao tranh 1v1 & 5v5 kiểu Bot TFT (0% AI)** | Xây dựng **động cơ mô phỏng giao tranh thực thụ theo từng nhịp thời gian (`0.25s/nhịp`, tĩnh 100%, 0% AI)** từ chỉ số thật (Cấp + Đồ + Ngọc + Phép + Bộ kỹ năng). Thể hiện rõ **Sát thương gây ra (Vật lý / Phép / Chuẩn)**, **Chống chịu / Hồi máu / Lá chắn**, **Hiệu ứng kích hoạt theo giây** (CC, Vết Thương Sâu, Phá Khiên, Đồng Hồ Cát, Giáp Thiên Thần, Nỏ Tử Thủ, Sốc Điện, Chinh Phục, Thiêu Đốt, Kiệt Sức...) và tích hợp nút **"Chạy Quét Tự Động"** thử toàn bộ kịch bản chiến thuật & món đồ gợi ý để xếp hạng tĩnh phương án thắng cao nhất (so sánh Trước vs Sau) hỗ trợ người chơi. |
| **`A5`** | **Bản 006 đang chạy trên GitHub Pages** | **Giữ nguyên** bản hiện tại trên web để test song song; chỉ đẩy bản chuẩn hoàn chỉnh sau khi vượt qua đủ Bước 3 → Bước 4 → Bước 5 → Bước 6 → Bước 7 (duyệt & khóa Test) → Bước 8 → Bước 9. |

---

## 2. Đặc Tả Hành Vi Chi Tiết (Đã Chốt)

### S6.1 — Modal Góp Ý Sau Trận Nổi Giữa Màn Hình (Toàn Hệ Thống)
- Có mặt trên **mọi trang** thông qua nút **Góp ý** ở thanh điều hướng trên cùng (cạnh nút `Đồng bộ`), đồng thời có thêm nút nổi ở trang **Vào Trận** (đặt cao hơn thanh đáy mobile để không bị che).
- Khi bấm mở: hiện 1 cửa sổ tab nổi chính giữa màn hình (`role="dialog"`, nền tối mờ phía sau, đóng nhanh bằng nút `X`, chạm ra ngoài nền tối hoặc phím `Esc`).
- Tự động nhận diện thiết bị (`iPad / iPhone / Android / Máy tính`), độ phân giải, lưu nhớ tên người test, cho chọn nhanh `Thắng/Thua`, chấm sao và nhập ý kiến nhiều dòng → gửi thẳng lên Supabase Server cho Antigravity tổng hợp.

### S6.2 — Mục `2A. Địch đang đánh kiểu gì?` Thông Minh
- **Trạng thái chưa có thông tin địch** (`0` tướng địch & `0` món đồ địch): hiện thông báo hướng dẫn người dùng bấm chọn nhanh hướng đánh địch.
- **Trạng thái đã có thông tin địch** (từ ảnh Bảng Điểm hoặc chọn tay ở Cấm/Chọn): tự động gọi bộ suy luận tĩnh từ **Chất tướng địch + Toàn bộ trang bị địch + Ngọc Siêu Cấp + Tướng địch đang xanh (KDA/Vàng)** → tự động bật các hướng đánh địch phù hợp kèm nhãn `Tự nhận` / `Tự nhận · Cao` và dòng nguyên nhân cụ thể (`↳ Aatrox (hồi máu mạnh) · Đồ địch: Huyết Kiếm`).
- **Ghi đè thủ công linh hoạt:** Người dùng vẫn có thể bấm tắt 1 hướng tự nhận hoặc bấm thêm 1 hướng khác tùy diễn biến trận; danh sách cuối cùng nối trực tiếp sang mục **3. Đồ Khắc Chế Ưu Tiên**.

### S6.3 — Đọc Đầy Đủ Hiện Trạng Trận Đấu (0% AI · Không Form Sửa Tay)
- Đọc trực tiếp từ ảnh Bảng Điểm (cục bộ 100%, 0% AI):
  - **Thời gian trận (`MM:SS`)** → tự phân giai đoạn:
    - `< 450s` (`< 07:30`): **Đầu trận**
    - `450s – 839s` (`07:30 – 13:59`): **Giữa trận**
    - `≥ 840s` (`≥ 14:00`): **Cuối trận**
  - **10 người chơi (5 Ta + 5 Địch):** Cấp độ (`1–15`, mục tiêu đọc đủ 10/10 kể cả hàng dưới cùng như Aatrox), KDA (`K/D/A`, mục tiêu đọc đủ 10/10 cho cả đội Ta nền xanh & đội Địch), Vàng cá nhân, Ngọc Siêu Cấp (13 ngọc), 2 Phép Bổ Trợ (9 phép Rift **gồm cả Trừng Phạt thường màu vàng lẫn Trừng Phạt nâng cấp màu xanh**), tối đa 6 món trang bị.
  - **Tổng quan 2 đội:** Tỉ số mạng (`Ta vs Địch`), tổng vàng 2 đội & chênh lệch vàng.
- **Giao diện hiển thị sạch (theo `A3`):** Hiển thị đầy đủ tất cả chỉ số trên gọn gàng, rõ ràng; **loại bỏ hoàn toàn bảng form chỉnh tay Cấp / KDA / Vàng / Ngọc / Phép**.

### S6.4 — Động Cơ Giả Lập Giao Tranh 1v1 & 5v5 Kiểu Bot TFT (0% AI — Xoay Quét Tạo Kết Quả Tĩnh)
1. **Dựng Bảng Chỉ Số Chiến Đấu Thực (Real Combat Stat Sheet):**
   - Mỗi tướng được dựng đủ các chỉ số: **Máu tối đa, SMCK (AD), SMPT (AP), Giáp, Kháng Phép, Tốc độ đánh, Chí mạng %, Xuyên giáp cố định / %, Xuyên kháng phép cố định / %, Hút máu / Hút máu toàn phần, Điểm hồi kỹ năng** từ:
     - Chỉ số gốc theo vai trò & `mechanics-wiki.json` nội suy đúng **Cấp độ `1..15`**.
     - Chỉ số cộng thêm từ **toàn bộ trang bị đang cầm** (trích xuất từ `game-encyclopedia.json` / `dictionary.json`).
     - Hiệu ứng khởi điểm từ **Ngọc Siêu Cấp & Phép Bổ Trợ**.
2. **Mô Phỏng Giao Tranh Theo Từng Nhịp Thời Gian (`dt = 0.25s`, tối đa `25s`, 100% Tĩnh):**
   - Không cộng điểm cảm tính: ở mỗi bước `0.25s`, từng tướng còn sống lần lượt:
     - Cập nhật trạng thái hiệu ứng (`Choáng/CC`, `Bất tử Đồng Hồ Cát`, `Hồi sinh Giáp Thiên Thần`, `Vết Thương Sâu -40% hồi máu`, `Kiệt Sức -40% sát thương`, `Khiên tạm`, `Đốt % máu / Thiêu Đốt`).
     - Thực hiện đòn đánh tay theo tốc độ đánh thực + tỉ lệ chí mạng + hiệu ứng trên đòn đánh (*Gươm Vô Danh, Tam Hợp Kiếm, Giáp Gai phản sát thương, Randuin giảm chí mạng*).
     - Tung kỹ năng theo hồi chiêu thực (dựa trên `mechanics-wiki.json` + Điểm hồi kỹ năng) gây **Sát thương Vật lý / Phép / Chuẩn**, tạo **Khống chế cứng (CC)**, **Hồi máu** hoặc **Lá chắn**.
     - Tính giảm sát thương chuẩn công thức LMHT/Tốc Chiến: $\text{Hệ số} = \frac{100}{100 + \text{Kháng hiệu dụng}}$.
     - Kích hoạt **Ngọc Siêu Cấp** (*Chinh Phục, Sốc Điện, Nhịp Độ Chết Người, Quyền Năng Bất Diệt, Nâng Cấp Băng Giá, Đòn Đánh Phủ Đầu, Triệu Hồi Aery, Sao Chổi Bí Ẩn, Hộ Vệ, Bước Chân Thần Tốc, Thu Thập Hắc Ám*) và **Phép Bổ Trợ** (*Thiêu Đốt, Kiệt Sức, Lá Chắn, Hồi Máu, Tốc Hành*) đúng ngưỡng điều kiện.
3. **Bảng Kết Quả Chuẩn Hậu Trận Bot TFT (100% Tiếng Việt):**
   - **Tóm tắt trận đánh:** Bên thắng (`Đội Ta thắng` / `Đội Địch thắng` / `Hòa sát nút`), thời gian kết thúc (`VD: 6.75 giây`), thanh **Máu & Lá chắn còn lại** của từng tướng.
   - **Bảng Sát Thương Gây Ra 3 Màu cho Từng Tướng:** Vật lý (cam) · Phép (xanh dương) · Chuẩn (trắng), kèm **Sát thương chống chịu được (Tanked)** và **Tổng Hồi máu + Lá chắn**.
   - **Nhật Ký Hiệu Ứng Kích Hoạt (Combat Effects Log):** Danh sách các hiệu ứng lớn đã xảy ra theo mốc giây (`VD: 0.75s · Syndra kích Sốc Điện (+168 ST Phép)`, `1.25s · Aatrox dính Thiêu Đốt (-40% hồi máu)`, `3.50s · Lucian bật Khiên Nỏ Tử Thủ (+340)`).
4. **Nút "Chạy Quét Tự Động" (Auto-Test Matrix → Kết Quả Tĩnh Hỗ Trợ Người Chơi):**
   - Bấm 1 nút để động cơ chạy đồng loạt toàn bộ ma trận thử nghiệm (0% AI, `< 30ms`):
     - **Với Solo 1v1:** Thử hiện trạng gốc vs thử các kiểu đánh (*Đánh khô máu ngay / Đợi địch hụt chiêu / Dụ Kiệt Sức trước*) × thử lắp thêm từng món đồ khắc chế/cốt lõi tiềm năng cho tướng bạn cầm → xếp hạng phương án giúp **lật kèo hoặc thắng với lượng máu dư cao nhất**, so sánh trực tiếp **Trước vs Sau** (thay đổi kết quả, máu dư, sát thương gây ra & sát thương giảm bớt được).
     - **Với Giao Tranh 5v5:** Thử đồng loạt các kịch bản chiến thuật (*Đánh thẳng 5v5 / Dồn khóa Chủ lực xanh nhất địch / Bọc hậu Sát thủ / Phục kích bắt lẻ 5v4 trước / Địch mở trước*) × thử lắp thêm các món đồ khắc chế ưu tiên cho tướng bạn cầm → xuất **Bảng Xếp Hạng Chiến Thuật & Đồ Tối Ưu (Kết Quả Tĩnh)** chỉ rõ nên chọn cách đánh nào + mua món nào để nâng tỉ lệ thắng & số người sống sót cao nhất!
   - Bấm vào bất kỳ phương án nào trong bảng xếp hạng sẽ hiển thị ngay **Bảng Sát Thương 3 màu & Nhật ký hiệu ứng** của chính phương án đó để người chơi kiểm chứng trực tiếp.

### S6.5 — Hiển Thị Trang Bị Cỡ Lớn, Tên Dưới Icon & Tooltip Mảnh Đồ Nhỏ Khi Di Chuột / Chạm
- Trong danh sách 10 tướng đã quét trên Bảng Điểm (cả Đội Ta và Đội Địch), khu vực **Đồ đang cầm** chuyển từ nhãn nhỏ dài sang dạng **ô trang bị lớn trực quan**:
  - **Icon trang bị lớn** (`44×44px` đến `48×48px`, bo góc sắc nét, viền theo màu đội), có nút `×` nhỏ góc trên phải để bỏ món nhận nhầm nếu cần.
  - **Tên trang bị tiếng Việt đặt ngay bên dưới icon** (căn giữa, gọn 1–2 dòng dễ nhìn thoáng qua khi đang đánh).
  - **Di chuột trên PC (hover) hoặc chạm trên iPad (tap)** vào bất kỳ món đồ nào sẽ bung ngay **khung nổi (Tooltip/Popover)** ngay cạnh món đồ đó hiển thị:
    - Tên món đồ, tổng giá vàng, tóm tắt chỉ số và nội tại chính (lấy từ `game-encyclopedia.json`).
    - **Các mảnh đồ nhỏ ghép lên món đó** (icon + tên tiếng Việt + giá vàng từng mảnh + tiền ghép còn lại).
    - Nếu món đang trỏ vào bản thân nó là **mảnh đồ nhỏ** (VD: *Kiếm Dài, Gậy Quá Khổ, Hồng Ngọc*), hiển thị **"Có thể ghép lên thành:"** (icon + tên các trang bị lớn tương ứng).
    - Tự động căn lề trái/phải thông minh để khung nổi không bao giờ bị cắt khỏi mép màn hình.

---

## 3. Trạng Thái Spec 006
- **Số điểm `[!] Chưa rõ` còn lại:** `0` ✓ — Sẵn sàng duyệt **Bước 3 (`PLAN`)**.
