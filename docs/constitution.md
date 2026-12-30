# CONSTITUTION — Luật Chung Dự Án HALODAE WR

> **Vai trò tài liệu:** Đây là bộ quy tắc bất biến áp dụng cho toàn bộ 9 bước của quy trình **Spec-Driven Development (SDD)** và mọi phiên bản mở rộng sau này của **HALODAE WR**. Mọi bản Đặc tả (Spec), Kế hoạch kỹ thuật (Plan), Đầu việc (Tasks), Bộ kiểm thử (Test) và Mã nguồn (Code) đều **bắt buộc phải tuân thủ** các luật dưới đây để dự án phát triển lâu dài mà không bị rối cấu trúc.

---

## Luật 1 — Định Vị Sản Phẩm & Phạm Vi
1. **Công cụ cá nhân chuyên sâu:** HALODAE WR phục vụ riêng 1 người dùng (chủ dự án). Không xây dựng các tính năng dư thừa của web công cộng (đăng ký/đăng nhập nhiều người, phân quyền cộng đồng, quảng cáo, SEO đại chúng).
2. **4 Trụ cột giá trị cốt lõi:** Mọi tính năng mới mở rộng về sau phải thuộc hoặc hỗ trợ trực tiếp ít nhất 1 trong 4 trụ cột:
   - **Nghiên cứu sâu 2 nhánh lối chơi: Chuẩn Meta (chơi hay) & Hay nhưng Độc lạ**
   - **Trợ lý Cấm/Chọn & Khắc chế trong trận**
   - **Dạy cách chơi từng tướng cực dễ hiểu, dễ làm quen**
   - **Góc giải trí Random (Tướng – Ngọc – Đồ)**

## Luật 2 — Ngôn Ngữ 100% Tiếng Việt Chuẩn Tốc Chiến
1. **Toàn diện trên giao diện:** 100% nhãn, nút bấm, tên tướng, tên trang bị, bảng ngọc, phép bổ trợ, kỹ năng, kèo khắc chế và hướng dẫn hiển thị bằng **tiếng Việt tự nhiên, đúng thuật ngữ Liên Minh Huyền Thoại: Tốc Chiến**.
2. **Cách ly đa ngôn ngữ ở hậu trường:** Không để lọt văn bản tiếng Anh hoặc tiếng Trung thô ra màn hình sử dụng. Mọi chuyển đổi giữa mã nguồn Trung (`wrchina.gg` / CN) và nguồn Anh (`wr-meta.com`, `LoL Wiki`) phải xử lý trọn vẹn ở tầng chuẩn hóa dữ liệu.

## Luật 3 — Kiến Trúc Dữ Liệu 3 Tầng & Tích Hợp 3 Nguồn Bền Vững
1. **Một mã định danh duy nhất (Canonical ID):** Mỗi Tướng, Trang bị, Bảng ngọc, Phép bổ trợ và Phiên bản (Patch) chỉ có duy nhất 1 mã gốc toàn hệ thống để ghép chéo chính xác giữa 3 trang nguồn.
2. **Tách biệt tuyệt đối 3 lớp dữ liệu:**
   - **Lớp 1 — Bộ thu thập nguồn độc lập (Source Adapters):** Mỗi trang (`wrchina.gg`, `wr-meta.com`, `wiki.leagueoflegends.com/en-us/WR:Wild_Rift`) nằm trong một adapter riêng. Nếu 1 nguồn lỗi mạng, bị chặn hoặc đổi giao diện, **2 nguồn còn lại và dữ liệu cũ đã lưu vẫn hoạt động bình thường**, không bao giờ sập trang.
   - **Lớp 2 — Kho tri thức hợp nhất & Lịch sử (Normalized Store):** Hợp nhất số liệu 3 nguồn theo Canonical ID và lưu lịch sử ảnh chụp (snapshot) theo ngày/bản vá để phân tích xu hướng tăng–giảm meta.
   - **Lớp 3 — Dữ liệu cá nhân bất khả xâm phạm (Personal Lab):** Giáo án độc lạ, ghi chú riêng, tùy chỉnh hướng dẫn chơi của bạn lưu ở bảng riêng; quá trình đồng bộ dữ liệu ngoài **không bao giờ được ghi đè hay xóa** dữ liệu cá nhân.
3. **Minh bạch nguồn & thời điểm:** Mọi số liệu thống kê hiển thị phải kèm rõ nguồn gốc, phiên bản game và thời điểm cập nhật gần nhất.

## Luật 4 — Trải Nghiệm Thực Chiến & Dễ Hiểu Trước, Sâu Sau
1. **Ưu tiên tốc độ lúc đang vào trận:** Các màn hình dùng trong Cấm/Chọn và Trong trận phải thao tác bằng chạm/bấm trực quan (tối đa 1–3 thao tác), thời gian phản hồi lọc/gợi ý dưới 1 giây từ dữ liệu đã đồng bộ.
2. **Nguyên tắc 2 tầng thông tin cho mỗi tướng:**
   - *Tầng 1 (Mặc định mở ngay):* **Cẩm nang làm quen trong 30 giây** — ngôn ngữ đời thường, dễ nhớ, có combo cơ bản và kế hoạch chơi đầu–giữa–cuối trận.
   - *Tầng 2 (Mở rộng nghiên cứu):* Số liệu rank Trung Quốc, đối chiếu build chuẩn, thông số cơ chế gốc từ Wiki và khu vực giáo án độc lạ.

## Luật 5 — Kiến Trúc Module Dễ Mở Rộng (Chống "Vibe Coding")
1. **Tách module rạch ròi:** Chia rõ thành các khối độc lập: *Từ điển gốc (Core Dictionary)*, *Đường ống đồng bộ (Sync Pipelines)*, *Động cơ Phân tích Meta & Kèo Dị*, *Động cơ Cấm/Chọn & Khắc chế*, *Động cơ Cẩm nang Tướng*, *Động cơ Random*, *Sổ tay Cá nhân*.
2. **Mở rộng bằng cách gắn thêm, không phá lõi:** Khi thêm tính năng hay nguồn dữ liệu thứ 4 trong tương lai, chỉ cần thêm module/adapter mới tuân theo giao diện chuẩn của lõi.
3. **Tài liệu hóa trong kho mã nguồn:** Toàn bộ `docs/constitution.md`, `docs/specs/`, `docs/plans/`, `docs/checklists/`, `docs/tasks/` phải được lưu trữ có phiên bản ngay trong dự án để làm kim chỉ nam cho mọi lần nâng cấp sau này.

## Luật 6 — Tuân Thủ Tuyệt Đối Quy Trình SDD 9 Bước & Điều Khoản Chặn Cứng (Hard Gate)
1. **Đủ 9 bước tuần tự:** `1. SPECIFY → 2. CLARIFY → 3. PLAN → 4. CHECKLIST → 5. TASKS → 6. ANALYZE → 7. TEST → 8. IMPLEMENT → 9. CONVERGE`.
2. **Đủ 5 cổng duyệt của chủ dự án (KHÔNG BAO GIỜ BỎ QUA):**
   - **Cổng 1/5 — Bước 1 (`SPECIFY`):** AI viết đặc tả vào `docs/specs/` → **DỪNG chờ bạn duyệt**.
   - **Cổng 2/5 — Bước 2 (`CLARIFY`):** AI hỏi rõ toàn bộ điểm `[!] chưa rõ` → **DỪNG chờ bạn trả lời**, ghi chốt vào Spec.
   - **Cổng 3/5 — Bước 3 (`PLAN`):** AI đề xuất giải pháp kỹ thuật vào `docs/plans/` → **DỪNG chờ bạn duyệt**.
   - **Cổng 4/5 — Bước 4 (`CHECKLIST`):** AI soạn câu hỏi rà soát trường hợp biên vào `docs/checklists/` → **DỪNG chờ bạn duyệt** (thiếu quay lại Bước 2; đủ mới đi tiếp).
   - *(Bước 5 `TASKS` & Bước 6 `ANALYZE`: AI tự lập `docs/tasks/...-tasks.md` và `docs/tasks/...-analyze.md` đảm bảo 0 lệch.)*
   - **Cổng 5/5 — Bước 7 (`TEST`):** AI viết bộ kiểm thử tự động → **DỪNG chờ bạn duyệt & chốt khóa SHA-256** vào `docs/tasks/...-test-lock-manifest.md`.
3. **Điều khoản Chặn Cứng (Anti-Vibe-Coding Gate):**
   - **TUYỆT ĐỐI NGHIÊM CẤM** viết hoặc sửa bất kỳ tệp mã nguồn (`src/`, `scripts/`), tạo dữ liệu mới cho tính năng mới, hay `git push` khi chưa đi qua và nhận đủ xác nhận ở các cổng duyệt trước đó (`1 → 2 → 3 → 4 → 7`).
   - Ngoại lệ duy nhất: nếu chủ dự án nói rõ bằng lời *"làm tắt bỏ qua duyệt"* cho một lỗi khẩn cấp nhỏ; mặc định luôn tuân thủ đủ 9 bước.
4. **Luật Khóa Test (Bất di bất dịch):** Sau khi bộ Test ở Bước 7 được chủ dự án duyệt và khóa SHA-256, ở Bước 8 chỉ được phép sửa mã nguồn ứng dụng cho tới khi toàn bộ Test xanh — **nghiêm cấm tự ý sửa, nới lỏng hoặc xóa Test để vượt qua kiểm thử**.
5. **Luật Hội Tụ (`CONVERGE` — Bước 9):** Bắt buộc xuất biên bản đối chiếu từng dòng Spec với mã nguồn thực tế (`docs/tasks/...-converge.md`). Không kết thúc công việc khi còn bất kỳ yêu cầu nào chưa khớp 100%.

## Luật 7 — 0% AI / 0% API Key Trong Ứng Dụng Web
1. Mọi tính năng vận hành bên trong web HALODAE WR (đọc ảnh bảng điểm/cấm chọn, nhận diện tướng/đồ/ngọc/phép, chấm điểm tĩnh, phân tích hướng đánh địch, giả lập 1v1 & 5v5) phải chạy **100% cục bộ trên trình duyệt bằng thuật toán tĩnh minh bạch** — không dùng AI, không đòi API Key, không phát sinh chi phí vận hành.
