# CHECKLIST 030 — Trọn Bộ 9 Công Cụ Xếp Hạng (`RANKED TOOLS`) & 5 Bậc Rank Việt Nam

- [ ] **C30.1 (5 Bậc Rank Việt Nam):** `RANK_TIERS_VI` cập nhật đúng thứ tự `Kim Cương`, `Cao Thủ`, `Đại Cao Thủ`, `Thách Đấu`, `Tối Cao` trên toàn app (`MetaPage`, `RankedTools`, `ChampionDetailPage`).
- [ ] **C30.2 (Lõi Tính Toán `src/core/ranked-tools/index.ts`):** `computeWrMetaChampionScore` đạt `R² >= 0.95` trên 143 mẫu WR-Meta thật; đủ hàm cho `Statistics`, `Meta Trends`, `Meta Shift`, `Top Meta`, `Analytics`, `Matchup Prediction 5v5`, `Timing Map`.
- [ ] **C30.3 (Đủ 9/9 Công Cụ `RANKED TOOLS` Trên UI & Sidebar):** Sidebar `CÔNG CỤ XẾP HẠNG` gắn đủ 9 đường dẫn (`#/meta`, `tier-maker`, `meta-trends`, `meta-shift`, `matchup-prediction`, `analytics`, `statistics`, `top-meta`, `timing-map`), 100% tiếng Việt, 100% miễn phí (0 khóa PRO), 0 chuỗi `"0% AI"`.
- [ ] **C30.4 (Đồng Bộ Skill `wr` & Dashboard):** Ghi quy tắc Spec 030 vào skill `wr` (3 thư mục `.gemini`, `.agents`, `.claude` + rebuild `SKILL\index.html`).
- [ ] **C30.5 (Kiểm Định & Deploy Sống):** `tsc --noEmit` 0 lỗi, **44/44 bộ test PASS**, `tests/01..43` bất biến, SHA-256 `tests/44` khớp 100%, `npm run build` xanh, GitHub Actions `conclusion=success`, live `build-version.json` HTTP 200.
