# CHECKLIST 010 — Rà Soát Rủi Ro & Trường Hợp Biên OCR KDA, Vàng & Tiêu Đề Bảng Điểm (Bước 4/9 — CHECKLIST)

- **Dựa trên:** [Spec 010](../specs/010-scoreboard-kda-gold-header-ocr-fix.md) & [Plan 010](../plans/010-scoreboard-kda-gold-header-ocr-fix-plan.md) (Cổng 1/5, 2/5, 3/5 ĐÃ DUYỆT).
- **Trạng thái:** **ĐÃ DUYỆT (Cổng duyệt 4/5 PASSED)** → Đang sang **Bước 5–6–7 (`TASKS`, `ANALYZE`, `TEST LOCK 010`)**. Chưa chỉnh sửa bất kỳ tệp mã nguồn nào của Spec 010.

---

## Danh Sách 8 Điểm Kiểm Soát Rủi Ro & Trường Hợp Biên (`K1–K8`)

| Mã | Nhóm rủi ro / Biên | Yêu cầu kiểm soát bắt buộc | Cách kiểm chứng |
| :--- | :--- | :--- | :--- |
| **`K1`** | **Hàng tướng đang chết / tối màu (Tryndamere `6.355g` & `1/4/0`, vàng địch trong sương mù)** | Lượt 1 đọc từng ô `PSM 7` bằng ngưỡng `luma` chuẩn; nếu ô nào trả `null` → tự động thử lại lượt 2 bằng **`adaptive_luma`** (tự co giãn dải sáng `p50..p96` riêng trong ô đó) để đọc chuẩn hàng tối màu mà không làm nhòe hàng sáng. | Chạy kiểm chứng thực tế trên chính ảnh iPad của PO (`10/10` KDA & `10/10` Vàng). |
| **`K2`** | **Viền vòng tròn cấp độ dính thành chữ số thừa (VD `"8"` thành `"81"`)** | Trong ô Cấp độ (`PSM 8`), xóa trắng toàn bộ pixel nằm ngoài hình tròn nội tiếp (`r > 0.44 * min(w, h)`) trước khi đưa vào Tesseract; nếu kết quả `> 15` (vượt trần cấp Tốc Chiến) thì thử lại với ngưỡng cao hơn để tách sạch chữ số cấp. | Kiểm chứng `10/10` Cấp độ (`10, 8, 8, 8, 7` & `9, 9, 8, 8, 9`) trên ảnh thật. |
| **`K3`** | **Định dạng vàng gọn trên Tiêu đề (`22,8K`, `22.8K`, `22,8`, `104,5k`)** | `parseCompactTeamGold` chấp nhận cả dấu phẩy/dấu chấm, có hoặc thiếu chữ `K/k`, quy đổi chuẩn sang số nguyên (`22800`, `26900`, `104500`), và loại bỏ giá trị vô lý (`< 1000` hoặc `> 200000`). | `tests/24` kiểm tra đầy đủ mọi biến thể & chuỗi rác. |
| **`K4`** | **Chống OCR Tiêu đề đọc nhầm (đối chiếu 3 nguồn: Tiêu đề + HUD + Tổng 5 dòng)** | Tỉ số mạng: khớp Tiêu đề & HUD được ưu tiên tuyệt đối; nếu Tiêu đề đọc nhỏ vô lý hơn `sumRowKills` (VD `4 < 14`) thì tự chuyển sang HUD hoặc `sumRowKills`. Tổng vàng (`C1 = A`): ưu tiên `headerGold` khi hợp lý (`>= sumKnownRowGold * 0.88`), ngược lại fallback sạch về `sumKnownRowGold`. | `tests/24` test các tình huống khớp, lệch nhẹ (`26,7K` vs `26,9K`) và đọc nhầm tiêu đề. |
| **`K5`** | **Tự bù vàng khi khuyết đúng 1 tướng bị hiệu ứng che** | Khi 4/5 tướng có vàng thật, 1 tướng `null`, và `headerGold` hợp lệ có `diff = headerGold - sum4` thuộc `[500..25000]`, tự động điền `gold = diff` cho đúng ô khuyết; không bao giờ ghi đè tướng đã đọc được vàng thật. | `tests/24` test kịch bản mất vàng Tryndamere (`null`, 4 tướng còn lại `16426g`, header `22800g`) → tự bù `6374g`, `goldDiff = -4100`. |
| **`K6`** | **Khôi phục Tesseract Worker & giải phóng Canvas trên iPad Safari** | Luôn reset `tessedit_char_whitelist: ''` & `tessedit_pageseg_mode: '3'` trong khối `finally` và đặt `canvas.width = 0; canvas.height = 0` cho mọi canvas tạm để không hỏng lần quét ảnh tiếp theo hay rò RAM iPad. | Kiểm tra luồng `try/finally` trong `scoreboard-ocr.ts`. |
| **`K7`** | **Hiệu năng quét & Không xuất hiện `"0% AI"`** | Chỉ kích hoạt lượt `adaptive_luma` cho ô nào bị `null` ở lượt 1 (tổng quét `< 1.8s`); tuyệt đối không đưa chuỗi `"0% AI"` vào bất kỳ UI nào (bảo toàn `tests/23` `R1`). | Kiểm định `tests/23` & đo thời gian chạy thực tế. |
| **`K8`** | **Bảo toàn tuyệt đối `19/19` tệp test khóa cũ** | Giữ nguyên chữ ký & hành vi cũ của mọi hàm đã khóa (`tests/01..23`), `0` chỉnh sửa trên 19 tệp test đã khóa. | Chạy trọn `24/24` bộ test + xác minh SHA-256 đủ **20/20 tệp khóa**. |

---

> **Cổng duyệt 4/5 (`CHECKLIST 010`):** Nếu 8 điểm kiểm soát `K1–K8` đã chặt chẽ, nhắn **"duyệt"** để chuyển sang **Bước 5–6–7 (`TASKS`, `ANALYZE` & viết khóa SHA-256 bộ test `tests/24` — Cổng duyệt 5/5)**.
