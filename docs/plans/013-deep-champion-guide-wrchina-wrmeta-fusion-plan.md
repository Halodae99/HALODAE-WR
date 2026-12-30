# PLAN 013 — Kế Hoạch Kỹ Thuật Nâng Cấp Toàn Diện Trang Hướng Dẫn Tướng 144/144 Tướng (Bước 3/9 — PLAN)

- **Dựa trên:** [Spec 013](../specs/013-deep-champion-guide-wrchina-wrmeta-fusion.md) (**Đã chốt `Q1=A, Q2=A, Q3=A`**) & [constitution.md](../constitution.md).
- **Trạng thái:** **Đã duyệt Cổng 3/5** → Đang chờ PO duyệt Bước 4 (`CHECKLIST 013` — Cổng 4/5). Chưa chỉnh sửa bất kỳ tệp mã nguồn, dữ liệu hay test nào.

---

## 1. Kiến Trúc Tách Module (`P13.1 – P13.6` · Bảo Toàn `22/22` Test Đã Khóa)

```text
src/core/types/
└── deep-guide.ts                        # ★ P13.1 (MỚI): DeepGuidesData, DeepChampionGuide (4 bậc rank + hạng #X/N, Top 5 bộ 3 đồ WR%/Use%, Top 3 bảng ngọc WR%/Use%, Top 30 cao thủ CN, lưới nâng chiêu 1->15, 5 chiêu đủ số liệu, giáo trình 7 mục Điểm mạnh/Điểm yếu/Combo thật/Đầu-Giữa-Cuối/Mẹo Pro, kèo phân tích sâu, đồng minh 4 đường, đồ khắc chế ngược lại tướng, bản vá chi tiết)

scripts/sync/
├── adapters/
│   ├── wrchina-guide-adapter.ts         # ★ P13.2 (MỚI): Kéo song song 144/144 trang SSR wrchina.gg/vi/c/<slug>/ (div#ssr) + wrchina.gg/api/build/<cnId>.json (4 bậc rank) + wrchina.gg/api/champion/<cnId>.json (độ khó & 4 chỉ số thật 1..3) -> ánh xạ 100% ID đồ/ngọc sang tên Tiếng Việt sạch từ game-encyclopedia.json (0 chữ Trung!)
│   ├── wrmeta-adapter.ts                # ★ P13.3: Sửa triệt để lỗi cào nhầm toàn trang $('img[alt]') -> khoanh đúng vùng BUILD (Core/Example 6 món + Boot + Phép + Ngọc + Lưới cấp 1->15 + Đồ khắc chế ngược lại tướng + Bản vá chi tiết)
│   └── wiki-adapter.ts                  # ★ P13.3: Bóc chi tiết dòng thay đổi Buff/Nerf thật trong Patch history thay vì 1 câu khuôn chung
├── normalizer/
│   └── deep-guides-builder.ts           # ★ P13.4 (MỚI): Hợp nhất 3 nguồn (WRChina + WR-Meta + Wiki) -> xuất public/data/deep-guides.json (nén gọn, 0 chữ Trung, 0 đồ đã bị xóa) đồng thời nâng cấp quick-guides.json (đúng độ khó, đúng phép, đúng combo chuẩn & giáo trình thật cho 144 tướng!)
└── cli.ts                               # ★ P13.4: Tích hợp buildDeepGuidesDataset vào pipeline đồng bộ hàng ngày

src/shared/
└── DataContext.tsx                      # ★ P13.5: Tải thêm public/data/deep-guides.json (tùy chọn an toàn)

src/features/champion-guide/
├── ChampionDeepBuildSection.tsx         # ★ P13.6 (MỚI): Tab 1 — Bảng 4 bậc rank & thứ hạng #X/N · Top 5 Bộ Đồ + Top 3 Bảng Ngọc (WR%/Use% đổi 4 rank) · Thanh Top 30 Cao Thủ CN + Top 5 build cao thủ (mở rộng được) · Lộ trình 6 món + Phép · Lưới nâng chiêu 1->15 · 5 thẻ chiêu đủ hồi chiêu/năng lượng/sát thương
├── ChampionGameplayGuideSection.tsx     # ★ P13.6 (MỚI): Tab 2 — Giáo trình 7 mục (Giới thiệu · Điểm mạnh/Điểm yếu 2 cột · 3-4 Combo thực chiến chuẩn · Đầu trận + Power Spikes · Giữa & Cuối trận · 3 Mẹo Pro · Lỗi cần tránh · Ghi chú cá nhân)
├── ChampionCounterAndSynergySection.tsx # ★ P13.6 (MỚI): Tab 3 — Kèo khắc chế phân tích sâu (Vì sao khắc chế + Cách chơi) + toàn bộ kho kèo thật Spec 008 + Đồng minh chia 4 đường (Rừng/Mid/Rồng/Hỗ trợ + Top Pick) + Khối Đồ Khắc Chế Ngược Lại Tướng Này (rê chuột xem mảnh ghép)
└── ChampionDetailPage.tsx               # ★ P13.6: Chuyển sang bố cục 4 Tab gọn mượt (Q1=A): 1. Tổng Quan & Build [mặc định] · 2. Cách Chơi & Combo · 3. Kèo, Đồng Minh & Đồ Khắc Chế · 4. Chỉ Số Lv 1–15, Độc Lạ & Bản Vá
```

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết (`P13.1 – P13.6`)

### P13.1 — Schema Dữ Liệu Sâu (`src/core/types/deep-guide.ts`)
- `DeepChampionGuide` cho từng tướng (`144/144`):
  - `championId`, `difficulty` (`1 | 2 | 3`), `ratings` (`damage`, `toughness`, `utility`, `difficulty`), `rankStats[]` (4 bậc rank: `diamond_plus | master_plus | challenger_plus | sovereign`, gồm `lane`, `tier`, `winRate`, `pickRate`, `banRate`, `laneRank`, `laneTotal`, `dailyWrDelta`).
  - `buildsByRank`: theo từng bậc rank (`diamond_plus`..`sovereign`) gồm:
    - `coreCombos[]` (tối đa 5 bộ 3 món: `itemIds: string[]`, `winRate`, `pickRate`)
    - `runePages[]` (tối đa 3 bảng 5 ngọc: `runeIds: string[]`, `winRate`, `pickRate`)
  - `topPlayersSummary`: `updatedDate`, `sampleCount`, `topItems: Array<{ itemId, usagePct }>`, `topRunes: Array<{ runeId, usagePct }>`, `players: Array<{ rank, tagVi, itemIds, runeIds, spellIds }>` (tên cao thủ Trung Quốc được chuyển thành nhãn sạch như `Cao thủ #1 CN`, `Cao thủ #2 CN` hoặc giữ phần ASCII Latin sạch — **tuyệt đối 0 ký tự tiếng Trung `\u4E00-\u9FFF`** để tuân thủ Luật 2!).
  - `wrmetaBuild`: `starterItemIds`, `coreItemIds`, `bootIds`, `exampleBuildSlots` (6 ô kèm `swapItemId?`), `spellIds`, `skillPriority`, **`levelGrid`** (`Record<'1' | '2' | '3' | 'R', number[]>` — chuẩn cấp `1..15`, VD Fiora: `1:[1,4,6,7], 2:[2,12,14,15], 3:[3,8,10,11], R:[5,9,13]`).
  - `skillBreakdowns[]` (5 kỹ năng `P, 1, 2, 3, R`: `nameVi`, `iconUrl`, `cooldownText`, `costText`, `damageLinesVi[]`, `descriptionVi` — đầy đủ không bị cắt `...`).
  - `editorialGuide`: `introVi`, `strengthsVi[]`, `weaknessesVi[]`, `combos[]` (`titleVi`, `stepsVi[]`, `noteVi`), `earlyGameVi[]`, `midLateGameVi[]`, `powerSpikesVi[]`, `proTipsVi[]`, `mistakesVi[]`.
  - `detailedCounters[]`: `enemyId`, `difficultyVi` (`Bất lợi` | `Đấu kỹ năng`), `winRateVs?`, `freqPct?`, `whyCounterVi`, `howToPlayVi`.
  - `synergiesByLane`: `Record<'jungle' | 'mid' | 'dragon' | 'support' | 'baron', Array<{ allyId, isTopPick, reasonVi }>>`.
  - `counterItemsAgainstMe`: nhóm đồ khắc chế khi *địch* cầm tướng này (`groupVi`, `itemIds[]`, `tipVi`).
  - `detailedPatches[]`: `patch`, `changeType`, `changesVi[]`.

### P13.2 — Adapter Đồng Bộ Sâu WRChina (`scripts/sync/adapters/wrchina-guide-adapter.ts`)
- Kéo song song theo lô 6 luồng (có retry + giữ dữ liệu cũ khi lỗi từng tướng):
  1. `https://wrchina.gg/vi/c/<slug>/` → bóc toàn bộ `div#ssr` bằng Cheerio:
     - Giáo trình 7 mục từ `#guide` (`intro`, `Điểm mạnh`, `Điểm yếu`, `Combo`, `Giai đoạn đầu game`, `Giữa & cuối game`, `Mẹo từ Pro`).
     - Bảng `Kỹ năng: sát thương và hồi chiêu` (5 kỹ năng đầy đủ con số sát thương/hồi chiêu/năng lượng).
     - Danh sách `Ai khắc chế ...` (`Vì sao khắc chế` + `Cách chơi`) và `Đồng đội tốt nhất ở Rừng / Đường giữa / Đường dưới / Hỗ trợ` (nhóm 4 đường + giải thích + `top pick`).
     - Bảng `Chỉ số theo bậc rank và đường` (4 bậc rank + `#rank / total`) và phần `Top 30 người chơi` (tỉ lệ `%` đồ/ngọc dùng nhiều nhất + danh sách build 6 món + phép + 5 ngọc).
  2. `https://wrchina.gg/api/build/<cnId>.json` (và `<cnId>_2.json`, `_3.json`, `_4.json` cho 4 bậc rank) → ánh xạ từng món qua `EquipIcons/<file>.png` / Tencent `equipId` vào `game-encyclopedia.json` (khớp 100% ID đồ tiếng Việt sạch, tự lọc bỏ 4 món đã bị Riot xóa qua `REMOVED_ITEM_REPLACEMENTS`!) và ánh xạ từng ngọc qua `RuneIcons/<file>.png` vào bảng ngọc tiếng Việt!
  3. `https://wrchina.gg/api/champion/<cnId>.json` → lấy `difficulty (1..3)`, `damage`, `survive`, `assist` thật cho đủ 144 tướng!
- **Bộ khử chữ Trung tuyệt đối (`stripChineseSafe`):** Mọi chuỗi trước khi ghi vào `deep-guides.json` đều qua bộ lọc đảm bảo **0 ký tự tiếng Trung `\u4E00-\u9FFF`** (tên cao thủ tiếng Trung đổi thành `Cao thủ #1 CN`, tên tiếng Anh sạch như `FAKER` giữ nguyên kèm `#1`!).

### P13.3 — Sửa Triệt Để `wrmeta-adapter.ts` (Hết Cào Nhầm Warmog & Barrier+Heal!)
- Khoanh đúng phạm vi DOM của phần **Official Build** trên `wr-meta.com` (chỉ đọc bên trong khung `BUILD` chính, tuyệt đối bỏ qua phần `COUNTER ITEMS`, `PATCH CHANGES`, `COMMENTS`!).
- Trích chính xác: `START` (đồ khởi đầu), `CORE` (3 món), `EXAMPLE BUILD` (6 ô + món đổi tình huống `↔`), `SUMMONER SPELLS` (2 phép chuẩn), `RUNES`, **Lưới nâng kỹ năng cấp `1 → 15`** (trích trực tiếp từ bảng `ability-order` hoặc dựng chuẩn Tốc Chiến theo `skillOrder` `1/2/3` với `R` tại `5, 9, 13`), và **khối `COUNTER ITEMS`** (đồ khắc chế ngược lại tướng này, lọc qua danh sách đồ Xếp Hạng hợp lệ của Spec 012!).
- Đồng bộ lại `dictionary.json` (sửa đúng `difficulty` 144 tướng — VD Fiora từ `easy` → `hard`!) và `builds-wrmeta.json` (Fiora không còn Warmog hay Barrier+Heal!).

### P13.4 — Hợp Nhất `deep-guides-builder.ts` & Làm Giàu `quick-guides.json`
- Xuất `public/data/deep-guides.json` (định dạng JSON nén gọn `< 2.5 MB` cho đủ 144/144 tướng, `0` chữ Trung).
- Đồng thời cập nhật `quick-guides.json` lấy trực tiếp `difficulty`, `spellIds` chuẩn, `combos` thực chiến (không còn combo mở W Phản Đòn sai trên Fiora!), `phasesVi` & `commonMistakesVi` thật từ `deep-guides` (đảm bảo **100% `tests/06`, `tests/17`, `tests/21` vẫn PASS**!).

### P13.5 & P13.6 — Giao Diện 4 Tab Mới Trên `ChampionDetailPage.tsx` (`Q1 = A`, `Q2 = A`)
- **Header tướng nâng cấp:** Hiện Avatar + Tên + Danh hiệu + **Độ khó thật (`Dễ / Trung bình / Khó`)** + **4 thanh/chấm chỉ số (`Sát thương · Chống chịu · Tiện ích · Độ khó`)** + **Bảng thống kê 4 bậc rank (`Kim Cương+ / Cao Thủ+ / Thách Đấu / Chúa Tể`) kèm Thứ hạng `#X / N`** ngay dưới Header!
- **4 Tab gọn mượt (trên iPad dễ bấm 1 chạm):**
  1. **`Tổng Quan & Build`** *(mặc định mở ngay)*:
     - Bộ lọc chọn bậc rank cho **Top 5 Bộ 3 Đồ Cốt Lõi (`WR%` + `% dùng`)** & **Top 3 Bảng Ngọc 5 ô (`WR%` + `% dùng`)** — mỗi món đều có ảnh 44×44 + rê chuột/chạm xem mảnh ghép!
     - **Khối Top 30 Cao Thủ CN (`Q2 = A`):** Thanh tổng hợp `% đồ & ngọc dùng nhiều nhất` + Top 5 build cao thủ tiêu biểu (nút *"Xem thêm cao thủ"*).
     - **Lộ trình 6 món chuẩn WR-Meta** (Đồ khởi đầu + 6 ô có gợi ý đổi món tình huống + Phép bổ trợ chuẩn).
     - **Lưới ma trận nâng chiêu Cấp `1 → 15`** (tô màu nổi bật từng cấp `1..15` cho Chiêu `1 / 2 / 3 / R`).
     - **5 thẻ chi tiết kỹ năng** (không cắt cụt `...`, hiện đủ hồi chiêu, năng lượng, sát thương gốc & tỉ lệ AD/AP/%Máu).
  2. **`Cách Chơi & Combo`**:
     - Giới thiệu chất tướng + **2 cột Điểm Mạnh (Xanh) vs Điểm Yếu (Đỏ)** + **3–4 Combo thực chiến có giải thích** + **Đầu trận & Ngưỡng sức mạnh (`Power Spikes`)** + **Giữa & Cuối trận** + **3 Mẹo từ Pro** + **Cần tránh** + nút **Sửa / Ghi chú riêng cá nhân** (bảo toàn `LocalStorage`).
  3. **`Kèo, Đồng Minh & Đồ Khắc Chế`**:
     - **Kèo khắc chế phân tích sâu** (`⚔️ Vì sao khắc chế bạn` + `🛡️ Cách chơi` + `Bất lợi / Đấu kỹ năng`) tích hợp liền mạch với **toàn bộ kho kèo thật 144 tướng (`ChampionMatchupsPanel`)**.
     - **Đồng minh phối hợp chia 4 đường còn lại (`Rừng · Đường Giữa · Đường Rồng · Hỗ Trợ`)** có huy hiệu `Top Pick` và giải thích phối hợp chiêu.
     - **Đồ khắc chế khi gặp tướng này (`Counter Items`)** chia nhóm rõ ràng (rê chuột/chạm xem mảnh ghép).
  4. **`Chỉ Số, Độc Lạ & Bản Vá`**:
     - `ChampionFullStatsPanel` (Bảng chỉ số Lv 1–15 Wiki + Loadouts Set 1/2) + Nhánh **Hay Nhưng Độc Lạ** (tạo/lưu giáo án cá nhân) + **Lịch sử bản vá chi tiết từng dòng Buff/Nerf**.

---

## 3. Chiến Lược Kiểm Thử Khóa (`tests/27-deep-champion-guide-fusion.test.ts` ở Bước 7)
- **Bảo toàn 100% `22/22` tệp test đã khóa từ Đợt 1–12 (`MISMATCH = 0`)**.
- Khóa **`tests/27`** kiểm chứng:
  1. `public/data/deep-guides.json` phủ đủ **`144/144` tướng**, `0` chữ Trung Quốc trên toàn bộ tệp (kể cả phần Top 30 cao thủ CN!).
  2. Đối chiếu thực tế **Fiora**: `difficulty === 3` (`hard`), `spellIds` chuẩn (`flash` + `ignite`/`barrier`/`teleport` — KHÔNG còn `barrier + heal`!), `coreItemIds` KHÔNG còn `warmogs-armor`!, có `coreCombos` với `WR%` + `% dùng`, có `runePages` với `WR%` + `% dùng`, có `levelGrid` đủ 15 cấp (`R` ở `[5, 9, 13]`), có đủ 7 mục giáo trình (`strengthsVi.length >= 3`, `weaknessesVi.length >= 3`, `proTipsVi.length >= 2`, combo mở đầu KHÔNG phải *Phản Đòn*!), có `detailedCounters` (`whyCounterVi` + `howToPlayVi`), có `synergiesByLane` chia nhóm theo đường, và `counterItemsAgainstMe` sạch `0` món đã bị Riot xóa!
  3. Độ phủ toàn cục 144 tướng: `>= 135/144` tướng có đủ `strengthsVi`, `weaknessesVi`, `proTipsVi`, `coreCombos`, `runePages`, `levelGrid` (15 cấp hợp lệ), `skillBreakdowns` (5 chiêu không cắt cụt).
  4. Toàn bộ giao diện mới (`ChampionDetailPage.tsx`, `ChampionDeepBuildSection.tsx`, `ChampionGameplayGuideSection.tsx`, `ChampionCounterAndSynergySection.tsx`) có **0 chuỗi `"0% AI"`**, hỗ trợ đủ 4 tab (`Q1 = A`) và Top 30 cao thủ (`Q2 = A`).
