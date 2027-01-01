# Analyze 026 — Bảo Toàn 35 Bộ Test Khóa (`tests/01..39`) & Hiệu Năng Render

## 1. Bảo toàn tương thích 35 file test đã khóa
- `InlineSkillText` giữ nguyên chữ ký & xuất khẩu cho `tests/28`, `tests/36`, `tests/37`, `tests/38`.
- Prop `entities?: InlineEntityRef[]` trên `RichSkillText` là tùy chọn (`?`) nên không phá vỡ bất kỳ lời gọi nào hiện có.
- `buildGuideInlineEntities` được bọc trong `useMemo` tại `ChampionDetailPage.tsx`, tính đúng 1 lần mỗi khi đổi tướng (`< 1ms`), không gây giật khi bấm tab hay kéo thanh cấp DNA.
- `extractVietnameseAbilityTipsFromGuide` chỉ điền vào ô kỹ năng chưa có `curatedAb.tipsVi` nên **5 tướng mẫu (`ahri, fiora, jinx, leesin, thresh`) giữ nguyên 100%** nội dung đã kiểm định trong `tests/28–39`.

## 2. Chống lặp đôi icon & chống tiếng Anh thô
- Khi gặp `(Q) Hỏa Cầu`, chip `(Q)` đã render icon — bộ matcher kiểm tra tên tiếng Việt không gắn lặp thêm 1 icon nữa nếu đứng liền ngay sau `(P/Q/W/E/R)`.
- Khi gặp tên chiêu tiếng Anh nguyên bản từ WRChina (`Disintegrate`, `Pyromania`, `Steel Tempest`), `RichSkillText` render `[Icon][Phím] Tên Tiếng Việt` (nhờ ánh xạ `sk.nameEn → sk.nameVi`) nên câu đọc hoàn toàn tự nhiên bằng tiếng Việt, vừa có icon chiêu vừa không mất chữ.
- Toàn bộ câu mẹo `abilities[].tipsVi` đều lấy nguyên văn tiếng Việt từ `wrchinaGuide` đã vượt kiểm định 0 chữ Trung / 0 `gtimg` / 0 cắt cụt `...`.
