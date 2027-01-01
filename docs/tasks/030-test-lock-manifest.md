# TEST LOCK MANIFEST 030 — Trọn Bộ 9 Công Cụ Xếp Hạng (`RANKED TOOLS`) & 5 Bậc Rank Việt Nam

- **Ngày khóa:** 2027-01-01
- **Spec:** `docs/specs/030-ranked-tools-suite-and-vn-ranks.md`
- **File test bị khóa (IMMUTABLE):** `tests/44-ranked-tools-suite-and-vn-ranks.test.ts`
- **SHA-256:** `6467BED0896D2C70BC099C3F6BD083CD5C29251C7A4A36109B98A1E74D2B9426`
- **Kết quả TDD RED (`4 failed | 0 passed`):**
  - `C30.1` **RED:** `RANK_TIERS_VI` đang dùng tên cũ (`Kim Cương+, Cao Thủ+, Thách Đấu+, Đỉnh Cao, Huyền Thoại`).
  - `C30.2` **RED:** Chưa có `src/core/ranked-tools/index.ts` (công thức `Champion Score` `R² >= 0.95` & `Timing Map`).
  - `C30.3` **RED:** Chưa có mô hình Dự Đoán Kèo 5v5 `predictTeamMatchup5v5`.
  - `C30.4` **RED:** Chưa có `RankedToolsPage.tsx`, route `/ranked-tools/:tool` và nhóm sidebar `CÔNG CỤ XẾP HẠNG` (9 mục).
