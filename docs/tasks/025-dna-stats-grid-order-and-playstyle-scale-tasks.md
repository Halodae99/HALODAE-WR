# Tasks 025 — Thứ Tự 2×5 DNA, Thang `33/66/100` & Dọn Sạch 5 Lỗi Việt Hóa 144 Tướng

| ID | Nhiệm vụ | Tệp đích | Checklist |
|---|---|---|---|
| **T25.1** | Tạo `sortDnaStatsForGrid()` & `playstyleRatingToPct100()` | `src/core/guide-engine/dna-stats-order.ts` | C25.1, C25.2 |
| **T25.2** | Tích hợp `sortDnaStatsForGrid` & `playstyleRatingToPct100` vào tab DNA (giữ nguyên Radar 5 vòng & 14 icon) | `src/features/champion-guide/ChampionWrMetaBuildSection.tsx` | C25.1, C25.2 |
| **T25.3** | Bổ sung 9 món (`Armored Advance`, `Chainlaced Crushers`, `Gunmetal Greaves`, `Crimson Lucidity`, `Armorcrusher Boots`, `Trinket: Control Ward`, `Trinket: Sweepieng Lens`, `Ignite`, `Abyssal Mask`) và 2 nhóm khắc chế (`HYBRID RESISTANCES`, `REVEAL ENEMIES`) vào từ điển tiếng Việt | `scripts/sync/translations/wrmeta-ahri-vi.ts`, `scripts/sync/adapters/wrmeta-detail-adapter.ts` | C25.3 |
| **T25.4** | Áp dụng `formatWrMetaDateVi()` cho `updatedDateVi`, thêm `normalizeCommunityBuildTitleVi()` và nâng cấp `translatePatchLineStatTermsVi()` trong adapter | `scripts/sync/adapters/wrmeta-detail-adapter.ts` | C25.3, C25.4 |
| **T25.5** | Chạy chuẩn hóa cục bộ trên toàn bộ 144 tệp `public/data/champions/<id>.json` (bảo toàn 100% curated 5 tướng mẫu) | `public/data/champions/*.json` | C25.3, C25.4 |
| **T25.6** | Chạy `tsc`, 39/39 bộ test Vitest, `npm run build`, SHA-256 lock check, viết Converge 025, push `main` và xác nhận GitHub Actions + live `build-version.json` HTTP 200 | `docs/tasks/025-...-converge.md` | C25.5 |
