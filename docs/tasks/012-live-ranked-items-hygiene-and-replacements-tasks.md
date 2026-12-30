# TASKS 012 — Danh Sách Công Việc Triển Khai (Bước 5/9 — TASKS)

- **Dựa trên:** [Spec 012](../specs/012-live-ranked-items-hygiene-and-replacements.md), [Plan 012](../plans/012-live-ranked-items-hygiene-and-replacements-plan.md), [Checklist 012](../checklists/012-live-ranked-items-hygiene-and-replacements-checklist.md) (**Đã duyệt Cổng 1–4/5**).

---

| Mã Task | Giai đoạn | Tệp đích | Nội dung kỹ thuật | Tiêu chí xong |
|---|---|---|---|---|
| **T12.1** | P12.1 | `scripts/sync/normalizer/catalog-vi.ts` | Xóa 4 món đã bị Riot gỡ (`crown-shattered-queen`, `spirit-visage`, `enchant-repulsor`, `blackfire-torch`); bổ sung 5 món Xếp Hạng bản 7.0–7.2 (`banshee-s-veil`, `kaenic-rookern`, `hollow-radiance`, `sundered-sky`, `searing-crown`) với đúng nhóm nội tại duy nhất (`C3`) + bảng ánh xạ `REMOVED_ITEM_REPLACEMENTS`. | `H1`, `H4` |
| **T12.2** | P12.2 | `scripts/sync/adapters/wrmeta-adapter.ts`, `scripts/sync/cli.ts`, `public/data/dictionary.json`, `public/data/builds-wrmeta.json` | Gắn khóa vệ sinh cuối đồng bộ (ép 100% `dictionary.items` khớp kho Ranked trong `game-encyclopedia.json` + có `iconUrl` `https://`), ánh xạ sạch toàn bộ tham chiếu đồ đã xóa trong `builds-wrmeta.json` & lọc trùng; chạy cập nhật `dictionary.json` và `builds-wrmeta.json`. | `H1`, `H2`, `H6` |
| **T12.3** | P12.3 | `src/core/combat-sim/effects-registry.ts`, `src/core/combat-sim/tick-simulator.ts` | Thêm cờ nội tại `hasBansheeVeil`, `hasKaenicRookern`, `hasSearingCrown` (mở rộng `hasSunfireBurn` gồm `hollow-radiance`), thực thi nội tại 3D thật (Khiên Phép chặn chiêu đầu `banshee-s-veil`, Khiên Phép `15%` maxHP khởi giao tranh `kaenic-rookern`, đốt phép AoE `searing-crown` & `hollow-radiance`); giữ cờ cũ bảo toàn `tests/25`. | `H5`, `H7` |
| **T12.4** | P12.4 | `src/core/combat-sim/auto-test-matrix.ts`, `src/core/counter-engine/index.ts`, `src/core/random-engine/index.ts` | Thay ứng viên đồ cũ sang 5 món thật bản 7.0–7.2 và gắn bộ lọc chống "đồ không ảnh" (chặn mọi món thiếu `iconUrl` `https://` khi chạy trên dữ liệu thật, giữ nguyên tương thích 100% `FIXTURE_ITEMS`). | `H3`, `H4`, `H7` |
| **T12.5** | Bước 9 | Toàn dự án & `docs/tasks/012-live-ranked-items-hygiene-and-replacements-converge.md` | Chạy `npx tsc --noEmit`, `npm test` (**26/26 PASS**), `npm run build`, quét `0` chữ Trung & `0` `"0% AI"`, xác minh **`22/22` mã băm SHA-256**, viết `CONVERGE 012`, commit & push `origin main`. | `H6`, `H7` |
