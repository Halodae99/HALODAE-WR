# Plan 025 — Thứ Tự Lưới 2×5 DNA, Thang `33/66/100` & Dọn Sạch 5 Lỗi Việt Hóa 144 Tướng

**Spec:** [025-dna-stats-grid-order-and-playstyle-scale.md](../specs/025-dna-stats-grid-order-and-playstyle-scale.md)
**Checklist:** [025-dna-stats-grid-order-and-playstyle-scale.md](../checklists/025-dna-stats-grid-order-and-playstyle-scale.md)

---

## 1. Kế hoạch Chỉnh sửa

### Phần A — Giao diện DNA (2 tệp `src/`)
1. **Tạo `src/core/guide-engine/dna-stats-order.ts`:**
   - Export `DNA_STAT_GRID_ORDER`, `sortDnaStatsForGrid()`, `playstyleRatingToPct100()`.
2. **Sửa `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`:**
   - Sắp xếp lưới thẻ chỉ số 2 cột bằng `sortDnaStatsForGrid(dnaStats)` (giữ nguyên `DnaBaseStatsRadarSvg` kim đồng hồ).
   - Tính điểm Hồ Sơ Lối Chơi bằng `playstyleRatingToPct100()`.

### Phần B — Bộ chuyển ngữ & Dọn sạch 144 tệp tướng (`scripts/sync/` + `public/data/champions/*.json`)
3. **Mở rộng `scripts/sync/translations/wrmeta-ahri-vi.ts`:**
   - Thêm 9 trang bị/phụ kiện/phép vào `SHARED_ITEM_DETAIL_VI`: `armoredadvance`, `chainlacedcrushers`, `gunmetalgreaves`, `crimsonlucidity`, `armorcrusherboots`, `trinketcontrolward`, `trinketsweepienglens`, `trinketsweepinglens`, `ignite`, `abyssalmask`.
   - Thêm 2 nhóm khắc chế vào `COUNTER_GROUP_DESC_VI`: `HYBRID RESISTANCES`, `REVEAL ENEMIES`.
4. **Nâng cấp `scripts/sync/adapters/wrmeta-detail-adapter.ts`:**
   - Gọi `formatWrMetaDateVi()` cho `updatedDateVi`.
   - Thêm `HYBRID RESISTANCES` & `REVEAL ENEMIES` vào `COUNTER_GROUP_VI`; thêm `ignite`, `abyssalmask`, `trinketsweepienglens`, `trinketsweepinglens` vào `EXTRA_ITEM_VI_MAP`.
   - Viết hàm `normalizeCommunityBuildTitleVi(rawTitle, laneTitleVi, idx)` chuyển 100% tiêu đề Build Cộng Đồng sang tiếng Việt tự nhiên.
   - Mở rộng `translatePatchLineStatTermsVi()` dịch chuẩn thuật ngữ cân bằng Tốc Chiến (`[New]`, `[Newly Added]`, `[Adjustment]`, `[Removed]`, `Base Damage`, `Bonus damage`, `Damage Reduction`, `Critical Strike/Damage/Rate`, `Minion/Monster/Turret damage ratio`, `Heal`, `Shield`, `Crowd Control`, `Cooldown`, `Active`, `Passive`, `First/Second cast`, `based on level`, `based on Health lost`, v.v.) và export hàm để dùng trực tiếp khi làm sạch 144 tệp JSON cục bộ (không cần cào lại mạng!).
5. **Chạy script chuẩn hóa cục bộ (0.5 giây) trên toàn bộ 144 tệp `public/data/champions/<id>.json`:**
   - Áp dụng đồng loạt `formatWrMetaDateVi`, 2 nhóm khắc chế, 9 trang bị/phép/phụ kiện, `normalizeCommunityBuildTitleVi`, và `translatePatchLineStatTermsVi` trên đủ 144 tệp (giữ nguyên 100% các phần curated tinh chuẩn của 5 tướng mẫu `ahri, fiora, jinx, leesin, thresh`).

---

## 2. Bộ Test Khóa (`tests/39-dna-stats-grid-order-and-playstyle-scale.test.ts`)
Kiểm định 4 nhóm `C25.1 – C25.4` trên đủ 144/144 tệp tướng và UI trước khi sửa mã nguồn (TDD RED → SHA-256 Lock → GREEN).
