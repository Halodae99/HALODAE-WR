# Checklist 026 — Chuẩn 3 Lớp Inline (Trang Bị · Kỹ Năng · Hiệu Ứng) & Phủ `MẸO VỀ KỸ NĂNG` 144 Tướng

| Mã | Hạng mục kiểm định | Tiêu chí PASS | Trạng thái |
|---|---|---|---|
| **C26.1** | Nâng cấp `RichSkillText` đủ 3 lớp (*Trang bị/Ngọc/Phép* + *Kỹ năng/Recast/AA/eAA + giữ tên Việt* + *đủ Hiệu ứng CC/Chỉ số*) | `src/shared/guide-entities.ts` export `buildGuideInlineEntities`; `InlineSkillText.tsx` hỗ trợ prop `entities`, recast `(Q1-3/W1-3/E1-3/R1-3)`, `AA` (`aa.png`), `eAA` (`eaa.webp`), hiển thị tên Việt kèm chip khi gặp tên chiêu tiếng Anh, và tô sáng đầy đủ nhóm hiệu ứng (*câm lặng, khiêu khích, hoảng sợ, áp chế, bất tử, vết thương sâu, tàng hình, xuyên giáp, xuyên kháng phép, hút máu, hồi chiêu...*). | `[ ]` |
| **C26.2** | Phủ 3 lớp `RichSkillText` lên đủ 8 vùng hướng dẫn | Hero xem nhanh kỹ năng, Chi tiết Trang Bị, Chi tiết Ngọc, Thanh Thông Số, Mô Tả 5 Kỹ Năng, Mẹo Về Kỹ Năng, Tab Lịch Sử Bản Vá, Tab Combo, Tab Mẹo Chơi & Tab Mạnh/Yếu đều dùng `RichSkillText` truyền đủ `skills` + `entities`. | `[ ]` |
| **C26.3** | Phủ `MẸO VỀ KỸ NĂNG` (`abilities[].tipsVi`) tiếng Việt thật trên 144/144 tướng | 144/144 tướng đều có ít nhất 1 kỹ năng có `tipsVi`, tổng số ô kỹ năng có `tipsVi` >= 650/720 (>= 90%), 0 tiếng Anh thô, 0 chữ Trung, 0 `game.gtimg.cn`, bảo toàn nguyên 5 tướng mẫu. | `[ ]` |
| **C26.4** | Kiểm định toàn hệ thống & Live Deploy | `tsc --noEmit` 0 lỗi, **40/40 bộ test Vitest PASS** (36/36 file test lock nguyên vẹn), `npm run build` xanh, GitHub Actions `conclusion=success`, live `build-version.json` HTTP 200. | `[ ]` |
