# TEST LOCK 015 — Biên Bản Khóa Kiểm Thử TDD Bằng SHA-256 (Bước 7/9 — Cổng duyệt 5/5)

- **Dựa trên:** [Spec 015](../specs/015-full-verbatim-wrmeta-ahri-master-template.md), [Plan 015](../plans/015-full-verbatim-wrmeta-ahri-master-template-plan.md), [Checklist 015](../checklists/015-full-verbatim-wrmeta-ahri-master-template-checklist.md), [Tasks 015](./015-full-verbatim-wrmeta-ahri-master-template-tasks.md), [Analyze 015](./015-full-verbatim-wrmeta-ahri-master-template-analyze.md).
- **Trạng thái TDD RED đã xác minh:** `tests/29-wrmeta-full-ahri-master-template.test.ts` chạy `3/3 FAILED` (`14ms`, chưa chỉnh sửa bất kỳ tệp mã nguồn hay dữ liệu nào).
- **Trạng thái khóa:** **CHỜ DUYỆT CỔNG 5/5** — Khóa bất biến `tests/29` cùng 24 tệp kiểm thử từ Đợt 1–14 (tổng cộng **25 tệp khóa**).

---

## 1. Tệp Test Mới Khóa Trong Đợt 15

| Tệp kiểm thử | Số ca test | Trạng thái RED | SHA-256 |
|---|---:|---|---|
| `tests/29-wrmeta-full-ahri-master-template.test.ts` | 3 | 3/3 FAIL (TDD RED hợp lệ) | `CD3B5386ECAACEFEB0990B58B65339EE2FBD685F336DE509800714F0A0258C1F` |

---

## 2. Danh Sách Bảo Toàn Toàn Bộ 25 Tệp Test Đã Khóa (Đợt 1–15)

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
| 21 | `tests/25-3d-arena-full-kits-and-item-passives.test.ts` | `2046E92E50873D89EB95F95101075FD7B15025B316DD6CA3B5C290CE1FF787FD` |
| 22 | `tests/26-live-ranked-items-hygiene.test.ts` | `59DAA81ACFEF766EBE8D1F91149D62CA979E2F3E524A0BF6E1BB6A6D6BE302D5` |
| 23 | `tests/27-deep-champion-guide-fusion.test.ts` | `9319ED13D285EEBAE95435277BA9B9DCE6B7DFD0C5F10EDFAB046DFF91ABADAB` |
| 24 | `tests/28-strict-two-source-champion-detail.test.ts` | `1CF7C20744D7D106B968A9FDABD57F3639CF63165B735439DC33A5CAC31EE282` |
| **25** | **`tests/29-wrmeta-full-ahri-master-template.test.ts`** | **`CD3B5386ECAACEFEB0990B58B65339EE2FBD685F336DE509800714F0A0258C1F`** |
