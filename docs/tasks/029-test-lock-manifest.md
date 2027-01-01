# TEST LOCK MANIFEST 029 — Nâng Cấp Toàn Diện Bách Khoa (`#/bach-khoa`) Chuẩn `wr-meta.com/items/`

- **Ngày khóa:** 2027-01-01
- **Spec:** `docs/specs/029-encyclopedia-wrmeta-items-parity.md`
- **File test bị khóa (IMMUTABLE):** `tests/43-encyclopedia-wrmeta-items-parity.test.ts`
- **SHA-256:** `59395169891788D65E45BE1FA21760D199C70BD4950CCC2BC174B6F99214B30A`
- **Kết quả TDD RED (`3 failed | 0 passed`):**
  - `C29.1` **RED:** `game-encyclopedia.json` còn URL `game.gtimg.cn` (20 món ARAM), thiếu đủ 7 Giày T3 & 3 Phụ Kiện (`trinkets`).
  - `C29.2` **RED:** Chưa có 10 nhóm `wrmetaCategory` chuẩn `wr-meta.com/items/`.
  - `C29.3` **RED:** `EncyclopediaPage.tsx` chưa có tab `trinkets`, 10 nhóm WR-Meta, `RuneTreeIconSvg` và `RichSkillText`.
