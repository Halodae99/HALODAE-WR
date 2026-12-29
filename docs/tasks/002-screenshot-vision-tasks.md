# TASKS 002 — Phân Rã Đầu Việc Thực Thi Quét Ảnh iPad, Chấm Điểm Tĩnh & Tự Gửi Data (Bước 5)

- **Trạng thái quy trình:** Bước 5/9 — TASKS *(AI tự làm — Hoàn tất)*
- **Nguồn đối chiếu:** [002-screenshot-vision-spec.md](../specs/002-screenshot-vision-spec.md) · [002-screenshot-vision-plan.md](../plans/002-screenshot-vision-plan.md) · [002-screenshot-vision-checklist.md](../checklists/002-screenshot-vision-checklist.md)

| Mã việc | Tên đầu việc | Tệp mục tiêu | Liên kết Spec / Checklist |
| :---: | :--- | :--- | :--- |
| **T2.01** | Hợp đồng kiểu dữ liệu Scanner, Static Scorer, Telemetry & Feedback | `src/core/types/scanner.ts` | `S2.1`–`S2.4` |
| **T2.02** | Bộ sinh dấu vân tay hình ảnh 144 tướng lúc đồng bộ (`pngjs`) | `package.json` (`pngjs`), `scripts/sync/normalizer/fingerprint-builder.ts`, tích hợp `scripts/sync/cli.ts`, tạo `public/data/visual-fingerprints.json` | `S2.1` |
| **T2.03** | Lõi Quét Ảnh Không AI & Preset Khung Lưới iPad (`scanner-engine`) | `src/core/scanner-engine/index.ts`, `layout-presets.ts`, `canvas-extractor.ts` (Cosine+L2, ô trống, chống trùng Top-1 `V3`, kiểm tra ảnh dọc/tin cậy thấp `V1`, tối ưu Canvas 1280px `V4`) | `S2.1`, `V1`–`V4` |
| **T2.04** | Động Cơ Chấm Điểm Tĩnh 5 Trục & Suy Luận Mối Đe Dọa Địch (`static-scorer`) | `src/core/static-scorer/index.ts` (5 trục 0–100 xác định, đường cong Đầu/Giữa/Cuối, chấm tạm <5v5 `V5`, suy luận ThreatTag địch) | `S2.2`, `V5` |
| **T2.05** | Kho Lịch Sử Trận Đấu, Outbox Chống Mất Mạng, Góp Ý Cuối Trận & Đồng Bộ Ngầm GitHub Private | `src/core/storage/match-history.ts`, `src/core/storage/github-telemetry-sync.ts` (lưu tối đa 500 trận ưu tiên giữ `pending` `V9`, ghi/cập nhật đè bằng `sha` `V7`, nhận diện thiết bị, góp ý không cần gõ chữ `V8`, đẩy ngầm `HALODAE-WR-DATA`) | `S2.3`, `S2.4`, `V6`–`V9` |
| **T2.06** | **Bước 7 — Viết & Khóa 3 Bộ Kiểm Thử Mới (`09`–`11`)** | `tests/09-scanner-engine.test.ts`, `tests/10-static-scorer.test.ts`, `tests/11-match-history.test.ts` + `docs/tasks/002-test-lock-manifest.md` (giữ nguyên 9 tệp test Đợt 1) | Luật 6, Toàn bộ Spec 002 |
| **T2.07** | Giao Diện Quét Ảnh iPad, Bảng Điểm Tĩnh 5 Trục & Khung Đóng Góp Ý Kiến Cuối Trận | `src/features/match-assistant/ScreenshotScannerPanel.tsx`, `StaticScorecardView.tsx`, `PostMatchFeedbackBox.tsx`, tích hợp `MatchAssistantPage.tsx`, `DataContext.tsx`, `SyncCenterPage.tsx` | `S2.1`–`S2.4` |
| **T2.08** | Tạo Kho Riêng Tư `Halodae99/HALODAE-WR-DATA`, Cập Nhật Workflow & Hội Tụ Bước 9 | Tạo repo Private `HALODAE-WR-DATA`, kiểm định SHA-256 toàn bộ 12 tệp test (Đợt 1 + Đợt 2), 100% test xanh, build PWA, đẩy lên GitHub `HALODAE-WR` | `V10`, Luật 6 |
