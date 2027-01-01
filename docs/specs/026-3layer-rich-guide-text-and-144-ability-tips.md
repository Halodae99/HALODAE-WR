# Spec 026 — Chuẩn 3 Lớp Inline (Trang Bị · Kỹ Năng · Hiệu Ứng) Khắp 8 Vùng Hướng Dẫn & Phủ `MẸO VỀ KỸ NĂNG` 144/144 Tướng

**Mã Spec:** `026`
**Trạng thái:** Chờ duyệt Gate 1 (Spec + Plan + Checklist)
**Tuân thủ:** `docs/constitution.md` (SDD 9 bước, 0% AI, 0 chuỗi `"0% AI"`, 0 chữ Trung, 0 `game.gtimg.cn`, bảo toàn 35/35 test lock `tests/01..39`) và Skill `wrmeta-champion-guide-parity`.

---

## 1. Bối cảnh & 4 Thiếu sót thực tế cần xử lý dứt điểm

1. **Thiếu icon Trang Bị / Ngọc / Phép Bổ Trợ trong văn bản hướng dẫn:** Mới chỉ 3 đoạn intro ở Tab 1 dùng `InlineEntityText`; toàn bộ Tab Combo, Mẹo Chơi, Mạnh & Yếu, Kỹ Năng và Bản Vá chưa gắn icon cho trang bị/ngọc/phép nhắc trong câu (như *Đồng Hồ Cát Zhonya*, *Vô Cực Kiếm*, *Tốc Biến*, *Thiêu Đốt*, *Sốc Điện*, *Giày Thường*...).
2. **Thiếu nhận diện Recast (`Q3`/`R1`), `AA`/`eAA`, tên chiêu tiếng Việt & mất tên Việt khi thay tên Anh:**
   - `RichSkillText` hiện chỉ khớp `(P/Q/W/E/R)` đơn lẻ nên `(Q3)` của Yasuo hay `(R1)/(R2)/(R3)` của Ahri không hiện icon.
   - Chưa gắn icon kiếm thường `aa.png` cho `AA` và icon kiếm phát sáng `eaa.webp` cho `eAA` trong văn bản.
   - Khi văn bản WRChina chứa tên kỹ năng tiếng Anh (`Disintegrate`, `Pyromania`, `Steel Tempest`, `Last Breath`), `RichSkillText` thay thành `[Icon][Q]` làm mất tên chiêu thay vì hiển thị rõ **`[Icon][Q] Hỏa Cầu`**.
3. **Thiếu nhiều từ khóa Hiệu Ứng & còn 3 vùng hiển thị chữ trắng trơn:**
   - Thiếu từ khóa hiệu ứng chiến đấu/CC (*câm lặng, khiêu khích, hoảng sợ, áp chế, mù, bất tử, không thể bị chọn, miễn nhiễm khống chế, vết thương sâu, giảm hồi máu, tàng hình, ngụy trang, xuyên giáp, xuyên kháng phép, hút máu, điểm hồi kỹ năng, hồi chiêu, tốc chạy, mana, đẩy lùi, kéo, thiêu đốt, chảy máu, kết liễu*).
   - 3 vùng đang hiển thị văn bản trơn chưa qua `RichSkillText`: **Hộp xem nhanh kỹ năng tại Hero**, **Tab Lịch Sử Bản Vá**, và **Chi tiết Trang Bị / Ngọc**.
4. **139 tướng mới chưa có mục `MẸO VỀ KỸ NĂNG` (`abilities[].tipsVi`):**
   - Mới chỉ 5 tướng mẫu (`Ahri, Fiora, Jinx, Lee Sin, Thresh`) có `tipsVi`. Qua khảo sát thực tế trên kho dữ liệu thật hiện có (`wrchinaGuide`), **144/144 tướng (674/720 ô kỹ năng = 93.6%)** đã có sẵn câu mẹo tiếng Việt thật nhắc trực tiếp từng kỹ năng.

---

## 2. Yêu cầu Chức năng

- **FR26.1 — Nâng cấp `RichSkillText` thành bộ hiển thị 3 lớp hợp nhất (`src/shared/InlineSkillText.tsx`):**
  - Nhận thêm prop tùy chọn `entities?: InlineEntityRef[]` (tương thích ngược 100%).
  - **Lớp 1 (Kỹ năng + Recast + AA/eAA):** Khớp `(P/Q/W/E/R)`, `(Q1-3/W1-3/E1-3/R1-3)`, tên chiêu tiếng Anh (chuyển thành **`[Icon][Key] Tên Tiếng Việt`** — 0 lộ tên Anh & không mất chữ), tên chiêu tiếng Việt (tự gắn `[Icon][Key]` khi chưa đứng cạnh chip phím), `(eAA)`/`eAA` (gắn `https://wr-meta.com/uploads/eaa.webp` + màu `#60f0ff`), và `(AA)`/`AA` (gắn `https://wr-meta.com/uploads/aa.png`).
  - **Lớp 2 (Trang bị · Giày · Ngọc · Phép bổ trợ):** Khớp tên trang bị, giày (`Giày Thường`, Giày T3), ngọc (tô màu theo nhánh), phép bổ trợ (`Tốc Biến`, `Thiêu Đốt`, `Lá Chắn`, `Hồi Máu`, `Kiệt Sức`, `Tốc Hành`, `Thanh Tẩy`, `Trừng Phạt`) cùng biến thể ngắn phổ biến (`Flash`, `Ignite`, `Zhonya`) → gắn icon `16×16` + tên nổi bật ngay trong câu.
  - **Lớp 3 (Đầy đủ Chỉ số & Hiệu ứng chiến đấu):** Tô màu + gắn đủ 13 icon chỉ số `.webp` gốc WR-Meta (`SMPT, SMCK, Máu/Hồi máu, Giáp, Kháng Phép, Năng Lượng/Mana, Tốc Đánh, Tốc Chạy, Chí Mạng, /cấp, Hồi chiêu`) và tô màu nổi bật toàn bộ hiệu ứng CC/Buff/Debuff (*choáng, mê hoặc, trói, hất tung, đẩy lùi, kéo, làm chậm, câm lặng, khiêu khích, hoảng sợ, áp chế, mù, bất tử, không thể bị chọn, miễn nhiễm khống chế, lá chắn, vết thương sâu, giảm hồi máu, tàng hình, xuyên giáp, xuyên kháng phép, hút máu, thiêu đốt, chảy máu, kết liễu*).

- **FR26.2 — Phủ `RichSkillText` 3 lớp lên đủ 8 khu vực hướng dẫn trên mọi tướng:**
  1. Hộp xem nhanh kỹ năng tại Hero (`ChampionDetailPage.tsx`).
  2. Tab 1 Build — Chi tiết Trang Bị (`passiveVi`, `tipsVi`) & Chi tiết Ngọc (`shortDescVi`, `detailDescVi`, `tipsVi`) (`ChampionWrMetaBuildSection.tsx`).
  3. Tab 2 DNA — Thanh thông số kỹ năng (`wrStatsLineVi`).
  4. Tab 2 DNA — Mô tả 5 kỹ năng (`descriptionVi`).
  5. Tab 2 DNA — Mẹo về kỹ năng (`tipsVi`).
  6. Tab 3 Bản Vá — Tiêu đề mục & từng dòng thay đổi (`headingVi`, `linesVi`) (`ChampionDetailPage.tsx`).
  7. Tab 6 Combo — Mô tả & hướng dẫn combo (`introVi`, `detailVi`) (`ChampionGameplayGuideSection.tsx`).
  8. Tab 7 Mẹo Chơi & Tab 8 Điểm Mạnh/Điểm Yếu (`tipsSections`, `strengthsVi`, `weaknessesVi`) (`ChampionGameplayGuideSection.tsx`).

- **FR26.3 — Phủ `MẸO VỀ KỸ NĂNG` (`abilities[].tipsVi`) 100% tiếng Việt thật cho toàn bộ 144/144 tướng:**
  - Giữ nguyên 100% `tipsVi` curated trên 5 tướng mẫu (`ahri, fiora, jinx, leesin, thresh`).
  - Với 139 tướng còn lại: thêm hàm `extractVietnameseAbilityTipsFromGuide()` trong `scripts/sync/adapters/wrmeta-detail-adapter.ts` trích các câu mẹo thực chiến tiếng Việt nguyên văn từ `wrchinaGuide` gắn đúng kỹ năng (`nameEn`, `nameVi`, `(P/Q/W/E/R)`, `Nội tại`, `Chiêu cuối`, `chiêu 1/2/3`) — **0 bịa đặt, 0 tiếng Anh thô**, phủ **144/144 tướng** (đạt >= 90% tổng 720 ô kỹ năng).
