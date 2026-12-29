# Đặc Tả 004 (Spec 004) — Tự Đọc Trang Bị Địch Từ Ảnh Bảng Điểm (0% AI · Không Cần Căn Khung)

## 1. Mục tiêu
Mở rộng bộ đọc ảnh Bảng Điểm của **HALODAE WR** để tự động đọc luôn **6 ô trang bị của 5 tướng địch** (gồm đồ lớn, giày, phù phép và mảnh trang bị giữa trận), chạy **100% cục bộ trên trình duyệt — 0% AI, 0% API Key, không thanh trượt căn chỉnh**, sau đó đẩy thẳng danh sách trang bị & mối đe dọa sang **Trong Trận (Counter)** và **Server Telemetry Antigravity**.

## 2. Yêu cầu cốt lõi
1. **Kho dấu vân tay trang bị chuẩn Tốc Chiến (`public/data/item-fingerprints.json`):**
   - Nguồn ảnh chính hãng: Tencent Wild Rift `equip.js` (`EquipIcons/*.png`), chỉ lấy trang bị Đấu Trường Summoner's Rift/Xếp Hạng (`equipId < 3000`, loại bỏ Arcade/Arena/Thuốc).
   - 100% tên Tiếng Việt chuẩn (tuyệt đối không lọt chữ Trung Quốc), ánh xạ qua `WR_ITEMS_VI` + Riot Data Dragon `vi_VN` + từ điển bổ sung cho trang bị độc quyền Tốc Chiến.
   - Gắn `iconUrl` chính hãng cho các trang bị trong `public/data/dictionary.json`.
   - Sinh vector màu chuẩn hóa `rgb8x8` (192 giá trị, cắt 82% vùng lõi hình vuông để né viền ô).
2. **Định vị 5 hàng × 6 ô đồ địch không cần căn khung:**
   - Cung cấp tọa độ hình vuông 6 ô cho `ipad_landscape`, `wide_16_9`, `phone_tall`.
   - Hỗ trợ bám trục dọc theo tọa độ dòng tên tướng địch từ OCR cục bộ để chịu được sai lệch viền màn hình.
   - Nhận diện & bỏ qua chính xác các ô trống tối màu (độ sáng thấp & độ tương phản màu thấp).
3. **So khớp xác định (Deterministic — 0% AI):**
   - So khớp vector `rgb8x8` kết hợp độ tương phản màu (bù lệch sáng/tối do độ sáng màn hình chụp) và ưu tiên miền hợp lý: ô số 6 (`slotIndex === 5`) ưu tiên nhóm `boots`/`enchant`, các ô `0..4` ưu tiên `completed`/`component`.
   - Ngưỡng tin cậy rõ ràng: dưới ngưỡng coi là không xác định, tránh đoán bừa.
4. **Kết nối trực tiếp Counter & Telemetry:**
   - Tự suy ra `enemyItemIds` (khớp từ điển Counter) + `inferredEnemyItemThreats` (kể cả từ giày/mảnh trang bị như Giày Thép Gai, Giày Thủy Ngân, Gươm Đồ Tể, Giáp Gai nhỏ…).
   - Hiển thị ngay đồ địch từng hàng kèm icon thật + cho phép bấm `×` bỏ món nhầm trong 1 chạm.
   - Tự động gửi `enemyItemIds` về bảng `match_telemetry_events` trên Supabase để Antigravity cải thiện độ chuẩn.

## 3. Ràng buộc bất biến
- 0% AI, 0% API Key, 100% Tiếng Việt.
- Không sửa bất kỳ tệp test đã khóa nào từ Đợt 1–3 (`tests/01..11` và `tests/fixtures.ts`).
- `tests/15-item-scanner.test.ts` được khóa bằng SHA-256 trước khi lập trình.
