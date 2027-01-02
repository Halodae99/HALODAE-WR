# Spec 035 — Bách Khoa 100% Ngọc & TIPS Trang Bị + Cộng Đồng WR-Meta + Sửa Lỗi Live Vòng 2

## Mục tiêu
Đóng toàn bộ danh sách thiếu sót từ Vòng 1 & Vòng 2 soi trực tiếp WR-Meta PRO:

1. **C35.1 — Bách Khoa 100% 55/55 Ngọc & TIPS Trang Bị + UX WR-Meta:**
   - `public/data/game-encyclopedia.json`: 100% 55/55 Ngọc có `wrmetaFormulaVi` (hoặc thông số hồi chiêu/hiệu ứng rõ ràng) và >= 200/250 Trang bị có `wrmetaTipsVi` (`Mẹo sử dụng trang bị`), 0 chữ Trung, 0 tiếng Anh thô.
   - `EncyclopediaPage.tsx`: Đóng modal bằng phím `Escape`, hiển thị khối `MẸO SỬ DỤNG TRANG BỊ` trong modal trang bị, và hiển thị Tab Ngọc dạng lưới icon gọn theo 5 nhánh chuẩn `wr-meta.com/items/` bấm mở modal chi tiết Ngọc.
2. **C35.2 — 2 Trang Cộng Đồng Chuẩn WR-Meta PRO (`CommunityPage.tsx`):**
   - `#/cong-dong/builds` (`Build Cộng Đồng`): lọc 144 tướng theo 6 hệ vai trò, sắp xếp (`Mới nhất / Đánh giá cao / Nhiều lượt xem`), thẻ build 6 món + ngọc + phép + vote `▲/▼` + tạo build mới lưu local.
   - `#/cong-dong/khac-che` (`Khắc Chế Cộng Đồng`): chọn tướng theo 5 đường hiển thị 2 cột song song `ĐỐI ĐẦU (VS OPPONENTS)` (4 mức `CỰC KHÓ / LỚN / CÂN BẰNG / NHẸ`) và `CỘNG HƯỞNG (WITH TEAMMATES)` (4 mức `LÝ TƯỞNG / MẠNH / ỔN / THẤP`) kèm thanh vote `%` tương tác.
   - Gắn mục `CỘNG ĐỒNG` vào Sidebar (`Layout.tsx`) và định tuyến trong `App.tsx`.
3. **C35.3 — Sửa Sạch Lỗi Live Vòng 1/2:**
   - `TierHexOutlineSvg` (`WrMetaIcons.tsx`): Huy hiệu `S+` hiển thị rõ dấu `+` phân biệt với `S`.
   - `ChampionDetailPage.tsx`: Thu gọn thanh toolbar 1 hàng gọn gàng (`h-10` cho dropdown rank & nút) không rớt dòng.
   - `MetaShiftView` (`RankedDataViews.tsx`): Đảm bảo bấm vào bất kỳ dòng tướng nào đều mở hộp chi tiết biến động `WR / PR / BR / Bậc Trước → Sau`.
   - `MatchupPredictionView` (`RankedInteractiveViews.tsx`): Đồng bộ điểm `0–100` + gắn nhãn đường trên từng ô tướng đã chọn.
