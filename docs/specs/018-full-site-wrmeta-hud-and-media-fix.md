# SPEC 018 — Lột Xác 100% Toàn Bộ Trang Web Sang WR-Meta Tactical Dark HUD, Tinh Chỉnh Cuối Trang Ahri & Sửa Sạch Ảnh Trống 144 Tướng

**Ngày lập:** 2026-12-31  
**Trạng thái:** Đã chốt A1 + A2 + A3 từ chủ sở hữu (AAA)  
**Hiến pháp áp dụng:** `docs/constitution.md` — Quy trình 9 bước SDD, 0% gọi AI API, 0 chuỗi `"0% AI"`, 100% Tiếng Việt (0 chữ Trung), không bịa dữ liệu, không sửa 27 tệp test đã khóa.

---

## 1. Mục tiêu cốt lõi
Biến **toàn bộ 100% trang web HALODAE WR** (không chỉ riêng trang chi tiết tướng) thành một hệ sinh thái giao diện **WR-Meta Tactical Dark HUD** thống nhất, sắc nét và không còn bất kỳ ô ảnh trống đen nào:

1. **Global Shell chuẩn `wr-meta.com` (`Layout.tsx` + `App.tsx`):**
   - Sidebar dọc cố định bên trái (`228px` trên desktop `lg+`, thu gọn mượt trên mobile) nền `#0c0f10` với **đường ray dọc neon xanh `#1cfb8c` → `#34f5a1` phát sáng** chạy dọc rìa phải.
   - Top Utility Bar mảnh (`56px`): Breadcrumb động theo trang hiện tại (`HALODAE WR / ...`), ô tìm kiếm nhanh toàn cục, nút Góp ý & Đồng bộ.
   - Sửa route `/#/trong-tran` bị trắng trang (map thẳng vào `MatchAssistantPage` + fallback an toàn).
2. **Tinh chỉnh dứt điểm 5 điểm còn lệch trên trang Ahri (`ChampionDetailPage.tsx` & `ChampionWrMetaBuildSection.tsx`):**
   - Splash Art nền Hero sáng rõ, hiện chi tiết tướng mượt mà hơn.
   - Tiêu đề Hero gọn **1 dòng duy nhất** ở 1280px (tên tướng `#1cfb8c` + `— Hướng Dẫn Lên Đồ` trắng).
   - Huy hiệu Hạng `Tier` dạng **lục giác (hexagon)** phát sáng + bảng 6 chỉ số meta bán trong suốt đè trực tiếp lên nền Splash Art.
   - Thanh 8 tab ngang có đường line tiến trình neon `#1cfb8c` phát sáng chạy mảnh bên dưới.
   - Căn đỉnh (`items-start`) + khóa chiều cao hộp icon cho hàng Build 4 nhóm để nhãn 2 dòng (`Giày Năng / Lượng`) thẳng hàng tuyệt đối.
3. **Sửa sạch lỗi trống ảnh đen (`game.gtimg.cn` ORB block) trên toàn bộ trang web:**
   - Thay thế 100% `avatarUrl` của **144/144 tướng** và `iconUrl` của **62/62 trang bị** trong `public/data/dictionary.json` sang nguồn tải mượt không bị chặn ORB (`wr-meta.com/uploads/` + dự phòng Riot Data Dragon `16.24.1`).
   - Thay thế 100% ảnh `game.gtimg.cn` cho **toàn bộ trang bị Xếp Hạng, 11/11 Phép bổ trợ, và tối đa hóa 55/55 Ngọc** trong `public/data/game-encyclopedia.json` (tích hợp bền vững vào `scripts/sync/` để đồng bộ hàng ngày không bao giờ quay lại `game.gtimg.cn`).
   - Giữ nguyên `item-fingerprints.json` và `visual-fingerprints.json` để máy quét ảnh trong trận không suy giảm độ chính xác.
4. **Chuyển đổi 100% các trang & panel còn lại sang WR-Meta Tactical Dark HUD:**
   - Toàn bộ trang `/` (`/trong-tran` — Vào Trận, Quét Ảnh, Bảng Điểm & Biểu Đồ, Giả Lập 3D/2D, Modal Góp Ý), `/meta`, `/tuong`, `/tuong/:id`, `/bach-khoa`, `/random`, `/dong-bo`.
   - Loại bỏ hoàn toàn màu nền xanh-tím navy cũ (`bg-slate-900`, `bg-slate-950`, `bg-indigo-600`) và thẻ bo tròn bong bóng (`rounded-2xl`, `rounded-3xl`), thay bằng hệ token `--wrm2-*` (`#0c0f10`, `#0e1214`, `#12181b`, `#263036`, `#1cfb8c`, `.wrm2-grid-header`, góc sắc nét `rounded` / `rounded-md`).

## 2. Ràng buộc bất biến
- **KHÔNG SỬA** bất kỳ tệp nào trong 27 tệp test đã khóa (`tests/01..31`).
- Bảo toàn 100% tính năng hiện có (Cấm/Chọn, Quét Ảnh không cần căn khung, Bảng điểm 5 trục, Giả lập 3D/2D & Quét tự động < 200ms, Bách khoa Xếp hạng/ARAM, Random, Đồng bộ, Góp ý sau trận).
- Bảo toàn chuỗi `#0a0e13` và `#34f5a1` trong `Layout.tsx` & `ChampionCatalogPage.tsx` (tương thích `tests/30`).
- `0` ký tự tiếng Trung (`\u4E00-\u9FFF`), `0` chuỗi `"0% AI"` trong `src/**/*.tsx`.
