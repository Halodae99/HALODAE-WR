# TASKS 015 — Bảng Phân Rã Công Việc Chi Tiết (Bước 5/9)

- **Dựa trên:** [Spec 015](../specs/015-full-verbatim-wrmeta-ahri-master-template.md) · [Plan 015](../plans/015-full-verbatim-wrmeta-ahri-master-template-plan.md) · [Checklist 015](../checklists/015-full-verbatim-wrmeta-ahri-master-template-checklist.md) (`Q1 = B`, `Q2 = A`, phong cách WR-Meta Tactical Dark).

---

## Danh Sách Nhiệm Vụ Thực Thi

| Mã | Nhiệm vụ | Tệp đích | Tiêu chí |
|---|---|---|---|
| **T15.1** | Mở rộng schema `ChampionDetailFile` (thêm công dụng/TIPS/đồ thay thế `⇄`, ngọc 3 tầng & ngọc thay thế `⇄`, mẹo 5 chiêu + poster/video MP4, bộ đếm 8 tab kèo/đồng minh, mô tả nhóm & công dụng đồ khắc chế, Combo, Tips 3 phần, Điểm mạnh/Điểm yếu, 10 chỉ số DNA) — tương thích ngược 100% `tests/28` | `src/core/types/champion-detail-file.ts` | W1–W6 |
| **T15.2** | Xây bộ dịch chuẩn 100% tiếng Việt Tốc Chiến dùng chung cho đồ/ngọc/thuật ngữ & bản dịch trọn vẹn 10/10 khu vực của tướng mẫu `Ahri` (`1-ahri.html`) — giữ nguyên 100% con số gốc | `scripts/sync/translations/wrmeta-ahri-vi.ts` | W1–W6 |
| **T15.3** | Nâng cấp `wrmeta-detail-adapter.ts` trích xuất đầy đủ 10/10 khu vực từ HTML `wr-meta.com` (đồ + tooltip + `.wrm2-legacy-item-choices`, ngọc 3 tầng + `.champ-rune-switch-tray`, 5 kỹ năng cơ chế Tốc Chiến thật + `.wrm2-guide-ability-tips` + poster/video MP4, 8 tab `[role="tab"]` counts, counter items group desc + tooltips, `#wrm2-guide-panel-combo`, `#wrm2-guide-panel-tips`, `#wrm2-guide-panel-con`, `#wrm2-guide-panel-dna` 10 stats, `#wrm2-guide-panel-patch-changes`) | `scripts/sync/adapters/wrmeta-detail-adapter.ts` | W1–W6 |
| **T15.4** | Chạy trích xuất lại **Lô 0 (`--batch=0`, trọng tâm chuẩn mẫu `ahri.json`)** và đối chiếu từng dòng 1-1 với `https://wr-meta.com/1-ahri.html` | `public/data/champions/{ahri,fiora,leesin,jinx,thresh,index}.json` | W1–W6 |
| **T15.5** | Thiết kế lại giao diện 4 Tab theo phong cách **WR-Meta Tactical Dark** (`#0a0e13`, viền lưới mảnh, `#34f5a1` xanh ngọc, `#ff3b6b` đỏ hồng, `font-mono`, tên đồ không cắt cụt `...`):<br>• Tab 1: TIPS lên đồ + 4 cụm đồ + 6 món có nút `⇄` đổi đồ + Panel công dụng chi tiết khi chạm + Bảng Ngọc trục dọc 3 tầng có nút `⇄` đổi ngọc + Khung Kỹ năng `[P][Q][W][E][R]` kèm Mẹo & Video MP4.<br>• Tab 2: Combo + Điểm mạnh/Điểm yếu + Tips 3 mục WR-Meta + Ngăn gập `<details>` WRChina Guida (`Q1 = B`).<br>• Tab 3: Lưới thẻ chân dung tướng lớn 2 cột `MỐI ĐE DỌA` / `SỰ CỘNG HỢP` (8 tab có số đếm) + Đồ khắc chế đầy đủ công dụng/TIPS.<br>• Tab 4: Bảng 10 chỉ số DNA chọn cấp `LV 1 | 5 | 10 | 15` + 8 bản vá thật dịch 100% tiếng Việt. | `src/features/champion-guide/{ChampionWrMetaBuildSection.tsx,ChampionGameplayGuideSection.tsx,ChampionCounterAndSynergySection.tsx,ChampionDetailPage.tsx}` | W1–W7 |
| **T15.6** | Nghiệm thu toàn cục: `tsc --noEmit`, `29/29` bộ test PASS, `npm run build`, khóa SHA-256 `25/25` tệp, viết `CONVERGE 015`, đẩy GitHub & xác minh Actions xanh + live HTTP 200 | `docs/tasks/015-*-converge.md` | W7 |
