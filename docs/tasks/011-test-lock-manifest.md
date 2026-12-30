# TEST LOCK 011 — Biên Bản Khóa Kiểm Thử TDD Bằng SHA-256 (Bước 7/9 — Cổng duyệt 5/5)

- **Dựa trên:** [Spec 011](../specs/011-3d-battle-arena-full-kits-and-item-passives.md), [Plan 011](../plans/011-3d-battle-arena-full-kits-and-item-passives-plan.md), [Checklist 011](../checklists/011-3d-battle-arena-full-kits-and-item-passives-checklist.md), [Tasks 011](./011-3d-battle-arena-full-kits-and-item-passives-tasks.md), [Analyze 011](./011-3d-battle-arena-full-kits-and-item-passives-analyze.md).
- **Trạng thái TDD RED đã xác minh:** `tests/25-3d-arena-full-kits-and-item-passives.test.ts` chạy `5/5 FAILED` (chưa cài `three` và chưa sửa bất kỳ dòng mã nguồn `src/` hay `scripts/` nào).
- **Trạng thái khóa:** **ĐÃ KHÓA BẤT BIẾN (Cổng 5/5 đã duyệt)** — Bộ test `tests/25` bị khóa bất biến cùng 20 tệp test từ Đợt 1–10 (tổng cộng **21 tệp khóa**); chỉ chỉnh sửa mã nguồn & dữ liệu để vượt qua 25/25 bộ test.

---

## 1. Tệp Test Mới Được Khóa Trong Đợt 11

| Tệp kiểm thử | Số ca test | Trạng thái RED | SHA-256 |
|---|---:|---|---|
| `tests/25-3d-arena-full-kits-and-item-passives.test.ts` | 5 | 5/5 FAIL (TDD RED hợp lệ) | `2046E92E50873D89EB95F95101075FD7B15025B316DD6CA3B5C290CE1FF787FD` |

### Tóm tắt 5 ca kiểm thử bị khóa trong `tests/25`
1. **`S1` — 720 Công thức kỹ năng thật (`mechanics-wiki.json`):** Đủ `144/144` tướng × 5 slot (`P, 1, 2, 3, R`) = `720` `skillKits`, không `NaN`/âm, `0` chữ Trung Quốc, đối chiếu chính xác `Tryndamere R` (`grantsUndying`), `Blitzcrank 1` (`pullsTarget`), `Aatrox 1` (`knockup`), `Yasuo 2` (`windwall`), `Ahri 1` (`apRatio > 0`), `Syndra R` (`baseDmgMax > 0`).
2. **`S3` — 15 nội tại trang bị / giày / phù phép mới:** Kiểm chứng đủ 15 cờ trong `extractPassiveFlags` + thử nghiệm giao tranh thật: `Giày Thép Gai` giảm sát thương nhận từ Lucian so với `Giày Thủy Ngân`; `Giày Thủy Ngân` giảm `ccAppliedSec` từ Ahri so với `Giày Thép Gai`; `Rìu Đen` trừ giáp (`armorShredPct ∈ (0..24]`); `Nguyệt Đao` tạo lá chắn; `Vọng Âm Luden` phát tia sét lan `lightning_chain`; `Giáp Tâm Linh` tăng hồi máu Aatrox; `Vũ Điệu Tử Thần` hoàn tất sạch không vòng lặp vô hạn.
3. **`S5` — 5 Ngọc Siêu Cấp mới:** `Sẵn Sàng Tấn Công` bật `empowerVulnerable`; `Bước Chân Thần Tốc` tạo hồi máu trên tướng không có đồ hồi máu; `Hộ Vệ` tạo lá chắn trên tướng không có đồ lá chắn; `Thu Thập Hắc Ám` & `Tăng Tốc Pha` kích hoạt sạch.
4. **`S2 & S4` — 29 Cơ chế tướng đặc thù & Cấp chiêu thật:** `Tryndamere Lv 4` không bật được R vs `Tryndamere Lv 10` bật `Từ Chối Tử Thần` sống sót `>= 18` khung hình `undying: true` chống cả `Súng Hải Tặc`; `Yasuo` nhân đôi chí mạng (trần `100%`) & dựng `Tường Gió`; `Blitzcrank` kéo thật tọa độ `(x, y)` về gần trong biên `[60..940]×[60..360]`; `Aatrox` hất tung trục `Z > 0` rồi hạ về `0`; `Master Yi` bật `untargetable: true` & gây `trueDamage > 0` không cần Thiêu Đốt; mô phỏng lặp lại 100% tất định.
5. **`S6, S7 & S8` — Sân Đấu WebGL 3D `Three.js` tải lười, hiệu năng & Hiến pháp:** `package.json` có `three`; `BattleArena3D.tsx` dùng `three`, xử lý `webglcontextlost`, `dispose()` GPU, `0` chuỗi `"0% AI"`; `TacticalSimulatorPanel.tsx` dùng `lazy(` + `Suspense`, có góc nhìn `3D Nghiêng` & `3D Trên Cao`; `frames[].actions` xuất đủ `vfxKind` + `labelVi` (`0` chữ Trung); `runAutoTestMatrix` chạy `< 200ms`.

---

## 2. Danh Sách Bảo Toàn 20 Tệp Test Đã Khóa Trước Đó (Đợt 1–10 — Tổng 21 Tệp Khóa)

| # | Tệp test đã khóa | SHA-256 bất biến |
|---:|---|---|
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
| 20 | `tests/24-scoreboard-kda-gold-header-ocr.test.ts` | `BE9C820197CE5D760D1683247F93FCD0242874A09797AD12F778BA132A2A3265` |
| **21** | **`tests/25-3d-arena-full-kits-and-item-passives.test.ts`** | **`2046E92E50873D89EB95F95101075FD7B15025B316DD6CA3B5C290CE1FF787FD`** |
