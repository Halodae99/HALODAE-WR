# Plan 026 — Chuẩn 3 Lớp Inline (Trang Bị · Kỹ Năng · Hiệu Ứng) & Phủ `MẸO VỀ KỸ NĂNG` 144 Tướng

**Spec:** [026-3layer-rich-guide-text-and-144-ability-tips.md](../specs/026-3layer-rich-guide-text-and-144-ability-tips.md)
**Checklist:** [026-3layer-rich-guide-text-and-144-ability-tips.md](../checklists/026-3layer-rich-guide-text-and-144-ability-tips.md)

---

## 1. Phạm vi Chỉnh sửa

### Phần A — Bộ hiển thị 3 lớp hợp nhất & phủ 8 khu vực UI (`src/`)
1. **Tạo `src/shared/guide-entities.ts`:**
   - Export `buildGuideInlineEntities(detail, itemMap, runeMap, spellMap): InlineEntityRef[]` tổng hợp đầy đủ không trùng lặp mọi trang bị (cả `dictionary.items` + đồ trong `detail.wrmeta` + `Giày Thường`), mọi ngọc (kèm màu động từ `getRuneVisualTheme`), và mọi phép bổ trợ (`Tốc Biến`, `Thiêu Đốt`, `Lá Chắn`, `Hồi Máu`, `Kiệt Sức`, `Tốc Hành`, `Thanh Tẩy`, `Trừng Phạt`, kèm bí danh `Flash`, `Ignite`, `Zhonya`).
2. **Nâng cấp `src/shared/InlineSkillText.tsx`:**
   - Bổ sung prop tùy chọn `entities?: InlineEntityRef[]` cho `RichSkillText`.
   - Mở rộng bộ nhận diện kỹ năng hỗ trợ: `(Q1-3/W1-3/E1-3/R1-3)`, tên chiêu tiếng Anh → `[Icon][Key] Tên Tiếng Việt`, tên chiêu tiếng Việt → `[Icon][Key] Tên Tiếng Việt` (không lặp icon nếu đã có `(Key)` đứng trước), `(eAA)`/`eAA` → icon kiếm phát sáng `eaa.webp`, `(AA)`/`AA` → icon kiếm thường `aa.png`.
   - Chạy nhận diện `entities` (Trang bị / Giày / Ngọc / Phép) trên các đoạn văn bản xen kẽ trước khi tô màu chỉ số & hiệu ứng, đảm bảo không lồng ghép vỡ DOM.
   - Mở rộng `RICH_STAT_REGEX` & `classifyStatToken` phủ đủ **toàn bộ hiệu ứng chiến đấu & CC** (*choáng, mê hoặc, trói, hất tung, đẩy lùi, kéo, làm chậm, câm lặng, khiêu khích, hoảng sợ, áp chế, mù, bất tử, không thể bị chọn, miễn nhiễm khống chế, lá chắn, vết thương sâu, giảm hồi máu, tàng hình, xuyên giáp, xuyên kháng phép, hút máu, điểm hồi kỹ năng, hồi chiêu, tốc chạy, mana, thiêu đốt, chảy máu, kết liễu*).
3. **Cập nhật 3 component trang hướng dẫn tướng:**
   - `src/features/champion-guide/ChampionDetailPage.tsx`: dựng `guideEntities` một lần qua `useMemo`, truyền xuống `ChampionWrMetaBuildSection` & `ChampionGameplayGuideSection`, và chuyển **Hộp xem nhanh kỹ năng tại Hero** + **Tab Lịch Sử Bản Vá** sang `RichSkillText` 3 lớp.
   - `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`: nhận `guideEntities`, dùng `RichSkillText` 3 lớp cho **Chi tiết Trang Bị (`passiveVi`, `tipsVi`)**, **Chi tiết Ngọc (`shortDescVi`, `detailDescVi`, `tipsVi`)**, **Thanh Thông Số (`wrStatsLineVi`)**, **Mô Tả 5 Kỹ Năng (`descriptionVi`)** và **Mẹo Về Kỹ Năng (`tipsVi`)**.
   - `src/features/champion-guide/ChampionGameplayGuideSection.tsx`: nhận `guideEntities`, truyền `entities={guideEntities}` vào `RichSkillText` cho **Combo (`introVi`, `detailVi`)**, **Mẹo Chơi (`tipsSections`)** và **Điểm Mạnh / Điểm Yếu (`strengthsVi`, `weaknessesVi`)**.

### Phần B — Phủ `MẸO VỀ KỸ NĂNG` 144/144 tướng (`scripts/sync/` + `public/data/champions/*.json`)
4. **Cập nhật `scripts/sync/adapters/wrmeta-detail-adapter.ts`:**
   - Export hàm thuần `extractVietnameseAbilityTipsFromGuide(abilities, wrchinaGuide)` gắn các câu mẹo tiếng Việt thật từ `wrchinaGuide` vào từng kỹ năng `P/Q/W/E/R` (chỉ áp dụng khi chưa có `curatedAb.tipsVi`).
   - Gọi ngay trong `parseWrMetaChampionPageHtml` cho các lượt đồng bộ tương lai.
5. **Chạy cập nhật cục bộ (`< 1 giây`) trên 139 tệp `public/data/champions/<id>.json`:**
   - Giữ nguyên 100% 5 tướng mẫu curated (`ahri, fiora, jinx, leesin, thresh`); bổ sung `abilities[].tipsVi` tiếng Việt thật cho đủ **144/144 tướng**.

---

## 2. Bộ Test Khóa (`tests/40-3layer-rich-guide-text-and-144-ability-tips.test.ts`)
Kiểm định 4 nhóm `C26.1 – C26.4`:
- `C26.1`: `buildGuideInlineEntities` & `RichSkillText` hỗ trợ đủ 3 lớp (Trang bị/Ngọc/Phép, Kỹ năng + Recast `Q3`/`R1` + `AA`/`eAA` + đổi tên Anh→Việt, Đầy đủ hiệu ứng CC/Buff/Chỉ số).
- `C26.2`: Toàn bộ 8 khu vực hướng dẫn trên `ChampionDetailPage`, `ChampionWrMetaBuildSection`, `ChampionGameplayGuideSection` đều dùng `RichSkillText` với `entities`.
- `C26.3`: **144/144 tướng** có mục `MẸO VỀ KỸ NĂNG` (`abilities[].tipsVi`), tổng độ phủ >= 90% trên 720 ô kỹ năng, 0 câu tiếng Anh thô, 0 chữ Trung, 0 `game.gtimg.cn`, bảo toàn nguyên 5 tướng mẫu.
- `C26.4`: 40/40 bộ test PASS, 36/36 test lock nguyên vẹn, PWA build xanh, live deploy HTTP 200.
