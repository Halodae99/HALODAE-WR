# Converge Report 025 — Thứ Tự 2×5 Chỉ Số DNA, Thang `33/66/100` & Dọn Sạch 5 Lỗi Việt Hóa 144 Tướng

**Spec:** [025-dna-stats-grid-order-and-playstyle-scale.md](../specs/025-dna-stats-grid-order-and-playstyle-scale.md)
**Plan:** [025-dna-stats-grid-order-and-playstyle-scale.md](../plans/025-dna-stats-grid-order-and-playstyle-scale.md)
**Checklist:** [025-dna-stats-grid-order-and-playstyle-scale.md](../checklists/025-dna-stats-grid-order-and-playstyle-scale.md)
**Test Lock:** `tests/39-dna-stats-grid-order-and-playstyle-scale.test.ts` (SHA-256 `864F484E4D23F3164D00729C5FAA0F001FFBCB391C9B53423EC1BDDAF9A2EBC8` — **MATCH**)

---

## 1. Đối chiếu Requirement → Implementation → Verification

| ID | Yêu cầu (Checklist 025 — Phương án A) | Triển khai thực tế | Kết quả Verify |
|---|---|---|---|
| **C25.1** | Đúng thứ tự 2 cột × 5 hàng cho 10 Chỉ Số Cơ Bản DNA trên toàn bộ 144/144 tướng (`AD\|AS`, `HP\|HP REG`, `MANA\|MP REG`, `ARMOR\|MR`, `MS\|CRIT`; chỉ số thứ 11 ở cuối), giữ nguyên Radar 10 trục kim đồng hồ. | Tạo `src/core/guide-engine/dna-stats-order.ts` (`DNA_STAT_GRID_ORDER`, `sortDnaStatsForGrid()`) và gắn trực tiếp vào `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`. | PASS (`tests/39` C25.1) |
| **C25.2** | Thang điểm Hồ Sơ Lối Chơi (`Playstyle Profile`) chuẩn `0 / 33 / 66 / 100` (Annie Utility = `66/100`, không ra `67/100`). | Export `playstyleRatingToPct100()` trong `src/core/guide-engine/dna-stats-order.ts` và thay `Math.round((v / 3) * 100)` tại `ChampionWrMetaBuildSection.tsx`. | PASS (`tests/39` C25.2) |
| **C25.3** | Sạch 100% tiếng Việt trên đủ 144/144 tệp tướng: ngày cập nhật `DD/MM/YYYY` (`144 → 0`), 2 nhóm khắc chế (`HYBRID RESISTANCES`, `REVEAL ENEMIES` `18 → 0`), 2 món khắc chế (`Ignite`, `Abyssal Mask`), 7 Giày T3 & Phụ kiện thiếu mô tả (`51 → 0`), tiêu đề Build Cộng Đồng (`17 → 0`). | Cập nhật `wrmeta-ahri-vi.ts` + `wrmeta-detail-adapter.ts` (`formatWrMetaDateVi`, `normalizeCommunityBuildTitleVi`, `EXTRA_ITEM_VI_MAP`, `COUNTER_GROUP_VI`) và chuẩn hóa đồng bộ toàn bộ 144 tệp `public/data/champions/*.json` (`datesFixed=144`, `groupsFixed=18`, `itemsFixed=337`, `cbTitlesFixed=17`). | PASS (`tests/39` C25.3) |
| **C25.4** | Lịch sử Bản Vá trên 144/144 tướng sạch tag tiếng Anh (`[New]`, `[Newly Added]`, `[Adjustment]`, `[Removed]`) và các thuật ngữ chỉ số cơ bản đã Việt hóa (`859` dòng bản vá được nâng cấp). | Mở rộng `translatePatchLineStatTermsVi()` trong `scripts/sync/adapters/wrmeta-detail-adapter.ts` và áp dụng đồng loạt trên 144 tệp tướng (bảo toàn 100% bản curated 5 tướng mẫu). | PASS (`tests/39` C25.4) |

---

## 2. Kết quả Kiểm định Tổng thể

- **TypeScript (`tsc --noEmit`):** 0 lỗi.
- **Vitest (`npx vitest run --fileParallelism=false --pool=forks`):** **39/39 suites · 158/158 tests PASS** (`12.56s`).
- **Production + PWA Build (`npm run build`):** GREEN trong `3.63s`.
- **Bảo vệ Test Lock:** Toàn bộ **35/35 file test đã khóa (`tests/01..39`)** nguyên vẹn 100%, `git diff --stat tests/` rỗng.
- **Quy chuẩn dự án:** 0% AI API, 0 chuỗi `"0% AI"`, 0 chữ Trung Quốc (`\u4E00-\u9FFF`), 0 URL `game.gtimg.cn`.
