# Tasks 024 — Icon Kiếm Phát Sáng `eAA` & Phủ Chuẩn Toàn Bộ 144/144 Tướng

| ID | Nhiệm vụ | Tệp đích | Checklist |
|---|---|---|---|
| **T24.1** | Thêm `stepIcons?: string[]` vào `ChampionDetailComboEntry` | `src/core/types/champion-detail-file.ts` | C24.1 |
| **T24.2** | Dùng `https://wr-meta.com/uploads/eaa.webp` + viền phát sáng `#60f0ff` + ô `64×64px` (`h-16 w-16`) cho `eAA`, ưu tiên `cb.stepIcons`, nâng cấp tô màu `RichSkillText` ở Combo/Mẹo/Mạnh-Yếu | `src/features/champion-guide/ChampionGameplayGuideSection.tsx` | C24.1 |
| **T24.3** | Cập nhật thông báo fallback khi mạng lỗi trên `ChampionDetailPage.tsx` (bỏ câu chỉ mới hoàn thiện Lô 0) | `src/features/champion-guide/ChampionDetailPage.tsx` | C24.2 |
| **T24.4** | Mở rộng từ điển Việt hóa 7.3i (Ngọc, Trang Bị, Giày T3, Nhóm Khắc Chế) & chặn tuyệt đối `game.gtimg.cn` trong `wrmeta-detail-adapter.ts` | `scripts/sync/translations/wrmeta-ahri-vi.ts`, `scripts/sync/adapters/wrmeta-detail-adapter.ts` | C24.2, C24.3 |
| **T24.5** | Trích xuất `stepIcons` (kể cả `Q3`, `W1/W2`, `R1/R2`, `F`, `eAA`→`eaa.webp`) & chuẩn hóa 100% tiếng Việt sạch (0 đoạn tiếng Anh thô) cho Combo, Mẹo Chơi, Mạnh/Yếu, Mẹo Kỹ Năng của 139 tướng mới | `scripts/sync/adapters/wrmeta-detail-adapter.ts` | C24.1, C24.4 |
| **T24.6** | Nâng cấp `build-champion-batch.ts` chạy song song có kiểm soát (`--concurrency=4`), thêm luật kiểm định 0 `gtimg` + 100% ngọc có `shortTagVi`/`shortDescVi`, rồi chạy `--all` sinh đủ 144/144 tệp `public/data/champions/<id>.json` + `index.json` | `scripts/sync/build-champion-batch.ts`, `public/data/champions/*.json` | C24.2, C24.3, C24.4 |
| **T24.7** | Kiểm kê 144/144 tệp sau đợt 1, vá kín 100% mọi ngọc/trang bị/nhóm khắc chế mới phát sinh (nếu có) đến khi 0 lỗi | `scripts/sync/translations/wrmeta-ahri-vi.ts`, `public/data/champions/*.json` | C24.3, C24.4 |
| **T24.8** | Kiểm định toàn hệ thống (`tsc`, 38/38 suites Vitest, `npm run build`, SHA-256 lock check), viết báo cáo Converge 024, push `main` và xác nhận GitHub Actions `success` + live `build-version.json` HTTP 200 | `docs/tasks/024-...-converge.md` | C24.5 |
