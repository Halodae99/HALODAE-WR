# TASKS 014 — Bảng Phân Rã Công Việc Chi Tiết (Bước 5/9)

- **Dựa trên:** [Spec 014](../specs/014-per-champion-wrmeta-and-wrchina-guide-strict-truth.md) · [Plan 014](../plans/014-per-champion-wrmeta-and-wrchina-guide-strict-truth-plan.md) · [Checklist 014](../checklists/014-per-champion-wrmeta-and-wrchina-guide-strict-truth-checklist.md) (`Q1 = A`, `Q2 = A`, `Q3 = A`).

---

## Danh Sách Nhiệm Vụ Thực Thi

| Mã | Nhiệm vụ | Tệp đích | Tiêu chí liên kết |
|---|---|---|---|
| **T14.1** | Định nghĩa kiểu dữ liệu `ChampionDetailFile` và `ChampionDetailIndex` sạch 100% 2 nguồn | `src/core/types/champion-detail-file.ts` | M1, M2, M3 |
| **T14.2** | Xây bộ trích xuất `wr-meta.com` đầy đủ 6 panel (Build 6 stages + Runes 5 ô + Community Builds + Ma trận 1–15 thật + DNA 4 trục + 5 chiêu 4 cấp + Đồ khắc chế `.wrm2-counter-row` + Kèo/Đồng minh công khai + Lịch sử bản vá thật có ngày/số liệu) | `scripts/sync/adapters/wrmeta-detail-adapter.ts` | M2, M4, M5 |
| **T14.3** | Xây bộ trích xuất chỉ lấy phần `#guide` nguyên văn tiếng Việt từ `wrchina.gg/vi/guida/<slug>/` (0 cắt câu, 0 regex hỏng, 0 CJK) | `scripts/sync/adapters/wrchina-guida-only-adapter.ts` | M3, M4, M5 |
| **T14.4** | Xây CLI chạy chia nhỏ cuốn chiếu theo lô (`--batch=0..7`, `--champs=...`, `--all`) + bộ kiểm định tự động 0% bịa đặt, xuất `public/data/champions/<id>.json` & `index.json` | `scripts/sync/build-champion-batch.ts` | M1, M4 |
| **T14.5** | Chạy **Lô 0 (5 tướng mẫu 5 đường: `ahri`, `fiora`, `leesin`, `jinx`, `thresh`)** và đối chiếu 1-1 từng con số với trang gốc | `public/data/champions/{index,ahri,fiora,leesin,jinx,thresh}.json` | M1–M5 |
| **T14.6** | Sửa triệt để lỗi đọc `stats[rk].rows` (xóa số giả `50/2/0.5`), cắt trọn câu & sửa regex combo trong pipeline `deep-guides.json` để bảo toàn 100% `tests/01..27` | `scripts/sync/adapters/wrchina-guide-adapter.ts`, `scripts/sync/normalizer/deep-guides-builder.ts` | M4, M7 |
| **T14.7** | Xây thành phần `<InlineSkillText />` gắn icon + huy hiệu `[P][Q][W][E][R]` ngay trong dòng chữ giống ảnh Ahri | `src/shared/InlineSkillText.tsx` | M6 |
| **T14.8** | Xây hook tải lười `useChampionDetailFile.ts` và nâng cấp 4 Tab giao diện chuẩn 2 nguồn (`Q1 = A`): ẩn bảng rank CN & Top 30 CN cũ, hiển thị 100% WR-Meta + nguyên văn WRChina Guida + Bản vá thật | `src/features/champion-guide/{useChampionDetailFile.ts,ChampionWrMetaBuildSection.tsx,ChampionGameplayGuideSection.tsx,ChampionCounterAndSynergySection.tsx,ChampionDetailPage.tsx}` | M6 |
| **T14.9** | Nghiệm thu toàn cục: `tsc --noEmit`, `28/28` test suites PASS, `npm run build`, khóa SHA-256 `24/24` tệp, viết `CONVERGE 014` & đẩy lên GitHub | `docs/tasks/014-*-converge.md` | M7 |
