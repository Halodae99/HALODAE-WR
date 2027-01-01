# Tasks 026 — Chuẩn 3 Lớp Inline (Trang Bị · Kỹ Năng · Hiệu Ứng) & Phủ `MẸO VỀ KỸ NĂNG` 144 Tướng

| ID | Nhiệm vụ | Tệp đích | Checklist |
|---|---|---|---|
| **T26.1** | Tạo `buildGuideInlineEntities()` tập hợp toàn bộ trang bị, `Giày Thường`, ngọc (màu theo nhánh), phép bổ trợ (gồm bí danh `Flash`, `Ignite`, `Zhonya`) | `src/shared/guide-entities.ts` | C26.1 |
| **T26.2** | Nâng cấp `RichSkillText` hỗ trợ `entities`, recast `(Q1-3/W1-3/E1-3/R1-3)`, `AA` (`aa.png`), `eAA` (`eaa.webp`), giữ tên Việt khi gặp tên chiêu tiếng Anh (`Disintegrate` → `[Icon][Q] Hỏa Cầu`), tên chiêu tiếng Việt, và đủ bộ hiệu ứng CC/Buff/Chỉ số | `src/shared/InlineSkillText.tsx` | C26.1 |
| **T26.3** | Phủ `RichSkillText` + `guideEntities` lên đủ 8 vùng hướng dẫn (Hero xem nhanh, Chi tiết Trang Bị & Ngọc, Thanh Thông Số, Mô tả 5 Kỹ năng, Mẹo Kỹ năng, Tab Bản Vá, Tab Combo, Tab Mẹo Chơi & Mạnh/Yếu) | `src/features/champion-guide/ChampionDetailPage.tsx`, `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`, `src/features/champion-guide/ChampionGameplayGuideSection.tsx` | C26.2 |
| **T26.4** | Thêm `extractVietnameseAbilityTipsFromGuide()` vào `wrmeta-detail-adapter.ts` và chạy phủ `abilities[].tipsVi` tiếng Việt thật cho toàn bộ 139 tướng còn lại (giữ nguyên 5 tướng mẫu curated) | `scripts/sync/adapters/wrmeta-detail-adapter.ts`, `public/data/champions/*.json` | C26.3 |
| **T26.5** | Chạy `tsc`, 40/40 bộ test Vitest, `npm run build`, SHA-256 lock check, viết Converge 026, push `main` và xác nhận GitHub Actions `success` + live `build-version.json` HTTP 200 | `docs/tasks/026-...-converge.md` | C26.4 |
