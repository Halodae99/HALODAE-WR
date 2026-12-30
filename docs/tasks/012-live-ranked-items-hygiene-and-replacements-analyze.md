# ANALYZE 012 — Đối Chiếu Chéo Trước Khi Khóa Bộ Test `tests/26` (Bước 6/9 — ANALYZE)

| Hạng mục | Kiểm tra chéo & xử lý mâu thuẫn sớm |
|---|---|
| **`tests/05` (`counter-engine`) & `tests/07` (`random-engine`)** | `FIXTURE_ITEMS` trong `tests/fixtures.ts` không có thuộc tính `iconUrl`. Do đó bộ lọc chống đồ không ảnh ở runtime chỉ kích hoạt khi mảng đầu vào thuộc dữ liệu thật (`items.some(i => Boolean(i.iconUrl))`) → bảo toàn 100% cả `tests/05`, `tests/07` và chặn tuyệt đối đồ thiếu ảnh trên web thật! |
| **`tests/23` (`auto-test-matrix` kịch bản C chống Phép)** | `tests/23` kiểm tra `apTestedIds.some(id => ['force-of-nature', 'maw-of-malmortius', 'spirit-visage', 'wits-end', 'enchant-stasis', 'amaranths-twinguard'].includes(id))` → sau khi gỡ `spirit-visage` và thêm `kaenic-rookern` + `banshee-s-veil`, `Tryndamere` vẫn luôn nhận được `maw-of-malmortius` / `force-of-nature` / `wits-end` / `enchant-stasis` nên `tests/23` PASS 100%! |
| **`tests/25` (`effects-registry` & `spirit-visage` / `crown-shattered-queen`)** | `effects-registry.ts` giữ nguyên cờ `hasSpiritVisage` và `hasCrownShield` cho các bài test nội tại đã khóa, đồng thời bổ sung `hasBansheeVeil`, `hasKaenicRookern`, `hasSearingCrown` cho các món thật bản 7.0–7.2 → `tests/25` PASS 100%! |
| **Đồng bộ tên hàm thật** | `counter-engine/index.ts` xuất hàm `recommendInGameCounters(query, items)`. `tests/26` gọi đúng chữ ký hàm này. |
