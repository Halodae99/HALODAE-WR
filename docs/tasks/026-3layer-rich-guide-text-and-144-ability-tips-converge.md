# Converge Report 026 — Chuẩn 3 Lớp Inline (Trang Bị · Kỹ Năng · Hiệu Ứng) Khắp 8 Vùng & Phủ `MẸO VỀ KỸ NĂNG` 144 Tướng

**Spec:** [026-3layer-rich-guide-text-and-144-ability-tips.md](../specs/026-3layer-rich-guide-text-and-144-ability-tips.md)
**Plan:** [026-3layer-rich-guide-text-and-144-ability-tips.md](../plans/026-3layer-rich-guide-text-and-144-ability-tips.md)
**Checklist:** [026-3layer-rich-guide-text-and-144-ability-tips.md](../checklists/026-3layer-rich-guide-text-and-144-ability-tips.md)
**Test Lock:** `tests/40-3layer-rich-guide-text-and-144-ability-tips.test.ts` (SHA-256 `B1237BD9C53172E11D48EEB4FFE892003D86B346A451B39BC2E0583F3FB37252` — **MATCH**)

---

## 1. Đối chiếu Requirement → Implementation → Verification

| ID | Yêu cầu (Checklist 026) | Triển khai thực tế | Kết quả Verify |
|---|---|---|---|
| **C26.1** | Bộ hiển thị 3 lớp hợp nhất (*Trang bị/Ngọc/Phép* + *Kỹ năng/Recast `Q3`/`R1`/`AA`/`eAA` + giữ tên Việt khi gặp tên Anh* + *đủ Hiệu ứng CC/Chỉ số*). | Tạo `src/shared/guide-entities.ts` (`buildGuideInlineEntities` tổng hợp đồ, `Giày Thường`, ngọc tô màu theo nhánh, phép bổ trợ & bí danh `Flash`/`Ignite`/`Zhonya`) và nâng cấp `RichSkillText` tại `src/shared/InlineSkillText.tsx` đủ cả 3 lớp không đè DOM. | PASS (`tests/40` C26.1) |
| **C26.2** | Phủ 3 lớp `RichSkillText` + `guideEntities` lên đủ 8 vùng hướng dẫn trên mọi tướng. | Cập nhật `ChampionDetailPage.tsx` (Hero xem nhanh + Tab Lịch Sử Bản Vá), `ChampionWrMetaBuildSection.tsx` (Chi tiết Trang Bị/Ngọc + Thông số + Mô tả 5 Kỹ năng + Mẹo Kỹ năng) và `ChampionGameplayGuideSection.tsx` (Tab Combo + Mẹo Chơi + Điểm Mạnh/Điểm Yếu). | PASS (`tests/40` C26.2) |
| **C26.3** | Phủ `MẸO VỀ KỸ NĂNG` (`abilities[].tipsVi`) tiếng Việt thật trên đủ 144/144 tướng (>= 650/720 ô kỹ năng), 0 tiếng Anh thô, 0 chữ Trung, 0 `game.gtimg.cn`. | Bổ sung `extractVietnameseAbilityTipsFromGuide()` trong `scripts/sync/adapters/wrmeta-detail-adapter.ts` và cập nhật cục bộ 139 tướng còn lại (giữ nguyên 100% 5 tướng mẫu curated): đạt **144/144 tướng · 703/720 ô kỹ năng (`97.6%`)**. | PASS (`tests/40` C26.3) |

---

## 2. Kết quả Kiểm định Tổng thể

- **TypeScript (`tsc --noEmit`):** 0 lỗi.
- **Vitest (`npx vitest run --fileParallelism=false --pool=forks`):** **40/40 suites · 161/161 tests PASS** (`11.21s`).
- **Production + PWA Build (`npm run build`):** GREEN trong `4.26s`.
- **Bảo vệ Test Lock:** Toàn bộ **36/36 file test đã khóa (`tests/01..40`)** nguyên vẹn 100%, `git diff --stat tests/` rỗng.
- **Skill `/wr`:** Đã đổi tên sang **`wr`** đồng bộ 3 nơi (`.gemini`, `.agents`, `.claude`) + cập nhật Dashboard `index.html`.
