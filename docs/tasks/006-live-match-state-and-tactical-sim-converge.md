# CONVERGE 006 — Biên Bản Đối Chiếu Mã Nguồn Thực Tế Với Spec 006 (Bước 9/9 — CONVERGE)

- **Ngày đối chiếu:** 2026-12-30
- **Đặc tả gốc:** [006-live-match-state-and-tactical-sim.md](../specs/006-live-match-state-and-tactical-sim.md)
- **Checklist rà soát:** [006-live-match-state-and-tactical-sim-checklist.md](../checklists/006-live-match-state-and-tactical-sim-checklist.md)
- **Biên bản khóa kiểm thử:** [006-test-lock-manifest.md](006-test-lock-manifest.md)

## 1. Bảng Hội Tụ Từng Hạng Mục (Spec ↔ Code Thực Tế)

| Mã | Yêu cầu đã chốt | Bằng chứng triển khai trong mã nguồn | Kết luận |
| :--- | :--- | :--- | :--- |
| **`S6.1` / `A1` / `C10`** | Bảng góp ý dạng tab nổi giữa màn hình, mở từ thanh trên cùng MỌI trang + nút nổi ở Vào Trận | `src/shared/DataContext.tsx`, `src/shared/Layout.tsx` (nút `Góp ý` cạnh `Đồng bộ` + Modal `z-50`), `src/features/match-assistant/PostMatchFeedbackBox.tsx`, `MatchAssistantPage.tsx` | Khớp 100% ✓ |
| **`S6.2` / `A2` / `C9`** | Mục `2A` chưa có dữ liệu → bấm tay; có tướng/đồ/ngọc/KDA địch → tự bật kèm lý do, vẫn bấm thêm/bỏ thủ công & tự reset trận mới | `src/core/tactics-engine/live-state-parser.ts`, `src/features/match-assistant/MatchAssistantPage.tsx` (`autoInferredThreats`, `dismissedAutoThreats`) | Khớp 100% ✓ |
| **`S6.3` / `A3` / `C4` / `C11`** | Đọc Thời gian → Đầu `< 7:30` / Giữa `7:30–13:59` / Cuối `≥ 14:00`; **loại bỏ hoàn toàn form chỉnh tay Cấp/KDA/Vàng/Ngọc/Phép** | `src/features/match-assistant/TacticalSimulatorPanel.tsx` (chỉ hiển thị thanh Hiện Trạng đọc sạch, 0 `<input>` chỉnh số) | Khớp 100% ✓ |
| **`S6.3` / `C14`** | Khắc phục lỗi đọc thiếu KDA (8/10), sót Cấp Aatrox & nhận nhầm Trừng Phạt nâng cấp màu xanh | `src/core/scanner-engine/rune-spell-matcher.ts`, `src/core/scanner-engine/scoreboard-ocr.ts` (2 bảng sạch: Level+Gold & KDA ngưỡng mềm `150`), `scripts/sync/normalizer/rune-spell-fingerprint-builder.ts`, `public/data/rune-spell-fingerprints.json` (`2` biến thể `smite`: vàng + xanh) | Khớp 100% ✓ |
| **`S6.4` / `A4` / `C1–C3` / `C5–C8`** | Giả lập giao tranh thực thụ kiểu Bot TFT (`0.25s/nhịp`, dừng `25s`, deterministic 100%), hiện ST 3 màu (VL/Phép/Chuẩn), chống chịu, hồi máu/khiên, nhật ký hiệu ứng & nút **Chạy Quét Tự Động** | `src/core/combat-sim/stat-builder.ts`, `effects-registry.ts`, `tick-simulator.ts`, `auto-test-matrix.ts`, `src/features/match-assistant/TacticalSimulatorPanel.tsx` | Khớp 100% ✓ |
| **`S6.5` / `C13`** | Trang bị cỡ lớn `48×48px`, tên bên dưới icon, di chuột (PC) / chạm (iPad) bung Popover các mảnh đồ nhỏ ghép thành | `src/core/combat-sim/item-tooltip.ts`, `src/features/match-assistant/EquippedItemTile.tsx`, `ScreenshotScannerPanel.tsx` | Khớp 100% ✓ |

## 2. Kết Quả Kiểm Chứng Kỹ Thuật (Bằng Chứng Trước Khi Phát Hành)
- `npx tsc --noEmit`: **0 lỗi**.
- `npm test` (`vitest run`): **20/20 bộ kiểm thử — 81/81 bài test đạt 100%** (bao gồm `tests/20-tft-combat-simulator.test.ts` vượt qua ngay lượt đầu với 0 sửa đổi tệp test).
- `npm run build`: **thành công**, tạo `dist/build-version.json` & PWA Service Worker (`649.81 KiB`).
- Kiểm tra tiếng Trung trên toàn bộ 10 tệp `public/data/*.json`: **0 ký tự tiếng Trung**.
- Kiểm tra khóa kiểm thử (16 tệp đã khóa Đợt 1–6): **16/16 khớp nguyên vẹn nội dung, 0 sửa đổi tệp test**.

## 3. Điều Kiện Kết Thúc Bước 9 (`CONVERGE`)
- Số hạng mục Spec còn thiếu: **0** ✓
- Kết luận: **HỘI TỤ HOÀN TOÀN (CONVERGED) — Đủ điều kiện phát hành lên GitHub Pages (`main`).**
