# SPEC 001 — Đặc Tả Hệ Thống & Nền Móng HALODAE WR (Đã Chốt Bước 2)

- **Trạng thái quy trình:** Bước 2/9 (CLARIFY) ĐÃ HOÀN TẤT → Đang sang Bước 3/9 (PLAN)
- **Thư mục dự án đã chốt:** `C:\Users\HaloDae\Desktop\HALODAE-WR`
- **Tuân thủ:** [constitution.md](../constitution.md)
- **Mục tiêu bản đặc tả:** Định nghĩa rõ ràng đường lối nền móng và toàn bộ hành vi mong đợi của **HALODAE WR** — trang web cá nhân 100% tiếng Việt triển khai qua **GitHub (GitHub Pages + GitHub Actions)** để dùng mượt trên cả **máy tính và điện thoại**, tích hợp thông tin từ 3 nguồn Tốc Chiến (`wrchina.gg/?lang=vi`, `wr-meta.com`, `wiki.leagueoflegends.com/en-us/WR:Wild_Rift`), sẵn sàng dùng ngay khi vào trận và đủ vững để mở rộng lâu dài.

---

## 1. Bức Tranh Tổng Thể & Đường Lối Mở Rộng

**HALODAE WR** được xây dựng theo cấu trúc **1 Nền Móng Lõi + 4 Không Gian Tính Năng Độc Lập**, để ngay từ đầu mọi dữ liệu kết nối xuyên suốt và về sau có thể nâng cấp từng khu vực mà không ảnh hưởng khu vực khác:

```mermaid
flowchart TD
    S1["wrchina.gg / Nguồn CN<br/>(Thống kê rank, win/pick/ban)"] --> A1["Adapter CN"]
    S2["wr-meta.com<br/>(Build chuẩn, ngọc, khắc chế)"] --> A2["Adapter WR-Meta"]
    S3["LoL Wiki WR<br/>(Kỹ năng, chỉ số, trang bị, patch)"] --> A3["Adapter Wiki"]

    A1 --> CORE["NỀN MÓNG LÕI<br/>Từ điển 100% Tiếng Việt (Canonical ID)<br/>Kho hợp nhất + Lịch sử Meta + Dữ liệu cá nhân"]
    A2 --> CORE
    A3 --> CORE

    CORE --> M1["1. Nghiên Cứu Sâu 2 Nhánh:<br/>Chuẩn Meta & Hay Nhưng Độc Lạ"]
    CORE --> M2["2. Trợ Lý Cấm/Chọn<br/>& Khắc Chế Trong Trận"]
    CORE --> M3["3. Dạy Chơi Từng Tướng<br/>Dễ Hiểu (30 giây)"]
    CORE --> M4["4. Góc Giải Trí Random<br/>Tướng - Ngọc - Đồ"]

    M2 -.->|"Bấm tướng gợi ý"| M3
    M4 -.->|"Bấm tướng quay ra"| M3
    M1 -.->|"Bấm bất kỳ tướng nào"| M3
```

---

## 2. Các Quyết Định Đã Chốt Qua Bước 2 (CLARIFY)

| Hạng mục | Quyết định PO đã chốt |
| :--- | :--- |
| **1. Nền tảng & Thiết bị** | Tạo thành **trang web công khai/riêng qua GitHub (GitHub Pages)**, tối ưu hiển thị và thao tác cho **cả máy tính này và điện thoại** (hỗ trợ mở nhanh như ứng dụng web / PWA khi đang vào trận). |
| **2. Phạm vi Đợt 1 (Release 1)** | Dựng xong **đường lối & nền móng chuẩn** + triển khai **đầy đủ cả 4 trụ cột** ở mức dùng được ngay, kiến trúc mở sẵn để nâng cấp chiều sâu dần về sau. |
| **3. Cơ chế đồng bộ 3 nguồn** | Kết hợp cả hai: **tự động đồng bộ định kỳ mỗi ngày** (qua lịch GitHub Actions) **VÀ** có **nút "Đồng bộ ngay"** để kích hoạt cập nhật bất cứ lúc nào. |
| **4. Độ phủ "Dạy chơi tướng 30 giây"** | Phủ **100% toàn bộ tướng Tốc Chiến (~120+ tướng)** bằng khung cẩm nang tiếng Việt chuẩn hóa ngay từ đầu, đồng thời **cho phép bạn tự chỉnh sửa / ghi chú bổ sung** riêng cho từng tướng mà không bị mất khi đồng bộ lại. |
| **5. Chế độ Random Giải Trí** | Hỗ trợ **2 chế độ chuyển đổi**: **(1) Tấu hài 100%** (ngẫu nhiên hoàn toàn) và **(2) Độc lạ chơi được** (tránh trùng nội tại duy nhất trang bị, chọn phép bổ trợ/đồ có logic chơi được). |
| **6. Thư mục dự án trên máy** | `C:\Users\HaloDae\Desktop\HALODAE-WR` |

---

## 3. Đặc Tả Nền Móng Lõi (Core Foundation)

### F0.1 — Bộ Từ Điển Chuẩn Hóa 100% Tiếng Việt
- Quản lý danh mục chuẩn cho toàn bộ thực thể Tốc Chiến: **Tướng**, **Trang bị (gồm Giày & Phù phép)**, **Bảng ngọc**, **Phép bổ trợ**, **Vị trí đi đường** (Đường Baron, Đi Rừng, Đường Giữa, Đường Rồng, Hỗ Trợ), và **Phiên bản (Patch)**.
- Mỗi thực thể có:
  - 1 `canonicalId` duy nhất không đổi toàn hệ thống.
  - Tên hiển thị **100% tiếng Việt** chuẩn trong game Tốc Chiến (VD: *Mũ Phù Thủy Rabadon*, *Lời Nhắc Tử Vong*, *Chinh Phục*) cùng bảng ánh xạ ngầm sang nguồn CN (`heroId`) và nguồn EN (`slug`/`name`).
  - Bộ thẻ thuộc tính chiến thuật phục vụ tính toán khắc chế & đội hình (VD: tướng có *Sát thương vật lý/phép*, *Mở giao tranh*, *Khống chế cứng*, *Hồi máu mạnh*, *Cơ động*, *Lá chắn*; trang bị có *Giảm hồi máu*, *Xuyên giáp*, *Xuyên kháng phép*, *Phá lá chắn*, *Chống sốc sát thương*, *Nhóm nội tại duy nhất*).
- **Tìm kiếm thông minh:** Gõ tên tiếng Việt có dấu hoặc không dấu (VD: `yasuo`, `lời nhắc`, `loi nhac`) đều trả kết quả tức thì (< 100ms).

### F0.2 — Đường Ống Đồng Bộ 3 Nguồn & Bảo Toàn Dữ Liệu (GitHub Actions + Local)
- Có màn hình/bảng **Trạng thái Đồng bộ** hiển thị rõ từng nguồn (`wrchina.gg` / CN, `wr-meta.com`, `LoL Wiki`): trạng thái gần nhất (Thành công / Lỗi / Đang chạy), số bản ghi đã cập nhật, phiên bản game và thời gian cập nhật.
- **Tự động định kỳ mỗi ngày:** Chạy lịch tự động hàng ngày trên GitHub Actions, cập nhật dữ liệu mới nhất, lưu thêm ảnh chụp lịch sử (snapshot) theo ngày và tự xuất bản lên GitHub Pages.
- **Nút "Đồng bộ ngay":** Cho phép kích hoạt đồng bộ thủ công bất kỳ lúc nào (từ giao diện web kết nối GitHub workflow hoặc lệnh đồng bộ trực tiếp trên máy tính).
- **Chống sập cục bộ:** Nếu 1 trong 3 nguồn lỗi mạng, bị chặn hoặc thay đổi cấu trúc trang web:
  - Ghi nhận thông báo lỗi rõ ràng bằng tiếng Việt ở bảng trạng thái nguồn đó.
  - Giữ nguyên bản dữ liệu hợp lệ gần nhất của nguồn đó để toàn trang vẫn chạy bình thường.
  - 2 nguồn còn lại vẫn cập nhật bình thường và tuyệt đối không ảnh hưởng dữ liệu cá nhân.

### F0.3 — Bố Cục Đa Thiết Bị (Máy Tính & Điện Thoại) Dùng Ngay Khi Vào Trận
- Thiết kế **responsive hoàn chỉnh**:
  - **Trên máy tính:** Thanh điều hướng ngang/trái gọn gàng, hiển thị đa cột để soi sâu số liệu, đối chiếu 3 nguồn và Cấm/Chọn 2 cánh cùng lúc.
  - **Trên điện thoại:** Thanh điều hướng đáy (bottom bar) dễ bấm bằng 1 tay khi đang vào trận, thẻ chạm lớn, tải siêu nhẹ, hỗ trợ cài ra màn hình chính (PWA).
- **4 lối vào chính + 1 ô tìm nhanh tướng/đồ luôn sẵn sàng:**
  1. **Vào Trận** (Cấm/Chọn & Khắc Chế Trong Trận)
  2. **Meta & Độc Lạ** (Phân tách 2 nhánh: Chuẩn Meta chơi hay & Hay nhưng Độc lạ, đối chiếu 3 nguồn, sổ tay giáo án)
  3. **Dạy Chơi Tướng** (Kho ~120+ tướng & cẩm nang làm quen 30 giây)
  4. **Random Giải Trí** (Quay tướng – ngọc – đồ 2 chế độ)
- **Bảo toàn & Đồng bộ dữ liệu cá nhân (Sổ tay giáo án + Ghi chú cẩm nang):** Lưu ngay trên trình duyệt thiết bị (không bị mất khi web cập nhật dữ liệu 3 nguồn), kèm tính năng **Xuất / Nhập file sao lưu JSON** để chuyển dữ liệu cá nhân qua lại dễ dàng giữa máy tính và điện thoại.

---

## 4. Đặc Tả 4 Trụ Cột Tính Năng

### Trụ cột 1 — Nghiên Cứu Sâu 2 Nhánh: Chuẩn Meta (Chơi Hay) & Hay Nhưng Độc Lạ (`M1`)
- Tách bạch rõ ràng **2 chế độ / 2 nhánh lối chơi** xuyên suốt cả bảng tổng quan lẫn trang chi tiết từng tướng:
  - **Nhánh 1 — Chuẩn Meta (Chơi Hay, Ổn Định Leo Rank):** Những tướng và bộ trang bị/bảng ngọc đang chứng minh hiệu quả mạnh nhất và phổ biến nhất ở rank cao server Trung Quốc (`wrchina.gg`) kết hợp build tối ưu tham chiếu (`wr-meta.com`).
  - **Nhánh 2 — Hay Nhưng Độc Lạ (Off-Meta Hiệu Quả, Không Tấu Hài):** Những lựa chọn và lối lên đồ khác số đông nhưng vẫn có cơ sở thực chiến vững chắc (tướng tỉ lệ chọn thấp nhưng tỉ lệ thắng cao, tướng đi trái đường hiệu quả, hoặc hướng lên đồ bẻ lái so với build chuẩn nhờ tỉ lệ sát thương/cơ chế từ `LoL Wiki`).
- **M1.1 Bảng Thống Kê Nhánh Chuẩn Meta (Server Trung Quốc):**
  - Hiển thị danh sách tướng kèm: Vị trí đi đường, Hạng (Tier), Tỉ lệ thắng (%), Tỉ lệ chọn (%), Tỉ lệ cấm (%), Xu hướng biến động so với kỳ trước (tăng/giảm bao nhiêu %).
  - Lọc nhanh theo 5 đường, bậc rank (Kim Cương+, Cao Thủ+, Thách Đấu+, Đỉnh Cao), và sắp xếp theo mọi cột chỉ số.
- **M1.2 Bảng Lọc Nhánh "Hay Nhưng Độc Lạ" (1 lần chạm):**
  - **Ngọc thô ẩn giấu:** Tỉ lệ chọn thấp nhưng tỉ lệ thắng cao vượt ngưỡng (mạnh thật sự, ít bị tranh/cấm).
  - **Đi trái đường hiệu quả (Off-role):** Tướng mang sang đường khác vai trò truyền thống nhưng có tỉ lệ thắng khả quan.
  - **Đang bùng nổ (Trend mới):** Tướng có mức tăng tỉ lệ thắng mạnh nhất trong các bản ghi gần đây.
  - **Giáo án bẻ build độc lạ:** Danh sách các lối lên đồ dị có lý (tự phát hiện từ chỉ số Wiki hoặc lưu trong Sổ tay cá nhân).
- **M1.3 Phân Tích & Đối Chiếu 2 Nhánh Trên Cùng Một Tướng (Từ 3 Nguồn):**
  - Khi mở chi tiết chuyên sâu một tướng, hiển thị đối chiếu trực diện 2 cột/2 thẻ rõ ràng:
    - **Khối A — Lối Chơi Chuẩn Meta:** Số liệu thực chiến CN theo đường chính + Build chuẩn tham chiếu từ `wr-meta.com` (đồ chính, đồ tình huống, giày/phù phép, bảng ngọc, phép bổ trợ, thứ tự nâng chiêu, khắc chế mạnh/yếu).
    - **Khối B — Lối Chơi Hay Nhưng Độc Lạ:** Đường đi trái sở trường hiệu quả (nếu có từ số liệu CN) + Hướng build độc lạ đối chiếu sự khác biệt với build chuẩn + **Cơ sở cơ chế gốc từ `LoL Wiki`** (tỉ lệ %AD/%AP/%HP, hồi chiêu, lịch sử buff–nerf theo patch) để giải thích *vì sao lối chơi lạ này đánh vẫn hay*.
- **M1.4 Sổ Tay Giáo Án Cá Nhân (Gắn Nhãn Chuẩn Meta hoặc Hay Nhưng Độc Lạ):**
  - Tạo, xem, sửa, xóa các **Giáo án riêng** gắn với từng tướng: tên giáo án, thuộc nhánh (*Chuẩn Meta* hay *Hay Nhưng Độc Lạ*), đường đi, bộ đồ tùy chọn, bảng ngọc, phép bổ trợ, thẻ trạng thái (*Đang test*, *Tủ leo rank*, *Kèo dị hiệu quả*), và ghi chú lý do mạnh / điều kiện dùng.
  - Lưu trữ độc lập, không bị ghi đè khi đồng bộ dữ liệu mới từ 3 trang web.

### Trụ cột 2 — Trợ Lý Cấm/Chọn & Khắc Chế Trong Trận (`M2`)
- **M2.1 Hỗ Trợ Cấm/Chọn (Tìm Tướng Vừa Khắc Chế Địch Vừa Hợp Đội Hình Ta):**
  - Giao diện 2 bên trực quan: **Đội hình ta** (tối đa 4 đồng minh + chọn vị trí bạn đánh) và **Đội hình địch** (tối đa 5 tướng địch đã lộ).
  - Chọn tướng nhanh trong 1–2 lần chạm bằng tìm tên tiếng Việt hoặc lọc đường.
  - **Cảnh báo cấu trúc đội hình ta tức thì:** Chỉ rõ đội hình đang thiếu mảnh ghép gì (*Thiếu sát thương phép*, *Thiếu sát thương vật lý*, *Thiếu chống chịu*, *Thiếu khống chế cứng*, *Thiếu mở giao tranh*).
  - **Chế độ Chọn Đầu An Toàn Theo Từng Đường (First Pick / Blind Pick theo Lane):** Khi cả 2 bên chưa chọn tướng nào (bạn pick trước), hệ thống tự động gợi ý Top tướng chọn đầu an toàn **đúng theo Đường bạn chọn** (*Đường Baron, Đi Rừng, Đường Giữa, Đường Rồng, Hỗ Trợ*) dựa trên độ mạnh Meta CN tại đường đó, ít kèo khắc chế chí mạng và dễ phối hợp nhiều đội hình.
  - **Cấm chọn trùng tướng (Đấu Hạng):** Tướng đã chọn ở bên ta hoặc bên địch được đánh dấu *"Đã chọn"*, không cho chọn trùng ở ô khác và tự loại khỏi danh sách gợi ý.
  - **Bảng Gợi Ý Tướng Tối Ưu:** Chấm điểm & xếp hạng tướng tốt nhất cho vị trí bạn chọn dựa trên tổng hợp 3 trọng số rõ ràng:
    1. *Điểm Khắc Chế Địch* (đối đầu cùng đường + khắc chế đặc tính đội hình địch).
    2. *Điểm Hợp Đội Hình Ta (Synergy)* (bù đắp đúng điểm khuyết của đồng minh).
    3. *Độ Mạnh Meta Hiện Tại* (từ số liệu server CN).
  - Mỗi tướng gợi ý kèm **2–3 dòng giải thích rõ ràng bằng tiếng Việt** + nút **Xem cách chơi 30 giây** và nút **Chốt chọn tướng này** (tự chuyển thông tin sang màn hình Trong Trận).
- **M2.2 Khắc Chế Trong Trận (Đọc Lối Đánh & Đồ Địch → Gợi Ý Đồ Counter):**
  - Tự động nhận tướng bạn vừa chọn từ bước Cấm/Chọn (hoặc cho đổi/chọn nhanh chất tướng: Đấu sĩ, Pháp sư, Xạ thủ, Sát thủ, Đỡ đòn, Hỗ trợ).
  - Đánh dấu nhanh mối đe dọa từ đối thủ theo 2 cách kết hợp:
    - *Chọn thẻ lối đánh/tình huống:* `Địch hồi máu mạnh`, `Địch lên nhiều giáp`, `Địch nhiều kháng phép`, `Địch sốc sát thương mạnh`, `Địch nhiều lá chắn`, `Địch nhiều khống chế`, `Địch bắn chí mạng/tốc đánh cao`, `Địch trâu máu`.
    - *Hoặc chạm chọn trực tiếp món đồ địch đang lên* → hệ thống tự suy ra mối đe dọa tương ứng.
  - **Kết quả tức thì (< 1 giây):**
    - Danh sách **Trang bị khắc chế ưu tiên** khớp đúng chất tướng bạn đang cầm (tuyệt đối không gợi ý đồ phép cho Xạ thủ vật lý hay ngược lại).
    - **Phù phép giày khuyến nghị**.
    - **2–3 dòng mẹo xử lý giao tranh ngắn gọn** dễ đọc ngay lúc biến về mua đồ.

### Trụ cột 3 — Dạy Cách Chơi Từng Tướng Cực Dễ Hiểu (`M3`)
- Phủ **100% toàn bộ danh sách tướng Tốc Chiến (~120+ tướng)** ngay từ Đợt 1 bằng khung cẩm nang tiếng Việt chuẩn hóa, mở được ngay từ mọi màn hình (Kho tướng, Meta, Cấm/Chọn, Random).
- **Tầng 1 (Mặc định mở ngay) — Cẩm nang "Làm quen trong 30 giây" (100% Tiếng Việt):**
  1. **Tướng này chơi kiểu gì?** — 1–2 câu đời thường, dễ hiểu ngay bản chất.
  2. **Độ dễ làm quen** (Dễ / Trung bình / Khó) + **Vị trí đi đường**.
  3. **Tóm tắt 5 kỹ năng** (*Nội tại, Chiêu 1, Chiêu 2, Chiêu 3, Chiêu cuối*): mỗi chiêu có **nhãn vai trò** (*Sát thương chính / Khống chế / Cơ động / Hồi phục / Phòng thủ / Hỗ trợ*) + **1 câu giải thích ngắn gọn dùng để làm gì**.
  4. **Combo cơ bản dễ bấm nhất:** 1 combo đi đường/cấu rỉa + 1 combo dồn sát thương/giao tranh tổng dưới dạng chuỗi nút trực quan (`Chiêu 2 → Chiêu 1 → Đánh thường → Chiêu cuối`).
  5. **Thứ tự nâng chiêu & Phép bổ trợ**.
  6. **Kế hoạch 3 giai đoạn:** Đầu trận – Giữa trận – Cuối trận (mỗi giai đoạn 1–2 gạch đầu dòng hành động rõ ràng).
  7. **Cần tránh (Lỗi người mới hay mắc):** 2–3 cảnh báo ngắn gọn.
- **Tầng 2 (Bấm chuyển tab) — Chế độ Phân tích chuyên sâu (`M1.3`).**
- **Tùy chỉnh cá nhân:** Nút **Sửa / Ghi chú riêng** cho từng tướng để bạn bổ sung mẹo thực chiến của chính mình (lưu ở lớp cá nhân, bất khả xâm phạm khi đồng bộ).

### Trụ cột 4 — Góc Giải Trí Random Tướng – Ngọc – Đồ (`M4`)
- Bấm nút **Quay Ngay** → sinh ngẫu nhiên 1 bộ hoàn chỉnh:
  - **Tướng** + **Vị trí đi đường**
  - **Phép bổ trợ** (2 phép khác nhau; nếu vị trí là Đi Rừng ở chế độ *Độc lạ chơi được*, bắt buộc có *Trừng Phạt*)
  - **Bảng ngọc đầy đủ** (1 Ngọc Siêu Cấp + 3 Ngọc Chính khác hàng cùng nhánh + 1 Ngọc Phụ khác nhánh)
  - **Bộ trang bị đầy đủ** (1 Giày + 1 Phù phép giày + 5 Trang bị lớn không trùng nhau)
- **2 chế độ chuyển đổi rõ ràng:**
  1. **Tấu hài 100%:** Ngẫu nhiên hoàn toàn mọi thành phần để giải trí tối đa (chỉ giữ quy tắc hợp lệ cơ bản: không trùng đồ, không trùng phép bổ trợ, đủ 1 giày + 1 phù phép).
  2. **Độc lạ chơi được:** Ngẫu nhiên tạo lối chơi dị nhưng tuân thủ ràng buộc khả thi:
     - Không trùng **nhóm nội tại duy nhất** của trang bị (VD: không lên 2 món cùng nội tại Kiếm Phép hay cùng nội tại Xuyên Giáp % *Lời Nhắc Tử Vong* + *Thương Phục Hận Serylda*).
     - Đi Rừng luôn có **Trừng Phạt**.
     - Lọc bỏ trang bị hoàn toàn vô nghĩa với tướng (VD: tướng không có năng lượng hoặc không có chỉ số tỉ lệ SMPT ở bất kỳ chiêu nào có thể chọn hướng dị hợp lệ thay vì đồ thuần hồi năng lượng/chỉ số chết).
- **Tiện ích đi kèm:**
  - **Khóa từng phần** (khóa Tướng / Đường / Ngọc / Phép / Đồ để chỉ quay lại các phần còn lại).
  - Nút **Học chơi nhanh 30 giây** mở thẳng Cẩm nang (`M3`) của tướng vừa quay ra.
  - Nút **Lưu vào Sổ tay Giáo án** để giữ lại bộ đồ độc lạ ưng ý.

---

## 5. Quy Tắc Xử Lý Trường Hợp Biên (Đã Chốt Qua Bước 4 — CHECKLIST)

1. **A2 — Tướng mới ở CN chưa có ở WR-Meta/Wiki:** Vẫn hiển thị từ nguồn CN + tự sinh khung Cẩm nang 30 giây cơ bản; gắn nhãn *"Đang chờ dữ liệu từ WR-Meta / LoL Wiki"*, không lỗi hay ẩn tướng.
2. **A3 — Ngày đầu chưa đủ 2 snapshot lịch sử:** Bộ lọc *Đang bùng nổ* dùng ngay chỉ số biến động ngày từ API CN (`win_rate_float`, `appear_rate_float`); khi đủ ≥ 2 snapshot thì kết hợp cả chuỗi lịch sử.
3. **A4 — Chống chạy đè đồng bộ:** Khóa nút *"Đồng bộ ngay"* khi đang gửi yêu cầu + cấu hình `concurrency` trên GitHub Actions không chạy song song 2 lượt.
4. **A5 — Nhập file sao lưu JSON cá nhân:** Kiểm định cấu trúc trước khi nhập; file hỏng/sai sẽ báo lỗi tiếng Việt an toàn và giữ nguyên dữ liệu cũ; file hợp lệ sẽ **gộp thông minh (merge)** theo ID thay vì xóa trắng dữ liệu đang có.
5. **B2 — Tướng chưa có giáo án "Hay Nhưng Độc Lạ":** Khối B tự động gợi mở chỉ số cơ chế từ Wiki (tỉ lệ phụ %AP/%AD, đường phụ khả dĩ) + nút 1 chạm *"Tạo giáo án Độc lạ cho tướng này"*.
6. **B3 — Bộ lọc 0 kết quả:** Hiển thị thông báo tiếng Việt thân thiện + nút *"Đặt lại ngưỡng mặc định"* 1 chạm.
7. **C1 — Cấm chọn trùng tướng trong Cấm/Chọn:** Tướng đã chọn ở bất kỳ ô nào của 2 đội được đánh dấu *"Đã chọn"*, không cho chọn trùng và tự loại khỏi danh sách gợi ý.
8. **C2 — Chọn Đầu An Toàn Theo Từng Đường (First Pick / Blind Pick theo Lane):** Khi chưa có tướng nào ở cả 2 bên, gợi ý Top tướng chọn đầu an toàn đúng theo từng Đường (*Baron / Rừng / Giữa / Rồng / Hỗ Trợ*); nếu chưa chọn đường thì hiển thị theo 5 tab đường.
9. **C3 — Ưu tiên trang bị khắc chế đa năng:** Khi địch có nhiều mối đe dọa cùng lúc, xếp hạng cao nhất cho trang bị giải quyết đồng thời nhiều mối đe dọa nhất và nêu rõ từng mối đe dọa nó khắc chế.
10. **D1 — Khôi phục bản gốc Cẩm nang 30 giây:** Có nút *"Khôi phục bản gốc"* cho từng tướng đã chỉnh sửa cá nhân.
11. **E1 & E2 — Ràng buộc khóa Random:** Khóa tất cả thành phần thì giữ nguyên và thông báo tiếng Việt nhắc mở ít nhất 1 mục; chế độ *Độc lạ chơi được* kiểm tra `uniquePassiveGroup` của cả trang bị đang bị khóa; khóa Đường Rừng nhưng tự khóa 2 phép không có Trừng Phạt thì tôn trọng khóa tay kèm cảnh báo nhẹ.
12. **F1 — Triển khai GitHub Pages (`Public`):** Kho `Halodae99/HALODAE-WR` để chế độ `Public` để dùng GitHub Pages miễn phí; 100% dữ liệu cá nhân & token chỉ lưu cục bộ trên trình duyệt máy tính/điện thoại, không đẩy lên GitHub.

---

## 6. Trạng Thái Spec Sau Bước 4
- **Số điểm `[!] Chưa rõ` còn lại:** `0` ✓
- **Trạng thái:** Đã khóa nội dung Spec v1.0, sẵn sàng bước sang **Bước 5 (TASKS)**, **Bước 6 (ANALYZE)** và **Bước 7 (TEST)**.
