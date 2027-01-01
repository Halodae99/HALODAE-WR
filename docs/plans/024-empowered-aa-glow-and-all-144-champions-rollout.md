# Plan 024 — Icon Kiếm Phát Sáng `eAA` & Phủ Chuẩn Toàn Bộ 144/144 Tướng

**Spec:** [024-empowered-aa-glow-and-all-144-champions-rollout.md](../specs/024-empowered-aa-glow-and-all-144-champions-rollout.md)
**Checklist:** [024-empowered-aa-glow-and-all-144-champions-rollout.md](../checklists/024-empowered-aa-glow-and-all-144-champions-rollout.md)

---

## 1. Kiến trúc & Phạm vi Chỉnh sửa

### Giai đoạn A — UI Combo `eAA` Kiếm Phát Sáng & `stepIcons` (3 tệp `src/`)
1. `src/core/types/champion-detail-file.ts`
   - Bổ sung `stepIcons?: string[]` vào `ChampionDetailComboEntry`.
2. `src/features/champion-guide/ChampionGameplayGuideSection.tsx`
   - Thêm hằng `EAA_SWORD_ICON_URL = 'https://wr-meta.com/uploads/eaa.webp'`, cập nhật `FLASH_ICON_URL = 'https://wr-meta.com/uploads/posts/2023-08/1691694210_flash.avif'`, `IGNITE_ICON_URL = 'https://wr-meta.com/uploads/posts/2023-08/1691695236_ignite.webp'`, `STASIS_ICON_URL = 'https://wr-meta.com/uploads/posts/2025-07/1753389628_stasis-enchant.avif'`.
   - Tách riêng nhánh `up === 'EAA'` dùng `EAA_SWORD_ICON_URL` với viền phát sáng `border-[#60f0ff]/85 shadow-[0_0_16px_rgba(96,240,255,0.35)]` và nhãn `eAA` màu `#60f0ff`; nhánh `up === 'AA'` giữ `AA_SWORD_ICON_URL` (`aa.png`).
   - Nâng ô bước combo lên `h-16 w-16` (`64×64px`), ưu tiên `cb.stepIcons?.[sIdx]` khi có ảnh thật từ `wr-meta.com` (xử lý hoàn hảo `Q3`, `W1/W2`, `R1/R2`, `F`, `eAA`...).
   - Giữ nguyên `InlineSkillText` trong import/usage tương thích `tests/28`, đồng thời bổ sung tô sáng `eAA` / `AA` và chỉ số nổi bật ở các đoạn Combo / Mẹo Chơi / Mạnh & Yếu bằng `RichSkillText`.
3. `src/features/champion-guide/ChampionDetailPage.tsx`
   - Cập nhật thông báo fallback (nếu lỗi tải mạng) không còn nhắc "chỉ có 5 tướng Lô 0".

### Giai đoạn B — Nâng Cấp Pipeline Trích Xuất & Từ Điển Việt Hóa 144 Tướng (3 tệp `scripts/sync/`)
4. `scripts/sync/translations/wrmeta-ahri-vi.ts`
   - Mở rộng `SHARED_RUNE_DETAIL_VI` & `SHARED_ITEM_DETAIL_VI` & `COUNTER_GROUP_DESC_VI` phủ 100% các ngọc/trang bị/nhóm khắc chế phát hiện trên toàn bộ 144 trang `wr-meta.com` (trước hết thêm ngay `graspofundying`, `aery`, `botanist`, `absolutefocus`, `axiomarcanist`, `empoweredattack`, `psychicwave`, `futuresmarket`, `itemcrafting`, `demolition`, v.v., sau đó tự động kiểm kê mọi khóa chưa khớp sau lượt quét đầu tiên và bổ sung kín 100%!).
5. `scripts/sync/adapters/wrmeta-detail-adapter.ts`
   - Thêm bộ lọc `stripGtimgUrl()` bảo đảm **0 URL `game.gtimg.cn`** lọt qua fallback.
   - Mở rộng `EXTRA_RUNE_VI_MAP`, `EXTRA_ITEM_VI_MAP`, `COUNTER_GROUP_VI` phủ toàn bộ biến thể tên 7.3i.
   - Nâng cấp `parseWrMetaCombos`:
     - Hỗ trợ đầy đủ token bước (`P`, `Q1..Q3`, `W1..W3`, `E1..E3`, `R1..R3`, `AA`, `eAA`, `F`, `FLASH`, `IGNITE`, `STASIS`, `HR`, `PROTOBELT`) và trích xuất mảng `stepIcons` song song từ `.wrm2-combo-step img` (tự động ép `eAA` → `https://wr-meta.com/uploads/eaa.webp`).
     - Truyền thêm `wrchinaGuide` + `abilities` vào `parseWrMetaCombos` & `parseWrMetaTipsAndCon`:
       - Nếu tướng thuộc nhóm curated (5 tướng mẫu) → giữ nguyên 100% bản dịch tinh chuẩn.
       - Nếu tướng thuộc 139 tướng mới → sinh tiêu đề/giải thích combo **100% tiếng Việt** từ tên chiêu tiếng Việt thật của tướng + hướng dẫn combo tiếng Việt từ `wrchina.gg/vi/guida/` (đính kèm đúng video MP4, poster, `steps` và `stepIcons` thật của `wr-meta.com`).
   - Nâng cấp `parseWrMetaTipsAndCon`:
     - Với 139 tướng mới: ưu tiên chuyển 100% nội dung tiếng Việt nguyên văn từ `wrchina.gg/vi/guida/<slug>/` (`strengthsVi`, `weaknessesVi`, và chia 3 thẻ `tipsSections`: *Giai Đoạn Đầu Trận*, *Giữa & Cuối Trận / Giao Tranh*, *Mẹo Chơi Thực Chiến*). Không để lọt đoạn tiếng Anh thô từ WR-Meta.
   - Nâng cấp `parseWrMetaAbilities`:
     - Với 139 tướng mới: giữ nguyên mô tả tiếng Việt đầy đủ từ Riot Data Dragon + `wrStatsLineVi` số liệu Tốc Chiến từ WR-Meta (đã chuẩn hóa `SMPT`/`SMCK`/`Máu tối đa`/`/cấp`), chỉ điền `tipsVi` nếu là bản tiếng Việt sạch (không thả đoạn tiếng Anh nguyên bản).
   - Nâng cấp `parseWrMetaPatchChanges`:
     - Mở rộng từ điển dịch thuật ngữ bản vá (kỹ năng, chỉ số, tiêu đề mục) để 144/144 tướng đọc bản vá bằng tiếng Việt dễ hiểu.
6. `scripts/sync/build-champion-batch.ts`
   - Bổ sung xử lý song song có kiểm soát (`--concurrency=4`, retry 2 lần, độ trễ lịch sự) để chạy trọn vẹn `--all` (144 tướng) trong ~2–3 phút, đồng thời giữ nguyên cấu trúc báo cáo và thêm kiểm tra **0 `game.gtimg.cn`**, **0 rune thiếu `shortTagVi`**, **0 đoạn tiếng Anh thô dài** vào `validateStrictZeroFabrication`.

### Giai đoạn C — Chạy Trích Xuất Đủ 144/144 Tướng & Quét Kiểm Kê Phủ Kín 100%
7. Chạy `npx tsx scripts/sync/build-champion-batch.ts --all` sinh đầy đủ 144 tệp `public/data/champions/<id>.json` + `public/data/champions/index.json` (`totalCompleted: 144`).
8. Chạy script kiểm kê sau lượt 1 để phát hiện mọi trang bị / ngọc / nhóm khắc chế mới chưa có trong từ điển Việt hóa (nếu còn), bổ sung kín 100% vào `wrmeta-ahri-vi.ts` / `wrmeta-detail-adapter.ts` và tái xuất các tướng liên quan đến khi đạt **0 cảnh báo, 144/144 đạt chuẩn**.

---

## 2. Chiến lược Test Lock (TDD RED → GREEN)

- Tạo và khóa file test mới **`tests/38-empowered-aa-glow-and-all-144-champions-rollout.test.ts`** (SHA-256 lock ở Gate 2) kiểm chứng:
  1. **C24.1 (`eAA` kiếm phát sáng & `stepIcons`):** `ChampionGameplayGuideSection.tsx` chứa `https://wr-meta.com/uploads/eaa.webp`, tách riêng nhánh `EAA` khỏi `AA` với viền/màu phát sáng `#60f0ff`, ô combo `h-16 w-16`, hỗ trợ `stepIcons`, và `fiora.json` có bước `eAA` hợp lệ.
  2. **C24.2 (Đủ 144/144 tệp tướng & `index.json`):** `public/data/champions/index.json` có `totalCompleted === 144`, đủ 144/144 tệp khớp `dictionary.json`, **0 ký tự Trung Quốc (`\u4E00-\u9FFF`)**, **0 URL `game.gtimg.cn`**, **0 rác `GET PRO`/`UNLOCK`**.
  3. **C24.3 (Chất lượng cấu trúc chuẩn Specs 018–023 trên TOÀN BỘ 144/144 tướng):** 100% tướng có `wrmetaUrl` thật, đủ `summonerSpells` (>=2), `coreItems` (>=2), `exampleFullBuild` (>=5), `runes` (5 ngọc đều có `shortTagVi` & `shortDescVi` tiếng Việt), `levelGrid` đủ 1..15, `abilities` đủ 5 chiêu tiếng Việt không cắt cụt `...`, `dnaStats` (>=8 chỉ số cơ bản), 3 đoạn intro (`itemStartTipVi`, `itemCoreTipVi`, `runeIntroVi`) không rỗng và chứa tiếng Việt.
  4. **C24.4 (Không sót tiếng Anh thô & bảo toàn 100% 5 tướng mẫu):** Không có câu tiếng Anh nguyên bản dài ở `tipsSections`, `strengthsVi`, `weaknessesVi`, `combos[].detailVi`, `abilities[].tipsVi` trên toàn bộ 144 tệp; toàn bộ 37 bộ test khóa trước đó (`tests/01..37`) tiếp tục PASS 100%.

---

## 3. Rủi ro & Biện pháp Giảm thiểu

| Rủi ro | Biện pháp |
|---|---|
| `wr-meta.com` hoặc `wrchina.gg` giới hạn tốc độ khi tải 144 trang | Dùng concurrency giới hạn 4 luồng + retry với backoff + delay 150ms giữa mỗi đợt; lưu từng tệp ngay khi xong để không mất tiến độ. |
| Một vài tướng mới nhất (vd: Smolder, Norra, Nidalee...) có thể chưa có trang `wrchina.gg/vi/guida/` hoặc thiếu `counterItemGroups` trên WR-Meta | Cho phép `wrchinaGuide.available = false` hợp lệ khi trang nguồn trả 404 (chỉ bắt buộc trên 5 tướng Lô 0 theo `tests/28`), vẫn cung cấp đầy đủ Build/Ngọc/DNA/5 Kỹ năng/Bản vá/Kèo thật từ WR-Meta + Riot VI mà không bịa nội dung. |
| Dung lượng commit lớn (144 file JSON) | Mỗi tệp ~15–25 KB (tổng ~3 MB), tải lười từng tướng theo route nên không ảnh hưởng tốc độ tải ban đầu hay kích thước JS bundle. |
| Phá vỡ một assertion cũ trong 33 file test đã khóa (`tests/01..37`) | Giữ nguyên 100% bản curated của 5 tướng mẫu (`ahri, fiora, jinx, leesin, thresh`), chạy full 38/38 suites Vitest + kiểm tra `git diff --stat tests/` trước khi push. |
