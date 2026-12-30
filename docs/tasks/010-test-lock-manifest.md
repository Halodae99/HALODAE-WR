# TEST LOCK MANIFEST 010 — Khóa Bất Biến SHA-256 Bộ Kiểm Thử Spec 010 (Bước 7/9 — TEST & LOCK)

- **Ngày khóa:** `2026-12-30`
- **Trạng thái:** **ĐÃ KHÓA BẤT BIẾN (Cổng duyệt cuối 5/5 PASSED)** → Đang triển khai **Bước 8 (`IMPLEMENT`)**.
- **Cam kết Luật 6 (`docs/constitution.md`):** Sau khi PO duyệt **Cổng 5/5**, tệp `tests/24-scoreboard-kda-gold-header-ocr.test.ts` cùng toàn bộ 19 tệp khóa cũ trở thành **BẤT BIẾN (READ-ONLY)** — chỉ được phép sửa lỗi trong `src/`.

---

## 1. Tệp Kiểm Thử Mới Của Spec 010 (Chờ Khóa)

| Tệp kiểm thử | SHA-256 | Phạm vi kiểm chứng |
| :--- | :--- | :--- |
| `tests/24-scoreboard-kda-gold-header-ocr.test.ts` | `BE9C820197CE5D760D1683247F93FCD0242874A09797AD12F778BA132A2A3265` | (1) `parseCompactTeamGold` & `parseTeamKillCount` đọc chuẩn `"22,8K"`, `"26,9K"`, `"22.8k"`, `"22,8"`, `"104,5K"`, `"2"`, `"14"`, loại chuỗi rác; (2) `reconcileScoreboardTotals` khớp tuyệt đối `2 VS 14` & `22,8K vs 26,9K` (`-4.100g`) theo `C1 = A`; (3) Khi Tryndamere khuyết vàng (`null`, 4 người còn lại `16426g`), tự bù `6374g` và giữ chênh lệch `-4.100g` (không thành `-10.298g`); (4) Chống lỗi OCR tiêu đề đọc nhầm thấp hơn tổng 5 dòng; (5) Kiểm tra 6 khung tọa độ Tiêu đề/HUD cho đủ 3 preset thiết bị & cấu trúc OCR đơn ô `PSM 7`/`8` + `adaptive_luma`. |

---

## 2. Xác Nhận Nguyên Vẹn Toàn Bộ 19 Tệp Đã Khóa Từ Đợt 1–9 (`19/19 KHỚP 100%`)

| # | Tệp khóa cũ | SHA-256 (Đã xác minh) |
| :-: | :--- | :--- |
| 1 | `tests/01-dictionary-search.test.ts` | `C48844D5D8FB17CA275EF034F3B6B6AF2FE8415ED18908C47C91F0089373ACE0` |
| 2 | `tests/02-sync-resilience.test.ts` | `D20C04981DCBF1F03D259A0079786FE910074E4EF55F37FA2805579511585804` |
| 3 | `tests/03-meta-engine.test.ts` | `E513AC552A7A06B51456BA032052D6DC57A57F17F40E4F3E09C6344050015F61` |
| 4 | `tests/04-draft-engine.test.ts` | `C55BD44B212E5BCAF19F77C59CDA96ADC091C780B0F43E6F57D6C3774821E763` |
| 5 | `tests/05-counter-engine.test.ts` | `4871C5636DB907CAF339218F538BCF8D2A816663E59BC5BE0E342060F42EC9B8` |
| 6 | `tests/06-guide-engine.test.ts` | `83B70AF34F32A7F9052D6359874AB6735B527527B56E0A27E9C530BBD921449A` |
| 7 | `tests/07-random-engine.test.ts` | `2D8EF170FA52D8DC4F5BFB0B8964D9FDB1C5991DCFC8084758BB7539C938820F` |
| 8 | `tests/08-personal-storage.test.ts` | `EFAC635D4E436BBEC18695835D60CDCD3A0AC988EEC19FDE36BC53B6031B213E` |
| 9 | `tests/fixtures.ts` | `A5066ED7D4FAFCD0C5ED7D20F7487D2AA8B2837F1685234D748BACEF349BA4BC` |
| 10 | `tests/09-scanner-engine.test.ts` | `56ADFEB1698BCB34344E340A5BBAE2E04810CC6AFF281EE464314501C2240F3F` |
| 11 | `tests/10-static-scorer.test.ts` | `28BE0C03952C9D40B8677260F75AA839D9957366357F5088CEFAECA9645D3E55` |
| 12 | `tests/11-match-history.test.ts` | `8763025F3BA85007F4F07D044EAC1E7996461E3E7A83401B11A2BA94404ACD2C` |
| 13 | `tests/15-item-scanner.test.ts` | `7EEB2715E0596AAF4932FCA2107CD831E84C9F5AD8D95E6FD4EBE0FC3B24EFEE` |
| 14 | `tests/17-encyclopedia-and-skill-icons.test.ts` | `464B9A64FDF69AC836CABB46621C4B1846CD3DD803464522A27CBA49F598E89D` |
| 15 | `tests/19-match-state-and-duel-sim.test.ts` | `2D1AE68BA88AEA988AB3793D649A1D129FCD114D19049CD9F32085C16522959B` |
| 16 | `tests/20-tft-combat-simulator.test.ts` | `83743DBD3845E0D2606133AB4FF530620CEB1F4249A3E47256767F6676EB4589` |
| 17 | `tests/21-full-real-data-and-mode-items.test.ts` | `E78688D64971E3BF3B38EB175295B394E3BB035678C8B3895D550106780D4219` |
| 18 | `tests/22-real-matchups-and-synergies.test.ts` | `E30B2C4940DED951851876CC81C8FF45F740D32CDD9DACF3563F594CCDCEBC74` |
| 19 | `tests/23-2d-battle-sim-radar-and-full-wr-stats.test.ts` | `3FBD57C9C28803899BEC097D5F0C5D305687ED81347EE7AAAB9BE3DBEC79335B` |
