# ANALYZE 023 — Kiểm Tra Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks ↔ 32 Khóa Test Cũ

| Yêu cầu Spec 023 | Plan | Checklist | Tasks | Kiểm chứng `tests/37` | Tương thích 32 tệp test khóa (`tests/01..36`) |
|---|---|---|---|---|---|
| 2 biểu đồ Radar DNA đủ 5 vòng `[0.2, 0.4, 0.6, 0.8, 1]` | Mục 1.3 | E23.1 | T23.4 | C23.1 | Xanh (giữ `DnaBaseStatsRadarSvg`, `DnaPlaystyleRadarSvg`, `<polygon`, `<circle`) |
| 10 icon `.webp` chỉ số cơ bản + 4 icon Hồ Sơ Lối Chơi (`#1cfb8c` / `#ff1c5c`) | Mục 1.1, 1.3 | E23.2 | T23.2, T23.4 | C23.2 | Xanh (`0` `game.gtimg.cn`, toàn bộ từ `wr-meta.com/templates/WRM-2/assets/icons/stats/`) |
| `RichSkillText` nổi bật màu + icon chỉ số trong Mô Tả & Mẹo Kỹ Năng | Mục 1.2, 1.3 | E23.3 | T23.3, T23.4 | C23.3 | Xanh (giữ `InlineSkillText` nguyên vẹn cho `tests/29`, `tests/36`) |
| 4 đường path SVG gốc WR-Meta trong `RuneTreeIconSvg` + vòng đầu nhánh đơn dày `h-6 w-6` | Mục 1.1, 1.3 | E23.4 | T23.2, T23.4 | C23.4 | Xanh (giữ `RuneTreeIconSvg`, `getRuneVisualTheme`, `#2bff65`, `#ff1c5c`, `#ffbc00`, `#6093ff`, `#47d7ff`) |

**Kết luận đối chiếu:** `0` yêu cầu bỏ sót, `0` xung đột với 32 tệp test khóa cũ (`tests/01..36`). Sẵn sàng khóa `tests/37`.
