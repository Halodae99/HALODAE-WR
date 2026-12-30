# Spec 010: Sửa Lỗi Đọc K/D/A 10 Tướng, Tỉ Số Mạng Toàn Đội & Tổng Vàng Chênh Lệch Chuẩn 100% Từ Ảnh Bảng Điểm

- **Mã Spec:** `010-scoreboard-kda-gold-header-ocr-fix`
- **Trạng thái:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) — **ĐÃ CHỐT (`C1 = A` — Cổng 1/5 & 2/5 PASSED)** → Đang sang **Bước 3 (`PLAN 010`)**.
- **Tuân thủ Hiến pháp:** Quy trình SDD 9 bước — 5 cổng duyệt (`docs/constitution.md` Luật 6). Tuyệt đối không sửa `src/`, `scripts/`, `tests/` trước khi qua đủ 5 cổng.

---

## 1. Hiện Tượng Lỗi & Nguyên Nhân Gốc Rễ (Đã Chẩn Đoán Thực Tế Trên Đúng Ảnh iPad Của PO)

- **Lỗi quan sát trên ảnh thực tế (`2752×2064` iPad):**
  - Bảng điểm trong game ghi: Tỉ số mạng **`2 VS 14`**, Tổng vàng **`22,8K` vs `26,9K`** (chênh lệch **`-4.100g`**), KDA Đội Ta: `1/4/0`, `1/2/0`, `0/1/1`, `0/4/0`, `0/3/1`, Vàng Tryndamere: `6.355`.
  - Web cũ đọc sai thành: **`1 VS 11`**, chênh lệch vàng **`-10.298g` (`16.4K vs 26.7K`)**, và mất phần lớn KDA của các tướng.
- **2 nguyên nhân gốc rễ đã chứng minh bằng thực nghiệm trực tiếp trên ảnh:**
  1. **Ghép tất cả 10 dòng vào 1 bảng lớn (`mainSheet` & `kdaSheet`) chạy chế độ phân trang mặc định (`PSM 3`):** Khi ghép nhiều dòng + in nhãn `A1..E5`, Tesseract nhận diện nhầm cột và **bỏ rơi dòng bị tối màu khi tướng đang chết** (rơi đúng Tryndamere `6.355g` & `1/4/0` khiến tổng vàng hụt đúng `22.781 - 6.355 = 16.426 = 16.4K`, mất mạng của Tryndamere và nhiều KDA khác!).
  2. **Chưa đọc trực tiếp Thanh Tiêu Đề Bảng Điểm (`2 VS 14` và `22,8K` vs `26,9K`) & góc phải HUD (`2 VS 14`):** Trước đây chỉ cộng dồn từ 10 dòng, nên hễ rơi 1 dòng là Tỉ số mạng & Tổng vàng toàn đội bị sai ngay lập tức.

---

## 2. Yêu Cầu Chức Năng Spec 010

1. **Chuyển sang đọc OCR từng ô độc lập theo chế độ đơn dòng / đơn từ (`PSM 7` / `PSM 8`):**
   - Đọc riêng từng ô cho `10` ô **K/D/A** (`PSM 7`, whitelist `0123456789/ `), `10` ô **Vàng** (`PSM 7`, whitelist `0123456789., `), `10` ô **Cấp độ** (`PSM 8` + lọc viền tròn góc để chống dính nét vòng tròn cấp thành `81`), `1` ô **Đồng hồ trận** (`PSM 7`).
   - Có **ngưỡng tương phản thích ứng dự phòng** cho các hàng tướng đang chết/tối màu (tự động thử lại bằng chuẩn hóa theo dải sáng của đúng ô đó nếu ngưỡng cố định không đọc ra kết quả hợp lệ).
   - Thực nghiệm trước khi lập spec trên đúng ảnh iPad của PO đã xác nhận đạt **`10/10` KDA**, **`10/10` Vàng**, **`10/10` Cấp độ** chính xác 100%!
2. **Đọc trực tiếp Thanh Tiêu Đề Bảng Điểm (`2 VS 14` và `22,8K` vs `26,9K`) + đối chiếu góc phải HUD (`2 VS 14`):**
   - Bổ sung tọa độ `headerAllyKillsBox`, `headerEnemyKillsBox`, `headerAllyGoldBox`, `headerEnemyGoldBox` (và `hudAllyKillsBox`, `hudEnemyKillsBox`) vào `ScoreboardTelemetryGeometry` cho cả 3 khung (`ipad_landscape`, `wide_16_9`, `phone_tall`).
   - Tách kênh màu Xanh dương (cho số mạng Đội Ta màu xanh) và kênh màu Đỏ (cho số mạng Đội Địch màu đỏ) để chữ nổi sắc nét tuyệt đối trên nền tối.
   - Bổ sung bộ phân tích `parseCompactTeamGold` (đọc chuẩn `22,8K`, `22.8K`, `22,8`, `26,9K` → `22800`, `26900`) và hàm đối soát thuần túy `reconcileScoreboardTotals(...)` trong `live-state-parser.ts` (để kiểm thử đơn vị tự động dễ dàng).
3. **Hiển thị đầy đủ K/D/A từng tướng & Số tổng chính xác trên UI:**
   - Mọi tướng đọc được KDA đều hiển thị rõ badge `K/D/A` (`1/4/0`, `1/2/0`, `0/1/1`, `0/4/0`, `0/3/1`, `6/0/0`, `3/0/0`, `2/0/2`, `1/1/3`, `2/1/0`) ngay trên thẻ kết quả quét và truyền đủ sang Giả Lập 2D.
   - Khối **Tỉ số mạng toàn đội** & **Chênh lệch vàng** phản ánh đúng `2 VS 14` và chênh lệch `~ -4.1K` (không bao giờ lệch `-10.298g` khi rơi 1 hàng).

---

## 3. Quyết Định PO Đã Chốt (`C1 = A` — 0 Điểm Chưa Rõ)

- **C1 = Phương án A:**
  - Ưu tiên hiển thị **Tỉ số mạng (`2 VS 14`) & Tổng vàng toàn đội (`22,8K vs 26,9K` → chênh lệch `-4.100g`)** đọc trực tiếp từ **Thanh Tiêu Đề Bảng Điểm** (đối chiếu thêm góc phải HUD cho tỉ số mạng) để khớp 100% với màn hình game; chỉ dùng tổng cộng 5 dòng làm dự phòng khi tiêu đề không đọc được.
  - Đọc đủ **10/10 Vàng từng tướng**, **10/10 K/D/A từng tướng**, và **10/10 Cấp độ từng tướng** bằng OCR đơn ô (`PSM 7`/`PSM 8` + ngưỡng thích ứng dự phòng cho hàng đang chết/tối màu); nếu có đúng 1 tướng trong đội bị che khuất vàng bởi hiệu ứng game mà 4 người còn lại + Tổng vàng tiêu đề đã đọc được, tự động suy luận bù vàng cho đúng ô thiếu đó (`headerTeamGold - sum4`).
