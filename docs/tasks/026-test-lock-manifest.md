# Test Lock Manifest — Spec 026

- **Ngày khóa:** 2027-01-01
- **Tệp test khóa:** `tests/40-3layer-rich-guide-text-and-144-ability-tips.test.ts`
- **SHA-256:** `B1237BD9C53172E11D48EEB4FFE892003D86B346A451B39BC2E0583F3FB37252`
- **Trạng thái TDD RED (trước khi implement):** **3/3 FAILED** (`exit code 1`, 117ms)
  - `C26.1` FAILED: Chưa có `src/shared/guide-entities.ts` (`buildGuideInlineEntities`) và `RichSkillText` chưa có 3 lớp (`entities`, `Q3`/`R1`, `AA`/`eAA`, hiệu ứng đầy đủ).
  - `C26.2` FAILED: `ChampionDetailPage`, `ChampionWrMetaBuildSection`, `ChampionGameplayGuideSection` chưa phủ `RichSkillText` + `guideEntities` lên đủ 8 vùng hướng dẫn.
  - `C26.3` FAILED: Hiện mới có `5/144` tướng có `MẸO VỀ KỸ NĂNG` (`abilities[].tipsVi`).
- **Cam kết khóa bất biến:** Tuyệt đối KHÔNG chỉnh sửa `tests/40-3layer-rich-guide-text-and-144-ability-tips.test.ts` cũng như 35 tệp test khóa trước đó (`tests/01..39`).
