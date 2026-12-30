# Đặc Tả 006 (Spec 006) — Hiện Trạng Trận Đấu Đầy Đủ, 2A Tự Nhận Hướng Đánh Địch, Modal Góp Ý Giữa Màn Hình & Giả Lập Solo 1v1 / 5v5 (0% AI)

## 1. Mục tiêu
1. **Modal Góp Ý giữa màn hình:** Biến bảng góp ý sau trận thành một hộp thoại nổi chính giữa màn hình (có nút mở cố định tiện bấm trên iPad/PC/điện thoại) gửi thẳng về Server Antigravity.
2. **Mục 2A tự nhận diện thông minh:**
   - Khi chưa có ảnh hoặc chưa chọn tướng/đồ địch: người dùng tự chạm chọn lối đánh của địch.
   - Khi đã có tướng địch / đồ địch / ngọc / KDA: hệ thống **tự động phân tích và giải thích rõ địch đang đánh theo hướng nào** (kèm nguyên nhân cụ thể theo từng tướng & món đồ), vẫn cho phép bật/tắt bổ sung thủ công.
3. **Đọc Hiện Trạng Trận Đấu trực tiếp từ ảnh Bảng Điểm (0% AI):**
   - **Thời gian trận đấu** (`MM:SS`) → tự phân giai đoạn **Đầu trận (< 7:30) / Giữa trận (7:30–13:59) / Cuối trận (>= 14:00)**.
   - **KDA, Vàng & Cấp độ** của cả 10 tướng (OCR số cục bộ + tổng vàng/mạng 2 đội).
   - **Ngọc Siêu Cấp (13 viên)** & **2 Phép Bổ Trợ (9 phép Rift)** của cả 10 tướng bằng dấu vân tay hình ảnh cục bộ (0% AI, chống Sương Mù & tướng đang đếm số đen trắng).
4. **Giả lập chiến thuật kiểu Bot TFT (0% AI — Chấm điểm tĩnh minh bạch):**
   - **Solo 1 vs 1:** Chọn bất kỳ tướng Ta vs tướng Địch → tính tỉ lệ thắng tay đôi theo cấp độ, vàng/đồ, KDA, kèo chất tướng, giai đoạn trận, Ngọc Siêu Cấp & Phép Bổ Trợ (Thiêu Đốt/Kiệt Sức/Lá Chắn/Hồi Máu/Tốc Hành) + chiến thuật đánh tay đôi cụ thể.
   - **Giao tranh tổng 5 vs 5:** Tính tỉ lệ thắng 5v5 tổng hợp sức mạnh đội hình + chênh lệch vàng/đồ/cấp thực tế hiện tại, chỉ ra **Mục tiêu nguy hiểm nhất địch** & **Chiến thuật vĩ mô tối ưu** (Ép giao tranh 5v5 / Đẩy lẻ 1-4 / Bắt lẻ Sương Mù / Thủ farm bù vàng).

## 2. Ràng buộc bất biến
- **0% AI, 0% API Key**, 100% Tiếng Việt (0 chữ Trung Quốc).
- Tuyệt đối không sửa 14 tệp test đã khóa trước đó; khóa thêm `tests/19-match-state-and-duel-sim.test.ts` bằng SHA-256.
