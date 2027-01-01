# Test Lock Manifest — Spec 025 (Phương án A)

- **Ngày khóa:** 2027-01-01
- **Tệp test khóa:** `tests/39-dna-stats-grid-order-and-playstyle-scale.test.ts`
- **SHA-256:** `864F484E4D23F3164D00729C5FAA0F001FFBCB391C9B53423EC1BDDAF9A2EBC8`
- **Trạng thái TDD RED (trước khi implement):** **4/4 FAILED** (`exit code 1`, 345ms)
  - `C25.1` FAILED: Chưa có `src/core/guide-engine/dna-stats-order.ts` (`sortDnaStatsForGrid`).
  - `C25.2` FAILED: Chưa có `playstyleRatingToPct100` (`0/33/66/100`).
  - `C25.3` FAILED: Phát hiện **487 lỗi Việt hóa** trên 144 tệp tướng (`updatedDateVi` tháng tiếng Anh, 2 nhóm & 2 món khắc chế, 7 Giày T3/Phụ kiện thiếu mô tả, tiêu đề Build Cộng Đồng ngoại ngữ).
  - `C25.4` FAILED: Phát hiện **307 dòng bản vá** còn tag/cụm chỉ số tiếng Anh thô (`[New]`, `[Adjustment]`, `[Removed]`, `Base Damage`, `Damage Reduction`, `Turret/Minion damage ratio`, ...).
- **Cam kết khóa bất biến:** Tuyệt đối KHÔNG sửa `tests/39-dna-stats-grid-order-and-playstyle-scale.test.ts` cũng như 34 tệp test khóa trước đó (`tests/01..38`).
