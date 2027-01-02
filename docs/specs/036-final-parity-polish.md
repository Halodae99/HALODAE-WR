# Spec 036 — Vòng 3: Đóng Sạch 5 Kẽ Hở Cuối Toàn Site (100% Parity Polish)

## Mục tiêu
Xử lý triệt để 5 lỗi thẩm mỹ & dữ liệu cuối cùng phát hiện ở Vòng 3 kiểm tra toàn site live:

1. **C36.1 — Huy hiệu `SP.svg` (`Bậc S+`) vẽ sẵn dấu `+` ngay trong SVG gốc:**
   - Thêm nét vẽ `+` sắc nét vào `public/assets/tiers/SP.svg` để mọi nơi sử dụng `SP.svg` (`#/meta`, `#/ranked-tools/*`, `#/tuong/:id`) đều phân biệt rõ `S+` với `S`.
2. **C36.2 — `Build Cộng Đồng` đủ 6 món trang bị & Breadcrumb chuẩn:**
   - `CommunityPage.tsx` ghép đủ 6 trang bị hợp lệ (`coreItemIds + bootId + enchantId + situationalItemIds`).
   - `Layout.tsx` hiển thị breadcrumb đúng `CỘNG ĐỒNG / BUILD CỘNG ĐỒNG` và `CỘNG ĐỒNG / KHẮC CHẾ CỘNG ĐỒNG`.
3. **C36.3 — `ChampPortrait` có `onError` fallback + chuẩn hóa chiều cao `<select>`:**
   - `RankedShared.tsx`: `ChampPortrait` tự chuyển về avatar local/fallback khi ảnh ngoài `wr-meta.com` lỗi tải; đồng bộ chiều cao `<select>` gọn gàng.
4. **C36.4 — Dọn sạch cụm tiếng Anh sót trong `patchChanges` của 144 tướng:**
   - Việt hóa nốt `Passive`, `Active`, `Magic Resist`, `to monsters`, `Jump speed increased`, `dodges abilities with on-hit effects`, v.v.
