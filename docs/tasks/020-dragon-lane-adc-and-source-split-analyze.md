# ANALYZE 020 — Kiểm Tra Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks

| Yêu cầu Spec 020 | Bao phủ trong Plan | Kiểm biên trong Checklist | Đầu việc Tasks | Kiểm chứng trong `tests/34` |
|---|---|---|---|---|
| Phân tách nguồn (`wr-meta.com` cho thông tin & đường tướng; `wrchina.gg` / CN 5 bậc rank cho `#/meta`) | Mục 1.2, 1.3 | E20.4, E20.6 | T20.3, T20.4 | C20.1, C20.4 |
| Vá `CN_LANE_MAP` (`射手`, `双人路`, `下路` → `dragon`) | Mục 1.1 | E20.6 | T20.2 | C20.1 |
| 19 tướng AD thuần chuyển sạch sang `['dragon']`, không dính `'baron'` | Mục 1.4 | E20.1 | T20.4 | C20.2 |
| 4 tướng AD đa đường (`kalista`, `vayne`, `corki`, `senna`) + 3 xạ thủ đặc thù (`akshan`, `kindred`, `nilah`) giữ đúng đường | Mục 1.4 | E20.2 | T20.4 | C20.2 |
| Đồng bộ `lane: 'dragon'` cho 22 tướng AD trong `builds-wrmeta.json` & tái sinh `quick-guides.json` | Mục 1.2, 1.4 | E20.3 | T20.3, T20.4 | C20.3 |
| Giữ nguyên 0 `gtimg`, 0 chữ Trung, 0 sửa 29 tệp test khóa cũ | Mục 2 | E20.5, E20.7 | T20.4, T20.5 | C20.4 + 34/34 suite |

**Kết luận đối chiếu:** `0` yêu cầu bị bỏ sót, `0` mâu thuẫn với 29 tệp test đã khóa (`tests/01..33`). Sẵn sàng khóa `tests/34`.
